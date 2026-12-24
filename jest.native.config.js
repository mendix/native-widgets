/**
 * Jest config for the native packages of this repo (widgets and tools) that need more than the default one of
 * @mendix/pluggable-widgets-tools. It is the tools' native config with the repo's overrides applied, kept in one place so
 * no package carries its own copy. A package opts in from its `test` script:
 *
 *     "test": "jest --config ../../../jest.native.config.js"
 *
 * (the path is relative to the package, which is the directory the tests run from, and the tools' config reads that.)
 *
 * Add an override here when a test setup needs something the default config does not do, such as:
 *   - a package that is only published as ES modules: add it to ES_MODULE_PACKAGES below;
 *   - a module that cannot run under Jest: add it to `moduleNameMapper` (below, spread the base one first);
 *   - setup that every test needs: add it to `setupFilesAfterEnv` (spread the base one first).
 */
const base = require("@mendix/pluggable-widgets-tools/test-config/jest.native.config.js");

/**
 * Packages that are only published as ES modules, which Jest does not transform from node_modules by default
 * (the tests then fail with "Must use import to load ES Module" or "Unexpected token 'export'").
 * Each entry is a regex fragment matching the package folder name. Add a package here to have Jest run it through Babel.
 */
const ES_MODULE_PACKAGES = [
    "d3-[a-z-]+", // d3-scale, d3-shape, ... used by the chart code
    "internmap" // used by d3-array
];

/**
 * The tools' pattern says "ignore node_modules except these packages". Add ours to that list rather than replacing
 * the list, so packages the tools allow now or later stay allowed. pnpm keeps packages in `.pnpm/<name>@<version>/`,
 * hence the optional prefix and version suffix.
 */
function allowEsModulePackages(pattern) {
    const start = "(?!(";
    if (typeof pattern !== "string" || !pattern.includes(start)) {
        throw new Error(
            `jest.native.config.js: the tools' transformIgnorePatterns changed shape (${pattern}). Update allowEsModulePackages.`
        );
    }
    return pattern.replace(start, `${start}(\\.pnpm/)?(${ES_MODULE_PACKAGES.join("|")})(@[^/]+)?|`);
}

module.exports = {
    ...base,
    transformIgnorePatterns: base.transformIgnorePatterns.map(allowEsModulePackages)
};
