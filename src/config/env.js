import { Platform } from 'react-native';

// Physical phone/tablet on Wi-Fi? Put your computer's LAN IP here, e.g. '192.168.1.20'.
// (Android emulator uses 10.0.2.2, iOS simulator uses localhost.)
const DEV_HOST_OVERRIDE = null;

const devHost = "172.16.2.215"

const CONFIG = {
  development: {
    API_URL: `http://${devHost}:7007/api`,
    API_LOGGING: true,
  },
  production: {
    API_URL: 'https://your-production-host/api', // TODO: set before release
    API_LOGGING: false,
  },
};

const APP_ENV = __DEV__ ? 'development' : 'production';

export const ENV = { APP_ENV, ...CONFIG[APP_ENV] };
