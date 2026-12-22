# AGENTS.md: contributing to native-widgets

This is the contributor guide for AI coding assistants and people. It describes how to work in this repository. The package overview is in `README.md` and the prerequisites are in `CONTRIBUTING.md`.

This repository holds the Mendix native widgets and JavaScript actions that ship in the Native Mobile Resources module, plus the tools that build them. You are on the `mx/11.18.x` line.

## Ground rules

-   Use pnpm, with the Node version from `.nvmrc`. Never create `package-lock.json` or `yarn.lock`. Do not edit `pnpm-lock.yaml` by hand; change `package.json` and run `pnpm install`.
-   Never push to `main`, `mx/*` or `release/*`, and never push tags. Use a feature branch and open a pull request.
-   Never skip the git hooks (`--no-verify`, `HUSKY=0`). Fix what the hook reports.
-   Releases (tags, Marketplace, `pnpm release*`) are for maintainers only. Do not run them.
-   Check every widget change on Android, iOS and a tablet before you call it done.
-   Never commit secrets, keystores or Firebase files. The only tracked Firebase file is the end-to-end test configuration under `configs/e2e/`; do not add others.

<!-- Sources: package.json scripts, .husky/*, .github/workflows/MarketplaceRelease.yml (tag trigger), README.md. Verified 2026-12-14 on main, mx/11.12.x and mx/11.6.x. -->

## Setup and commands

-   Install: `pnpm install` (the `prepare` step installs husky).
-   Build the shared internal utilities first on a fresh clone: `pnpm build:internal-utils`.
-   One package: `pnpm --filter <package-name> build`, `lint` or `test`. All packages: `pnpm build`, `pnpm lint`, `pnpm test`.
-   Format is applied on commit (`pnpm format` runs Prettier on staged files). Prettier uses 4 spaces and keeps Markdown prose as written.
-   Warning: `pnpm reinstall` runs `git clean -dfx` and deletes every untracked file. Do not run it unless you mean it.
-   End-to-end tests run on devices through Maestro (`maestro/`, `configs/e2e/`). Do not start them from a session.

<!-- Sources: package.json scripts (reinstall, format), .husky/pre-commit, README.md. -->

## Layout

-   `packages/pluggableWidgets/*`: one folder per widget (`src`, `typings`, `e2e`, `CHANGELOG.md`, `package.json`).
-   `packages/jsActions/*`: JavaScript actions (`mobile-resources-native`, `nanoflow-actions-native`).
-   `packages/modules/*`: module sources. `packages/tools/*`: internal utilities shared by the widgets.
-   `scripts/`: release, validation and build scripts. `configs/`: e2e and rollup configuration. `.github/workflows/`: CI and release.

## Branches and versions

-   `main` is the newest line; `mx/<version>` branches carry the lines for older Studio Pro versions. Pick the line that matches the Studio Pro version you target.
-   Versions differ per line and drift over time. Read them from the line, not from this file: `git show origin/<line>:packages/<kind>/<package>/package.json`. The minimum Studio Pro version is in the `marketplace` block of `packages/jsActions/*/package.json`.
-   A fix for several lines is one pull request per branch.

## Changing a widget or action

-   Keep `version` in `package.json` and in `src/package.xml` the same. Bump only when a release is planned with a maintainer.
-   Add the change to the package `CHANGELOG.md` under `## [Unreleased]`. Use the Keep a Changelog headings (`Added`, `Changed`, `Fixed`, `Removed`). Write a user-facing sentence and use no backticks.
-   Generated typings (`typings/*Props.d.ts`) come from `src/*.xml`. Edit the XML and rebuild; never edit the generated file.
-   Add or update unit tests and snapshots with the change. Run the package tests before you commit.
-   Adding or changing a native dependency triggers a check at commit time (`validate-native-dependencies`). Do not bypass it; explain the dependency in the pull request.
-   Make separate commits for separate concerns (feature, dependency, formatting).

<!-- Sources: package.json (validate-* scripts where present), .husky/commit-msg, a widget package.json and CHANGELOG.md, CHANGELOG-template.md. -->

## Commits and pull requests

-   Conventional commits, checked by commitlint on `commit-msg`: `type(scope): subject`. The scope is the package folder name, for example `fix(gallery-native): enable pull to refresh`.
-   Stage with `git add <paths>`, then commit. Do not use `git commit -a` or commit on a protected branch.
-   Fill in the pull request template. The title format is `[XX-000]: description` when your team uses ticket keys.

## Changes that ripple

-   `react-native`, React and the `@react-native/*` packages move together across the root and the packages (see the `react-native-upgrade` rule).
-   A native dependency used by a widget must also exist in the template and in the developer app. Check native-template and make-it-native before you add one.
-   The `mx/*` lines share most code. A change on `main` often needs the same change on the lines that are still supported.

## Releases

Maintainers only. Release tags (`*-native-v*`) start the Marketplace workflow. Do not create tags, run `pnpm release*`, `pnpm create-modules` or `pnpm release:marketplace`, and do not start release workflows.

## Area guides (`.claude/rules/`, loaded when you touch matching files)

-   `widget-packages`: widget and action package conventions. `changelog`: changelog format.
-   `dependencies`: package manager, lockfile and alignment. `tests-and-e2e`: unit tests and Maestro.
-   `internal-utils`: the shared tools packages. `scripts-and-hooks`: scripts, husky and configs.
-   `github-workflows`: CI. `react-native-upgrade`: upgrading React Native.

## Help

Open an issue or a pull request in this repository. For product questions use Mendix Support (see `README.md`). Never include secrets or customer data.
