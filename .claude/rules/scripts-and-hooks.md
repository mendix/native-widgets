---
paths:
    - "scripts/**"
    - ".husky/**"
    - "configs/**"
---

Purpose: repository scripts, git hooks and configuration (`scripts/`, `.husky/`, `configs/`).

-   Git hooks (husky): `pre-commit` runs `pnpm format` and `validate-staged-widget-versions`; `commit-msg` runs commitlint. Never skip them. The settings ask before you edit `.husky/`.
-   `scripts/validation/` checks the widget versions of staged files. Change a validation only with a test or a documented case it must accept or reject.
-   `scripts/release/` creates releases and modules. It is for maintainers: do not run it, and make changes only with a maintainer's review.
-   Scripts run on macOS, Linux and Windows CI. Use Node APIs, not shell-only syntax, and avoid absolute paths.
-   `configs/` holds rollup configuration for JavaScript actions and the end-to-end configuration. A change there affects the build of every package.
-   The `version` and `release*` root scripts are denied or asked by the guard; they change versions or publish.
