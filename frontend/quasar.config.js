const { configure } = require('quasar/wrappers');

module.exports = configure(function (/* ctx */) {
  return {
    eslint: { fix: true, include: ['src'] },

    boot: ['axios', 'pinia'],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons', 'fontawesome-v6'],

    build: {
      target: { browser: ['es2019', 'edge88', 'firefox78', 'chrome87', 'safari13.1'] },
      vueRouterMode: 'hash',
    },

    devServer: {
      open: true,
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },

    framework: {
      config: {
        brand: {
          primary: '#6C63FF',
          secondary: '#FF6584',
          accent: '#43D9AD',
          dark: '#0F0F1A',
          'dark-page': '#0A0A14',
          positive: '#43D9AD',
          negative: '#FF5252',
          info: '#6C63FF',
          warning: '#FFB547',
        },
        notify: { position: 'top-right', timeout: 3000 },
        loading: { spinnerSize: 40 },
      },
      plugins: ['Notify', 'Loading', 'Dialog', 'LocalStorage'],
    },
  };
});
