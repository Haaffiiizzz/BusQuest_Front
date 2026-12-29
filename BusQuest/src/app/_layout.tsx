import { Stack } from 'expo-router';
import { useState } from 'react';

import { ResetApp } from '@/components/reset-app';

export default function RootLayout() {
  // Pause before the map mounts so location permission can be changed before its first request.
  const [reset, setReset] = useState(__DEV__ && process.env.EXPO_PUBLIC_BUSQUEST_RESET === '1');
  if (reset) return <ResetApp onContinue={() => setReset(false)} />;

  // Hide the navigation bar so the map reaches the top edge behind the Bus routes panel.
  return <Stack screenOptions={{ headerShown: false }} />;
}
