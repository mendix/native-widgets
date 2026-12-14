---
paths:
    - "**/CHANGELOG.md"
    - "CHANGELOG-template.md"
---

Purpose: how to write a package `CHANGELOG.md` (and the template for a new one).

-   Format: Keep a Changelog. Add entries under `## [Unreleased]` with the headings `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` or `Security`. `CHANGELOG-template.md` at the root is the template for a new package.
-   Write one user-facing sentence per change, for example "We fixed an issue where ...". Do not use backticks in a changelog: release tooling copies the text into release notes.
-   Never add a version heading or a date; the release process turns `[Unreleased]` into a version section.
-   A change under `packages/*/*/src/**` needs an entry in that package's `CHANGELOG.md`. Dependency-only or CI-only changes do not.
-   Mention a breaking change and what the app developer must do. Mention a new minimum Studio Pro or template version when one is required.
-   Do not put internal ticket keys or names in a changelog.
