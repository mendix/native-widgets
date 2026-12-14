---
paths:
    - "packages/tools/**"
---

Purpose: the shared internal packages under `packages/tools/`.

-   `packages/tools/piw-utils-internal` and `packages/tools/piw-native-utils-internal` are used by many widgets. A change here can affect every widget; run the tests of the packages that import it.
-   On a fresh clone build them first: `pnpm build:internal-utils`. A widget build that cannot resolve `@mendix/piw-utils-internal` usually means this step was skipped.
-   Keep the public surface small and typed. A new helper is exported from the package index and has a unit test.
-   Utilities are internal: they are bundled into widgets, not published. Do not add a runtime dependency without checking that every consuming widget can bundle it.
-   Changes to shared hooks or helpers get a `CHANGELOG.md` line in each widget whose behaviour changes.
