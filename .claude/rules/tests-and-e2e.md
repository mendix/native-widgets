---
paths:
    - "**/__tests__/**"
    - "**/e2e/**"
    - "maestro/**"
    - "configs/e2e/**"
---

Purpose: unit tests, snapshots and end-to-end tests.

-   Unit tests run with `pnpm --filter <package> test` (jest through `pluggable-widgets-tools test:unit:native`). Tests sit in `__tests__/` next to the source. Update snapshots deliberately and review the diff.
-   Test behaviour, not implementation: render the widget with props and assert what the user sees.
-   End-to-end tests are Maestro flows (`maestro/`, the package `e2e/` folders and `configs/e2e/`). They need a device or emulator and a test project. Do not start them from a session; describe which flows a change affects.
-   Screenshots and failure artifacts (`**/e2e/images/actual`, `maestro/debug`, `maestro/videos`) are ignored by git. Do not commit them. Baseline images are committed only when the design intentionally changes.
-   `configs/e2e/google-services.json` is the tracked test configuration for the end-to-end app. Do not add other Firebase files.
-   A bug fix needs a test that fails without the fix whenever the code is testable.
