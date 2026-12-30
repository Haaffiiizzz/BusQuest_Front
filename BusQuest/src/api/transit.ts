import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import type { LatLng } from 'react-native-maps';

export type Route = {
  routeShortName: string;
  routeLongName: string;
  routeColor: string;
};

export type RouteDirection = {
  id: string;
  destination: string;
  coordinates: LatLng[];
  stops: (LatLng & { code: string; name: string })[];
};

export type TransitData = {
  lastChanged: number;
  routes: Record<string, Route & { directions: RouteDirection[] }>;
  stops: (LatLng & { code: string; name: string })[];
};

function apiUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, '');

  // On a phone, localhost points to the phone. Use the computer running Expo.
  const host = Constants.expoConfig?.hostUri;
  if (__DEV__ && host) return `http://${new URL(`http://${host}`).hostname}:8081`;
  throw new Error('Set EXPO_PUBLIC_API_URL to the BusQuest API address.');
}

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function parseSnapshot(text: string): TransitData {
  const data: TransitData = JSON.parse(text);
  if (!data || !validTime(data.lastChanged) ||
      !Array.isArray(data.stops) || !data.stops.length ||
      !data.stops.every(stop => stop && typeof stop.code === 'string' &&
        typeof stop.name === 'string' && Number.isFinite(stop.latitude) &&
        Number.isFinite(stop.longitude)) ||
      !data.routes || !Object.keys(data.routes).length ||
      !Object.values(data.routes).every(route =>
        typeof route.routeShortName === 'string' && typeof route.routeLongName === 'string' &&
        typeof route.routeColor === 'string' && Array.isArray(route.directions) &&
        route.directions.length && route.directions.every(direction =>
          Array.isArray(direction.coordinates) && direction.coordinates.length >= 2 &&
          Array.isArray(direction.stops) && direction.stops.length))) {
    throw new Error('Incomplete transit data');
  }
  return data;
}

let snapshot: TransitData | undefined;

function transitFile() {
  return new File(Paths.document, 'transit-v1.json');
}

// Clear both copies so opening Bus routes tests the first download again.
export function resetTransitData() {
  const file = transitFile();
  if (file.exists) file.delete();
  snapshot = undefined;
}

export async function getTransitData(signal: AbortSignal): Promise<TransitData> {
  const file = transitFile();
  if (!snapshot && file.exists) {
    try {
      snapshot = parseSnapshot(await file.text());
    } catch {
      // A damaged or unreadable cache needs an unconditional download.
    }
  }

  const saved = snapshot;
  let fresh: TransitData;
  let text: string;
  try {
    const url = `${apiUrl()}/transit`;
    if (saved) {
      const check = await fetch(`${url}/lastChanged`, { signal });
      if (!check.ok) throw new Error('Transit timestamp unavailable');
      const { lastChanged } = await check.json();
      if (!validTime(lastChanged)) throw new Error('Invalid transit timestamp');
      if (lastChanged <= saved.lastChanged) return saved;
    }

    // Save the server time from the download itself, even if the phone clock is off.
    const response = await fetch(`${url}?requestedAt=${Date.now()}`, { signal });
    if (response.status !== 200) throw new Error('Transit data unavailable');
    text = await response.text();
    fresh = parseSnapshot(text);
    if (saved && fresh.lastChanged <= saved.lastChanged) return saved;
  } catch (error) {
    // Keep the last working map available offline or during feed updates.
    if (saved) return saved;
    throw error;
  }

  if (!signal.aborted) {
    snapshot = fresh;
    try {
      await file.write(text);
    } catch {
      // The in-memory copy still works if the device is out of space.
      console.warn('Could not save transit data on this device.');
    }
  }
  return fresh;
}
