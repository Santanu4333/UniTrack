import type { ExpoConfig } from 'expo/config';

const easProjectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? 'c6aa4a8f-4431-462e-b50f-190e23102ec2';

const config: ExpoConfig = {
  name: 'University Attendance Mobile',
  slug: 'university-attendance-mobile',
  scheme: 'uamsmobile',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  plugins: ['expo-router'],
  experiments: {
    typedRoutes: true,
  },
  android: {
    package: 'com.uams.mobile',
  },
  ios: {
    bundleIdentifier: 'com.uams.mobile',
  },
  extra: {
    eas: {
      projectId: easProjectId,
    },
  },
};

export default config;
