---
paths:
    - "scripts/**"
    - ".husky/**"
    - "configs/**"
---

Purpose: repository scripts, git hooks and configuration (`scripts/`, `.husky/`, `configs/`).

-   Git hooks (husky): `pre-commit` runs `pnpm format` and `validate-staged-widget-versions`; `commit-msg` runs commitlint and `validate-native-dependencies`. Never skip them. The settings ask before you edit `.husky/`.
-   `scripts/validation/` holds the validation scripts (the `validate-*` entries in `package.json` run them). Change a validation only with a test or a documented case it must accept or reject.
-   `scripts/release/` creates releases and modules. It is for maintainers: do not run it, and make changes only with a maintainer's review.
-   Scripts run in CI on the runners named in `.github/workflows/`. Use Node APIs, not shell-only syntax, and avoid absolute paths.
-   `configs/` holds rollup configuration for JavaScript actions and the end-to-end configuration. A change there affects the build of every package.
-   The `version` and `release*` root scripts are denied or asked by the guard; they change versions or publish.
