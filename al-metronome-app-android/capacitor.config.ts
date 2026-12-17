import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.alexandre.metriramp',
  appName: 'MetriRamp',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    backgroundColor: '#0F172A'
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false
    }
  }
}

export default config
