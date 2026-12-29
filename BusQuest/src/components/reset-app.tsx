import { useState } from 'react';
import { Button, Linking, Platform, Text, View } from 'react-native';

import { resetTransitData } from '@/api/transit';

export function ResetApp({ onContinue }: { onContinue: () => void }) {
  const [message, setMessage] = useState('');

  // Keep the reset scoped to BusQuest even when multiple projects share Expo Go.
  function clearRoutes() {
    try {
      resetTransitData();
      setMessage('Saved routes cleared. Open Bus routes to download them again.');
    } catch {
      setMessage('Could not clear saved routes. Try again.');
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 28, gap: 18, backgroundColor: 'white' }}>
      <Text style={{ fontSize: 26, fontWeight: '700', color: '#102941' }}>Reset BusQuest</Text>
      <Button title="Clear saved routes" onPress={clearRoutes} />
      {message ? <Text accessibilityRole="alert" style={{ color: '#102941' }}>{message}</Text> : null}
      {/* Only the operating system can change the permission decision. */}
      <Text style={{ color: '#102941', lineHeight: 22 }}>
        To test the location prompt, choose {Platform.OS === 'ios' ? 'Ask Next Time' : 'Ask every time'} in
        location settings if available. In Expo Go this can affect other projects. Return here when done.
      </Text>
      <Button title="Open app settings" onPress={() => {
        Linking.openSettings().catch(() => setMessage('Open app permissions in your phone settings.'));
      }} />
      <Button title="Start BusQuest" onPress={onContinue} />
    </View>
  );
}
