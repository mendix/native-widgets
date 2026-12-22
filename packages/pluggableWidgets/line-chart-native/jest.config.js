const base = require("@mendix/pluggable-widgets-tools/test-config/jest.native.config.js");

module.exports = {
    ...base,
    transformIgnorePatterns: [
        "node_modules/(?!(.*react-native.*|victory-|(\\.pnpm/)?(d3-[a-z-]+|internmap)(@[^/]+)?|@shopify/flash-list)/)"
    ]
};
