module.exports = function override(config) {
  config.devServer = {
    ...config.devServer,
    setupMiddlewares: (middlewares, devServer) => {
      if (!devServer) throw new Error('webpack-dev-server is not defined');
      return middlewares;
    }
  };
  return config;
};
const { override } = require('customize-cra');

module.exports = override(
  config => {
    config.ignoreWarnings = [/Failed to parse source map/];
    return config;
  }
);