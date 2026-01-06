const { getDefaultConfig } = require('@expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

// Prioritize 'browser' to avoid Node.js builds (undici error).
// We have polyfilled 'document' to support the browser build.
defaultConfig.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = defaultConfig;