const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  // Configuração para resolver problemas com expo-sqlite no web
  config.resolve.fallback = {
    ...config.resolve.fallback,
    fs: false,
    path: false,
    crypto: false,
  };

  // Configuração para arquivos WASM
  config.module.rules.push({
    test: /\.wasm$/,
    type: 'asset/resource',
  });

  // Configuração para resolver o problema do wa-sqlite.wasm
  config.resolve.alias = {
    ...config.resolve.alias,
    'expo-sqlite': 'expo-sqlite/web',
  };

  return config;
};
