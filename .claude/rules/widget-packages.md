---
paths:
    - "packages/pluggableWidgets/**"
    - "packages/jsActions/**"
    - "packages/modules/**"
---

Purpose: conventions for the widget, action and module packages under `packages/`.

-   Each widget is `packages/pluggableWidgets/<name>-native` with `src/`, `typings/`, `e2e/`, `package.json`, `CHANGELOG.md` and an XML definition in `src/`. Copy the structure of a sibling, not a remembered layout.
-   `version` in `package.json` and `src/package.xml` must be identical. Change both together and only for a planned release.
-   `typings/*Props.d.ts` is generated from the XML (the build rewrites it). Edit the XML, build, and commit the regenerated typings. The settings ask before you edit a typings file by hand.
-   Scripts come from `@mendix/pluggable-widgets-tools` (`start`, `build`, `release`, `test`, `lint`). Run `pnpm --filter <package> build` and `test` for the package you changed.
-   `minimumMXVersion` lives in `packages/jsActions/*/package.json` under `marketplace`. Versions differ per line; read them from the line you are on.
-   Native dependencies a package needs go in its own `package.json` (and `configs/e2e/native_dependencies.json` where the end-to-end app needs them). Align them with native-template and make-it-native.
-   Add or update unit tests and snapshots for behaviour changes, and a `CHANGELOG.md` entry (see the changelog rule).
