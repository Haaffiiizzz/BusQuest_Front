import * as Location from 'expo-location';
import { type RefObject, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import type MapView from 'react-native-maps';
import type { LatLng, Region } from 'react-native-maps';

//local
import { fallbackRegion } from '@/constants/mapConfig';
import { isInWinnipeg } from '@/utils/mapBounds';

export function useLocation(mapRef: RefObject<MapView | null>) {
  const [request, setRequest] = useState<'initial' | 'recenter' | null>('initial');
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);

  useEffect(() => {
    if (!request) return;
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    function finish(coords?: LatLng, message?: string) {
      // Ignore location results that arrive after the timeout or after leaving the screen.
      if (!active) return;
      active = false;
      clearTimeout(timeout);
      setRequest(null);

      // Only use downtown on startup. A failed button tap should leave
      // the user looking at the same part of the map.
      if (!coords || !isInWinnipeg(coords)) {
        if (request === 'initial') {
          setInitialRegion(fallbackRegion);
        } else {
          Alert.alert(
            'My location',
            coords
              ? 'Your location is outside the Winnipeg map area.'
              : message ?? 'Check that location services are on and try again.',
          );
        }
        return;
      }

      const region = {
        ...fallbackRegion,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
      if (request === 'initial') {
        setInitialRegion(region);
      } else {
        mapRef.current?.animateToRegion(region, 400);
      }
    }

    async function locate() {
      try {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        setHasLocationPermission(granted);
        if (!granted) {
          return finish(undefined, 'Allow location access in your phone settings to use this button.');
        }

        // Give the phone 15 seconds to find a location after permission is granted.
        timeout = setTimeout(() => finish(), 15000);
        const { coords } = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        finish(coords);
      } catch {
        finish();
      }
    }

    void locate();
    return () => {
      // The permission prompt or location request may finish after we leave this screen.
      active = false;
      clearTimeout(timeout);
    };
  }, [mapRef, request]);

  return {
    initialRegion,
    hasLocationPermission,
    isLocating: request !== null,
    recenter: () => setRequest('recenter'),
  };
}
