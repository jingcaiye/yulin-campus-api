import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yulin.campus',
  appName: '榆林学院智慧校园',
  webDir: 'dist',
  server: {
    // 开发时可以使用本地服务器
    // url: 'http://192.168.x.x:5173',
    // cleartext: true
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
    }
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#1e40af',
      showSpinner: false,
    },
  }
};

export default config;
