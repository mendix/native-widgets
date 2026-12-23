#!/usr/bin/env bash
#
# Flake report for the nightly Native Pipeline runs: which shards fail, how often, and whether a
# failure cleared on the dispatcher's automatic retry (flake) or failed again (persistent).
# Prints Markdown to stdout (the FlakeReport workflow writes it to $GITHUB_STEP_SUMMARY).
#
# Usage: flake-report.sh [<repo> [<days>]]
#   repo  defaults to $GITHUB_REPOSITORY
#   days  how far back to look, default 7
# Requires: gh (authenticated via $GH_TOKEN), jq.

set -euo pipefail

REPO="${1:-${GITHUB_REPOSITORY:?repo required}}"
DAYS="${2:-7}"

# GNU date (runners) or BSD date (macOS).
SINCE="$(date -u -d "-${DAYS} days" +%Y-%m-%d 2>/dev/null || date -u -v-"${DAYS}"d +%Y-%m-%d)"

# The API answers large job lists with HTTP 502, so keep pages small and retry transient errors.
gh_retry() {
  local attempt
  for attempt in 1 2 3; do
    if gh api "$@"; then
      return 0
    fi
    [ "$attempt" -lt 3 ] && sleep $((attempt * 10))
  done
  return 1
}

runs="$(gh_retry --paginate \
  "repos/${REPO}/actions/workflows/NativePipeline.yml/runs?event=workflow_dispatch&created=%3E%3D${SINCE}&per_page=50" \
  --jq '.workflow_runs[] | select(.display_title | startswith("Nightly"))
        | [.id, .head_branch, .created_at[0:10], .run_attempt, .conclusion] | @tsv')"

if [ -z "$runs" ]; then
  echo "## Nightly flake report (since ${SINCE})"
  echo ""
  echo "No nightly runs found."
  exit 0
fi

# One JSON line per shard job per attempt.
rows=""
while IFS=$'\t' read -r run_id branch day attempts conclusion; do
  for attempt in $(seq 1 "$attempts"); do
    jobs="$(gh_retry --paginate \
      "repos/${REPO}/actions/runs/${run_id}/attempts/${attempt}/jobs?per_page=30" 2>/dev/null \
      | jq -c --arg day "$day" --arg branch "$branch" --arg run "$run_id" --arg attempt "$attempt" --arg final "$conclusion" \
      '.jobs[] | select(.name | test("widget-tests|js-tests")) | select(.status == "completed")
       | {day: $day, branch: $branch, run: $run, attempt: ($attempt | tonumber), final: $final,
          name, conclusion,
          no_runner: (.conclusion == "cancelled" and (.runner_name // "") == "" and ((.steps // []) | length) == 0)}')" \
      || { echo "Could not fetch jobs for run ${run_id} attempt ${attempt}; skipped" >&2; jobs=""; }
    rows+="${jobs}"$'\n'
  done
done <<<"$runs"

data="$(jq -s '.' <<<"$rows")"

echo "## Nightly flake report (since ${SINCE})"
echo ""
echo "Attempt 1 is the nightly itself, attempt 2 the dispatcher's automatic re-run of failed jobs."
echo "**Flake** = failed on attempt 1, passed on attempt 2. **Persistent** = failed on both."
echo "**No runner** = GitHub never assigned a hosted runner (capacity), not a test result."
echo ""
echo "### Nights"
echo ""
echo "| Date | Branch | Result | Failed (attempt 1) | No runner (attempt 1) | Failed (attempt 2) | No runner (attempt 2) |"
echo "| --- | --- | --- | --- | --- | --- | --- |"
jq -r '
  group_by(.run)[]
  | . as $jobs
  | ($jobs[0]) as $r
  | def count(a; nr): [$jobs[] | select(.attempt == a and .conclusion != "success" and .conclusion != "skipped" and .no_runner == nr)] | length;
    "| \($r.day) | \($r.branch) | \($r.final) | \(count(1; false)) | \(count(1; true)) | \(count(2; false)) | \(count(2; true)) |"
' <<<"$data" | sort -r
echo ""
echo "### Shards that failed (no-runner cancellations excluded)"
echo ""
echo "| Branch | Shard | Failed attempt 1 | Flake (passed on retry) | Persistent (failed again) |"
echo "| --- | --- | --- | --- | --- |"
jq -r '
  [ .[] | select(.no_runner | not) ]
  | group_by([.branch, .name])[]
  | . as $jobs
  | [ $jobs[] | select(.attempt == 1 and .conclusion == "failure") | .run ] as $failed1
  | [ $jobs[] | select(.attempt == 2 and .conclusion == "failure") | .run ] as $failed2
  | [ $jobs[] | select(.attempt == 2 and .conclusion == "success") | .run ] as $passed2
  | select(($failed1 | length) > 0 or ($failed2 | length) > 0)
  | [ ($failed2 | length), ($failed1 | length),
      "| \($jobs[0].branch) | \($jobs[0].name) | \($failed1 | length) | \([$failed1[] | select(. as $r | $passed2 | index($r))] | length) | \($failed2 | length) |" ]
  | @tsv
' <<<"$data" | sort -t$'\t' -k1,1nr -k2,2nr | cut -f3-
