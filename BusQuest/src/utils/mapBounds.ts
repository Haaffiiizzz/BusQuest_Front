import type { LatLng, Region } from 'react-native-maps';

import { northEast, southWest } from '@/constants/mapConfig';

export function isInWinnipeg({ latitude, longitude }: LatLng) {
  return (
    latitude >= southWest.latitude &&
    latitude <= northEast.latitude &&
    longitude >= southWest.longitude &&
    longitude <= northEast.longitude
  );
}

export function getBoundaryCorrection(region: Region): Region | null {
  if (isInWinnipeg(region)) return null;

  // Return to the nearest edge or corner and keep the current zoom.
  const latitude = Math.max(
    southWest.latitude,
    Math.min(northEast.latitude, region.latitude),
  );
  const longitude = Math.max(
    southWest.longitude,
    Math.min(northEast.longitude, region.longitude),
  );

  // Moving the camera triggers this callback again. Ignore tiny rounding
  // differences so the map doesn't keep bouncing at the boundary.
  if (
    Math.abs(latitude - region.latitude) < 0.000005 &&
    Math.abs(longitude - region.longitude) < 0.000005
  ) {
    return null;
  }

  return { ...region, latitude, longitude };
}
