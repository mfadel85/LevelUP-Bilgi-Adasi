import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'quest.kpitracker.altinyildiz',
  appName: 'Bilgi Ormanı',
  webDir: 'web/dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: '#7cc6fe',
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: '#7cc6fe',
      style: 'DARK',
    },
  },
};

export default config;
