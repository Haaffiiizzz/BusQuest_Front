import { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getRoute, getTransitData, type Route, type RouteDirection } from '@/api/transit';

export type RouteSelection = {
  id: string;
  color: string;
  directions: RouteDirection[];
};

type Props = {
  onSelect: (route: RouteSelection) => void;
  onClose: () => void;
};

// Use blue for pale route lines so they stay visible against light streets.
function routeColor(route: Route) {
  return ['FFFFFF', 'FFF0D8', ''].includes(route.route_color)
    ? '#0855A5'
    : `#${route.route_color}`;
}

export function RoutePicker({ onSelect, onClose }: Props) {
  const [routes, setRoutes] = useState<Record<string, Route> | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  // Cancel pending requests when the picker closes so late results cannot change the map.
  useEffect(() => {
    if (routes && !selected) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => {
      controller.abort();
      setError('The transit server took too long to respond.');
    }, 15000);

    async function load() {
      try {
        if (!routes) {
          const catalog = await getTransitData('routes', signal);
          if (!signal.aborted) setRoutes(catalog);
        } else if (selected) {
          const directions = await getRoute(selected, signal);
          if (signal.aborted) return;
          if (!directions.length) {
            setError('This route has no directions available.');
            return;
          }
          onSelect({ id: selected, color: routeColor(routes[selected]), directions });
        }
      } catch {
        if (!signal.aborted) setError('Could not load transit data. Check your connection.');
      } finally {
        clearTimeout(timer);
      }
    }

    void load();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt, onSelect, routes, selected]);

  const matches = Object.entries(routes ?? {})
    .filter(([id, route]) =>
      `${id} ${route.route_long_name}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(([a], [b]) => Number(b === 'BLUE') - Number(a === 'BLUE') ||
      a.localeCompare(b, 'en', { numeric: true }));

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Bus routes</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10}>
            <Text style={styles.link}>Cancel</Text>
          </Pressable>
        </View>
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
        {error ? (
          <View style={styles.message}>
            <Text style={styles.name}>{error}</Text>
            <Pressable accessibilityRole="button" hitSlop={10} onPress={() => {
              setError('');
              setAttempt(value => value + 1);
            }}>
              <Text style={styles.link}>Retry</Text>
            </Pressable>
            {selected && (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => {
                setSelected(null);
                setError('');
              }}>
                <Text style={styles.link}>Choose another route</Text>
              </Pressable>
            )}
          </View>
        ) : !routes || selected ? (
          <View style={styles.message}>
            <ActivityIndicator color="#0855A5" />
            <Text style={styles.name}>{selected ? `Loading ${selected}` : 'Loading routes'}</Text>
          </View>
        ) : (
          <FlatList
            data={matches}
            keyboardShouldPersistTaps="handled"
            keyExtractor={([id]) => id}
            ListEmptyComponent={<Text style={styles.name}>
              {Object.keys(routes).length ? 'No matching routes' : 'No routes available'}
            </Text>}
            renderItem={({ item: [id, route] }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelected(id)}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Text style={[styles.badge, { borderLeftColor: routeColor(route) }]}>{id}</Text>
                <Text style={[styles.name, styles.flex]}>{route.route_long_name || 'Rapid transit'}</Text>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 20, backgroundColor: 'white' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  title: { fontSize: 26, fontWeight: '700', color: '#102941' },
  link: { color: '#0855A5', fontSize: 17, fontWeight: '600' },
  search: { padding: 14, borderRadius: 14, backgroundColor: '#EDF2F7', fontSize: 16, color: '#102941', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#D8E0E9' },
  pressed: { backgroundColor: '#EDF2F7' },
  badge: { color: '#102941', backgroundColor: '#EDF2F7', borderLeftWidth: 5, fontWeight: '800', minWidth: 60, textAlign: 'center', padding: 7, borderRadius: 8 },
  name: { fontSize: 16, color: '#102941' },
  flex: { flex: 1 },
  message: { alignItems: 'center', gap: 24, paddingVertical: 36 },
});
