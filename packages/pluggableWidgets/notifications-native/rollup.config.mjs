// Firebase is an optional dependency of the Notifications widget. Marking it as external before any plugin resolves
// it keeps it out of the widget's native dependencies (Notifications.json), so apps that only use local notifications
// don't require Firebase configuration. The widget loads it lazily when its native modules are present.
const optionalExternal = [/^@react-native-firebase\//];

export default args =>
    args.configDefaultConfig.map(config => ({
        ...config,
        external: Array.isArray(config.external) ? [...config.external, ...optionalExternal] : config.external
    }));
