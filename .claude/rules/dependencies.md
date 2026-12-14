---
paths:
    - "package.json"
    - "pnpm-lock.yaml"
    - "pnpm-workspace.yaml"
    - "align-deps.js"
    - "packages/*/*/package.json"
---

Purpose: package manager, lockfile and version alignment in this pnpm workspace.

-   pnpm only. The workspace is defined in `pnpm-workspace.yaml`; the lockfile is `pnpm-lock.yaml`. Change `package.json` and run `pnpm install`. Never edit the lockfile by hand (the settings deny it) and never create another lockfile.
-   `align-deps.js` and the root `package.json` keep `react-native`, React and the `@react-native/*` packages aligned across packages. After a bump, run the alignment and check every package that declares those versions.
-   Use exact versions for native libraries so builds are reproducible.
-   A new or changed native dependency is checked at commit time by `validate-native-dependencies`. The check needs the dependency to be known to the template and the developer app. Do not bypass it; describe the dependency in the pull request.
-   Local patches (`patches/` on lines that have it) are named after the package version. Regenerate and rename when you bump the package.
-   Adding a dependency to a widget affects every app that uses the Native Mobile Resources module. Prefer a library that native-template already ships.
