import { useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

//local
import type { Route, RouteDirection, TransitData } from '@/api/transit';

// A tap sends the map everything it needs to draw the trip and switch directions.
export type RouteSelection = {
  id: string;
  color: string;
  directions: RouteDirection[];
};

// Choosing a row updates the map. Cancel closes the list without changing the map.
type Props = {
  routes?: TransitData['routes'];
  error: string;
  onRetry: () => void;
  onSelect: (route: RouteSelection) => void;
  onClose: () => void;
};

// Use blue for pale route lines so they stay visible against light streets.
function routeColor(route: Route) {
  return ['FFFFFF', 'FFF0D8', ''].includes(route.routeColor)
    ? '#011224'
    : `#${route.routeColor}`;
}

export function RoutePicker({ routes, error, onRetry, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');

  // Search the loaded routes as the rider types. Keep BLUE first and sort numbers like 2 before 10.
  const matches = Object.entries(routes ?? {})
    .filter(([id, route]) =>
      `${id} ${route.routeLongName}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(([a], [b]) => Number(b === 'BLUE') - Number(a === 'BLUE') ||
      a.localeCompare(b, 'en', { numeric: true }));

  // Slide the route picker over the map. On Android, Back works like Cancel.
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.page}>
        {/* Bus routes and Cancel stay above the search box as the list scrolls. */}
        <View style={styles.header}>
          <Text style={styles.title}>Bus routes</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10}>
            <Text style={styles.link}>Cancel</Text>
          </Pressable>
        </View>
        {/* Each edit updates the matching rows without another request. */}
        <TextInput
          style={styles.search}
          placeholder="Search by route number or name"
          placeholderTextColor="#526479"
          accessibilityLabel="Search bus routes"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        {/* Below the search box, show Retry, the loading spinner or the matching routes. */}
        {error ? (
          <View style={styles.message}>
            <Text style={styles.name}>{error}</Text>
            {/* Retry clears the message and restarts loading without erasing the search text. */}
            <Pressable accessibilityRole="button" hitSlop={10} onPress={onRetry}>
              <Text style={styles.link}>Retry</Text>
            </Pressable>
          </View>
        ) : !routes ? (
          <View style={styles.message}>
            <ActivityIndicator color="#0855A5" />
            <Text style={styles.name}>Loading routes</Text>
          </View>
        ) : (
          // Only the route rows scroll. A tap still selects a bus while the keyboard is open.
          <FlatList
            data={matches}
            keyboardShouldPersistTaps="handled"
            keyExtractor={([id]) => id}
            // Explain whether the search has no matches or the route list itself is empty.
            ListEmptyComponent={<Text style={styles.name}>
              {Object.keys(routes).length ? 'No matching routes' : 'No routes available'}
            </Text>}
            // Tap the badge or name to show this route on the map.
            renderItem={({ item: [id, route] }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelect({ id, color: routeColor(route), directions: route.directions })}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Text style={[styles.badge, { borderLeftColor: routeColor(route) }]}>{id}</Text>
                <Text style={[styles.name, styles.flex]}>{route.routeLongName || 'Rapid transit'}</Text>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // White picker background, title and Cancel link.
  page: { flex: 1, paddingHorizontal: 20, backgroundColor: 'white' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  title: { fontSize: 26, fontWeight: '700', color: '#102941' },
  link: { color: '#0855A5', fontSize: 17, fontWeight: '600' },
  // Rounded search box above the results.
  search: { padding: 14, borderRadius: 14, backgroundColor: '#EDF2F7', fontSize: 16, color: '#102941', marginBottom: 12 },
  // Route rows, tap highlight and badge with a stripe matching the map line.
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#D8E0E9' },
  pressed: { backgroundColor: '#EDF2F7' },
  badge: { color: '#102941', backgroundColor: '#EDF2F7', borderLeftWidth: 5, fontWeight: '800', minWidth: 60, textAlign: 'center', padding: 7, borderRadius: 8 },
  name: { fontSize: 16, color: '#102941' },
  flex: { flex: 1 },
  // Center the loading and error messages below the search box.
  message: { alignItems: 'center', gap: 24, paddingVertical: 36 },
});
