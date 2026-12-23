/**
 * Jest config for every package whose tests load d3 (the chart code in @mendix/piw-native-utils-internal and the
 * widgets that use it).
 *
 * d3 ships as ES modules, and the tools' native Jest config does not transform it: tests fail with "Must use import to
 * load ES Module". This is the tools' config with d3 (and internmap, which d3-array needs) added to what is transformed.
 * It is the only place that knows about it, so a package opts in from its `test` script instead of carrying a copy:
 *
 *     "test": "jest --config ../../../jest.native-d3.config.js"
 *
 * (the path is relative to the package, which is the directory the tests run from; the tools' config reads it.)
 */
const base = require("@mendix/pluggable-widgets-tools/test-config/jest.native.config.js");

module.exports = {
    ...base,
    transformIgnorePatterns: [
        "node_modules/(?!(.*react-native.*|victory-|(\\.pnpm/)?(d3-[a-z-]+|internmap)(@[^/]+)?|@shopify/flash-list)/)"
    ]
};
