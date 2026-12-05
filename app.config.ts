import type { ExpoConfig } from 'expo/config';

const androidKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim();
const iosKey = process.env.GOOGLE_MAPS_IOS_API_KEY?.trim();

const config: ExpoConfig = {
  name: 'Stadya',
  slug: 'stadya',
  version: '0.1.0',
  scheme: 'stadya',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  ios: { bundleIdentifier: 'com.stadya.app', supportsTablet: true },
  android: { package: 'com.stadya.app' },
  plugins: [
    'expo-router',
    'expo-sqlite',
    'expo-status-bar',
    ['react-native-maps', {
      ...(androidKey ? { androidGoogleMapsApiKey: androidKey } : {}),
      ...(iosKey ? { iosGoogleMapsApiKey: iosKey } : {}),
    }],
  ],
  extra: { mapsConfigured: { android: Boolean(androidKey), ios: Boolean(iosKey) } },
};

export default config;
