import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.luiswest.citasmedicas',
  appName: 'citas-medicas',
  webDir: 'dist/citas_medicas/browser',
  server: {
    cleartext: true, //http sin cifrado
    androidScheme: 'http'
  }
};

export default config;
