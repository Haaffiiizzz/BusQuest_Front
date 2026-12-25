import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoutePicker, type RouteSelection } from '@/components/route-picker';
import { northEast, placeFilters, routeZoomLimits, southWest, zoomLimits } from '@/constants/map';
import { useLocation } from '@/hooks/useLocation';
import { getBoundaryCorrection } from '@/utils/map';

export default function App() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { initialRegion, hasLocationPermission, isLocating, recenter } = useLocation(mapRef);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [route, setRoute] = useState<RouteSelection | null>(null);
  const [directionIndex, setDirectionIndex] = useState(0);
  const direction = route?.directions[directionIndex];

  const selectRoute = useCallback((selection: RouteSelection) => {
    setDirectionIndex(0);
    setRoute(selection);
    setPickerOpen(false);
  }, []);

  // Refit when the trip or screen margins change. Panning leaves the camera alone.
  useEffect(() => {
    if (!direction) return;
    mapRef.current?.fitToCoordinates(direction.coordinates, {
      edgePadding: { top: insets.top + 130, bottom: insets.bottom + 95, left: 36, right: 36 },
      animated: true,
    });
  }, [direction, insets.top, insets.bottom]);

  function constrainCenter(region: Region) {
    const correction = getBoundaryCorrection(region);
    if (correction) mapRef.current?.animateToRegion(correction, 250);
  }

  // MapView reads initialRegion only when it first appears.
  // Waiting avoids a brief jump from downtown to the user's location.
  if (!initialRegion) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" accessibilityLabel="Finding your location" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        {...(route ? routeZoomLimits : zoomLimits)}
        {...placeFilters}
        initialRegion={initialRegion}
        onMapReady={() => {
          // Android can stop a pan at the edge. Apple Maps uses the
          // correction in onRegionChangeComplete once the pan ends.
          if (Platform.OS === 'android') {
            mapRef.current?.setMapBoundaries(northEast, southWest);
          }
        }}
        onRegionChangeComplete={constrainCenter}
        showsUserLocation={hasLocationPermission}
        showsMyLocationButton={false}
        style={StyleSheet.absoluteFill}
      >
        {route && direction && (
          <Polyline coordinates={direction.coordinates} strokeColor={route.color} strokeWidth={5} />
        )}
        {direction?.stops.map((stop, index) => (
          <Marker
            key={`${route?.id}-${direction.id}-${stop.code}-${index}`}
            coordinate={stop}
            title={stop.name}
            description={`Stop ${stop.code}`}
            anchor={{ x: 0.5, y: 0.5 }}
            tracksViewChanges={false}
          >
            <View style={[styles.stop, { borderColor: route?.color }]} />
          </Marker>
        ))}
      </MapView>
      <View style={[styles.panel, { top: insets.top + 12 }]}>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" style={styles.choose} onPress={() => setPickerOpen(true)}>
            <Text style={styles.action}>{route ? `${route.id}   ·   Change route` : 'Bus routes'}</Text>
          </Pressable>
          {route && (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setRoute(null)}>
              <Text style={styles.action}>Clear</Text>
            </Pressable>
          )}
        </View>
        {direction && route && (
          <View style={styles.row}>
            <View style={styles.container}>
              <Text style={styles.destination}>To {direction.destination}</Text>
              <Text style={styles.count}>{direction.stops.length} stops</Text>
            </View>
            {route.directions.length > 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Switch direction"
                hitSlop={8}
                onPress={() => setDirectionIndex((directionIndex + 1) % route.directions.length)}
              >
                <Text style={styles.action}>Switch</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      {pickerOpen && <RoutePicker onSelect={selectRoute} onClose={() => setPickerOpen(false)} />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="My location"
        accessibilityState={{ busy: isLocating }}
        disabled={isLocating}
        onPress={recenter}
        style={({ pressed }) => [
          styles.locationButton,
          { bottom: insets.bottom + 24, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        {isLocating ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>My location</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute', left: 16, right: 16, backgroundColor: 'white',
    borderRadius: 18, paddingHorizontal: 18, paddingVertical: 4,
    boxShadow: '0 3px 14px rgba(16, 41, 65, 0.18)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48 },
  choose: { flex: 1, paddingVertical: 12 },
  action: { fontWeight: '700', fontSize: 16, color: '#0855A5' },
  destination: { color: '#102941', fontSize: 17, fontWeight: '600' },
  count: { color: '#526479', fontSize: 14, marginBottom: 8 },
  stop: { backgroundColor: 'white', borderWidth: 3, width: 14, height: 14, borderRadius: 7 },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
  },
  locationButton: {
    position: 'absolute',
    right: 16,
    minWidth: 132,
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0855A5',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
