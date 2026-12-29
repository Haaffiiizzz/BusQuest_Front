import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

//local
import { RoutePicker, type RouteSelection } from '@/components/route-picker';
import { northEast, placeFilters, routeZoomLimits, southWest, zoomLimits } from '@/constants/map';
import { useLocation } from '@/hooks/useLocation';
import { getBoundaryCorrection } from '@/utils/map';

export default function App() {
  // Keep the floating controls clear of the camera cutout and home indicator.
  const insets = useSafeAreaInsets();

  // The opening view and My location button both control this same map.
  const mapRef = useRef<MapView>(null);
  const { initialRegion, hasLocationPermission, isLocating, recenter } = useLocation(mapRef);

  // The picker can open over an existing route. Cancel leaves that route and direction in place.
  const [pickerOpen, setPickerOpen] = useState(false);
  const [route, setRoute] = useState<RouteSelection | null>(null);
  const [directionIndex, setDirectionIndex] = useState(0);
  
  // The line, stop circles and destination panel all follow this direction.
  const direction = route?.directions[directionIndex];

  // Tapping a route in the list returns to the map and starts with its first direction.
  const selectRoute = useCallback((selection: RouteSelection) => {
    setDirectionIndex(0);
    setRoute(selection);
    setPickerOpen(false);
  }, []);

  // Fit the whole trip between the top panel and My location when the route or direction changes.
  useEffect(() => {
    if (!direction) return;
    mapRef.current?.fitToCoordinates(direction.coordinates, {
      edgePadding: { top: insets.top + 130, bottom: insets.bottom + 95, left: 36, right: 36 },
      animated: true,
    });
  }, [direction, insets.top, insets.bottom]);

  // After a drag outside Winnipeg, slide the map center back inside at the same zoom.
  function constrainCenter(region: Region) {
    const correction = getBoundaryCorrection(region);
    if (correction) mapRef.current?.animateToRegion(correction, 250);
  }

  // Show the opening spinner until the phone location or downtown fallback is ready.
  if (!initialRegion) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" accessibilityLabel="Finding your location" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* The background map allows a wider zoom range while a route is selected. */}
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
        // Show the blue location dot with permission and use our own My location button.
        showsUserLocation={hasLocationPermission}
        showsMyLocationButton={false}
        style={StyleSheet.absoluteFill}
      >
        {/* Draw the selected direction as a colored line through its ordered map points. */}
        {route && direction && (
          <Polyline coordinates={direction.coordinates} strokeColor={route.color} strokeWidth={5} />
        )}
        {/* Each white circle is a stop. Tapping it shows the stop name and number. */}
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
      {/* The white panel floats above the map and expands when a route is selected. */}
      <View style={[styles.panel, { top: insets.top + 12 }]}>
        <View style={styles.row}>
          {/* Bus routes becomes Change route beside the selected route number. */}
          <Pressable accessibilityRole="button" style={styles.choose} onPress={() => setPickerOpen(true)}>
            <Text style={styles.action}>{route ? `${route.id}   ·   Change route` : 'Bus routes'}</Text>
          </Pressable>
          {/* Clear removes the line, stop circles and trip details together. */}
          {route && (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setRoute(null)}>
              <Text style={styles.action}>Clear</Text>
            </Pressable>
          )}
        </View>
        {/* The second row shows where this bus goes and how many stops it serves. */}
        {direction && route && (
          <View style={styles.row}>
            <View style={styles.container}>
              <Text style={styles.destination}>To {direction.destination}</Text>
              <Text style={styles.count}>{direction.stops.length} stops</Text>
            </View>
            {/* Switch cycles through the directions already loaded for this route. */}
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
      {/* Show the search screen over the map only while the picker is open. */}
      {pickerOpen && <RoutePicker onSelect={selectRoute} onClose={() => setPickerOpen(false)} />}
      {/* The bottom-right My location button disables repeated taps while finding a position. */}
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
        {/* Replace the button label with a spinner while the map stays visible. */}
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
  // White route panel, its two rows and the blue actions across the top of the map.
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

  // The small white stop circles get their border color from the selected route.
  stop: { backgroundColor: 'white', borderWidth: 3, width: 16, height: 16, borderRadius: 8 },

  // Center the opening spinner before the full-screen map appears.
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
  },

  // Rounded blue My location button and its white label.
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
