import { Notify, Loading, Dialog, LocalStorage } from 'quasar';
import '@quasar/extras/material-icons/material-icons.css';
import 'quasar/src/css/index.sass';

export default {
  plugins: { Notify, Loading, Dialog, LocalStorage },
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
  },
};
