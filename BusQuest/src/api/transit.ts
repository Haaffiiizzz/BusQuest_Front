import Constants from 'expo-constants';
import { fetch } from 'expo/fetch';
import type { LatLng } from 'react-native-maps';

export type Route = {
  route_short_name: string;
  route_long_name: string;
  route_color: string;
};
type Stop = {
  stop_code: string;
  stop_name: string;
  stop_lat: string;
  stop_lon: string;
};
type Direction = { trip_id: string; shape_id: string; stop_count: number };
type ShapePoint = { shape_pt_lat: string; shape_pt_lon: string; shape_pt_sequence: string };
type Trip = { trip_id: string; direction_id: string; shape_id: string; trip_headsign: string };
type StopTime = { stop_id: string; stop_sequence: string; arrival_time: string; departure_time: string };

// The JSON files store coordinates as strings. The route endpoint returns numbers.
type TransitFiles = {
  routes: Record<string, Route>;
  routes_data: Record<string, { route: Route; directions: Record<string, Direction & { stops: Stop[] }> }>;
  route_shapes: Record<string, Record<string, Direction>>;
  shapes: Record<string, ShapePoint[]>;
  stops: Record<string, Stop>;
  blue_stops: Stop[];
  trips: Record<string, Trip[]>;
  stop_times: Record<string, StopTime[]>;
};

function apiUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, '');

  // On a phone, localhost points to the phone. Use the computer running Expo.
  const host = Constants.expoConfig?.hostUri;
  if (__DEV__ && host) return `http://${new URL(`http://${host}`).hostname}:8082`;
  throw new Error('Set EXPO_PUBLIC_API_URL to the BusQuest API address.');
}

async function request(path: string, signal?: AbortSignal) {
  const response = await fetch(`${apiUrl()}/${path}`, { signal });
  if (!response.ok) throw new Error(`BusQuest could not load ${path} (HTTP ${response.status})`);
  return response;
}

// Fetch only the requested dataset. The full stop_times file is about 99 MB.
export async function getTransitData<K extends keyof TransitFiles>(
  file: K,
  signal?: AbortSignal,
): Promise<TransitFiles[K]> {
  const response = await request(file, signal);
  return response.json();
}

export async function getGtfsText(filename: string, signal?: AbortSignal) {
  const response = await request(`gtfs/${encodeURIComponent(filename)}`, signal);
  return response.text();
}

export type RouteDirection = {
  id: string;
  destination: string;
  coordinates: LatLng[];
  stops: (LatLng & { code: string; name: string })[];
};

export async function getRoute(id: string, signal?: AbortSignal): Promise<RouteDirection[]> {
  const response = await request(`routes/${encodeURIComponent(id)}`, signal);
  return response.json();
}
