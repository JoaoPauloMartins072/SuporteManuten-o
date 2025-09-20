const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configuração para resolver problemas com expo-sqlite no web
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Configuração para arquivos WASM
config.resolver.assetExts.push('wasm');

// Configuração para resolver o problema do wa-sqlite.wasm
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Configuração específica para web
if (process.env.EXPO_PLATFORM === 'web') {
  config.resolver.alias = {
    ...config.resolver.alias,
    'expo-sqlite': 'expo-sqlite/web',
  };
}

module.exports = config;
