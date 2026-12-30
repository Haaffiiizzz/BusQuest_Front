import { Platform } from 'react-native';
import type { MapViewProps, Region } from 'react-native-maps';

// The map center stays inside this rectangle. Streets beyond the city
// can still appear near the edges of the screen.
export const northEast = { latitude: 50.01289, longitude: -96.93091 };
export const southWest = { latitude: 49.71711, longitude: -97.36909 };

// Start downtown when the device is outside Winnipeg or has no location.
// Both starting points use the same deltas so they open at the same zoom.
export const fallbackRegion: Region = {
  latitude: 49.8951,
  longitude: -97.1384,
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};


const stopZoomLimitDistance = 4; // distance to show stops when route not selected
const routeZoomLimitDistance = 10; // distance for stops on route

//calculated as latdelta = distance / 111, longdelta = distance / 71.7
export const stopZoomLimits = { latitudeDelta: stopZoomLimitDistance / 111, longitudeDelta: stopZoomLimitDistance / 71.7};
export const routeStopZoomLimits = { latitudeDelta: routeZoomLimitDistance / 111, longitudeDelta: routeZoomLimitDistance / 71.7};

// Apple Maps measures camera distance in metres. Google Maps uses zoom levels.
export const zoomLimits = Platform.OS === 'ios'
  ? { cameraZoomRange: { maxCenterCoordinateDistance: 40000 } }
  : { minZoomLevel: 11, maxZoomLevel: 20 };

// Apple Maps only shows places in the listed categories.
// Google Maps groups business icons and names separately from roads and transit.
export const placeFilters: Pick<MapViewProps, 'pointsOfInterestFilter' | 'customMapStyle'> =
  Platform.OS === 'ios'
    ? {
        pointsOfInterestFilter: [
          'publicTransport',
          'airport',
          'hospital',
          'school',
          'university',
          'park',
        ],
      }
    : {
        customMapStyle: [
          {
            featureType: 'poi.business',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
        ],
      };

// Longer trips need more room to fit between the route panel and location button.
export const routeZoomLimits = Platform.OS === 'ios'
  ? { cameraZoomRange: { maxCenterCoordinateDistance: 80000 } }
  : { minZoomLevel: 9, maxZoomLevel: 20 };
