import Constants from 'expo-constants';

import {
  busStops,
  buses,
  notifications,
  projectOverview,
  routeCoordinates,
  routes,
  schedules,
  type BusStop,
  type NotificationItem,
  type ProjectOverview,
  type RouteItem,
  type ScheduleItem,
} from '@/constants/transport-data';

type LiveTrackingData = {
  buses: typeof buses;
  stops: BusStop[];
  routeCoordinates: typeof routeCoordinates;
  eta: number;
};

let workingApiBaseUrl: string | null = null;

function getExpoHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ??
    (Constants as any).manifest?.debuggerHost;

  return hostUri?.split(':')[0];
}

function getApiBaseUrls() {
  const configuredUrl = Constants.expoConfig?.extra?.apiBaseUrl;
  const apiPort = Constants.expoConfig?.extra?.apiPort ?? 4010;
  const expoHost = getExpoHost();
  const urls = [
    configuredUrl && configuredUrl !== 'auto' ? configuredUrl : null,
    expoHost ? `http://${expoHost}:${apiPort}` : null,
    `http://127.0.0.1:${apiPort}`,
    `http://localhost:${apiPort}`,
    `http://10.0.2.2:${apiPort}`,
  ];

  return [...new Set(urls.filter(Boolean) as string[])];
}

const withNextBusPositions = () =>
  buses.map((bus) => ({
    ...bus,
    index: (bus.index + 1) % routeCoordinates.length,
  }));

async function fetchWithTimeout(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);

  try {
    return await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function readJson<T>(path: string): Promise<T> {
  const separator = path.includes('?') ? '&' : '?';
  const candidates = workingApiBaseUrl
    ? [workingApiBaseUrl, ...getApiBaseUrls().filter((url) => url !== workingApiBaseUrl)]
    : getApiBaseUrls();
  let lastError: unknown = null;

  for (const baseUrl of candidates) {
    try {
      const response = await fetchWithTimeout(`${baseUrl}${path}${separator}_=${Date.now()}`);

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      workingApiBaseUrl = baseUrl;
      return response.json() as Promise<T>;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Backend API is unavailable.');
}

export async function getOverview(): Promise<ProjectOverview> {
  try {
    return await readJson('/api/overview');
  } catch {
    return projectOverview;
  }
}

export async function getRoutes(): Promise<RouteItem[]> {
  try {
    return await readJson('/api/routes');
  } catch {
    return routes;
  }
}

export async function getSchedules(): Promise<ScheduleItem[]> {
  try {
    return await readJson('/api/schedules');
  } catch {
    return schedules;
  }
}

export async function getBusStops(): Promise<BusStop[]> {
  try {
    return await readJson('/api/stops');
  } catch {
    return busStops;
  }
}

export async function getNotifications(stopId?: string): Promise<NotificationItem[]> {
  try {
    const query = stopId ? `?stopId=${encodeURIComponent(stopId)}` : '';
    return await readJson(`/api/notifications${query}`);
  } catch {
    if (!stopId) {
      return notifications;
    }

    return notifications.filter((item) => item.targetStopId === stopId);
  }
}

export async function getLiveTrackingData(): Promise<LiveTrackingData> {
  try {
    return await readJson('/api/live-tracking');
  } catch {
    const liveBuses = withNextBusPositions();
    const leadBus = liveBuses[0];
    const currentLocation = routeCoordinates[leadBus.index];
    const destination = routeCoordinates[routeCoordinates.length - 1];

    const distance = Math.sqrt(
      Math.pow(destination.latitude - currentLocation.latitude, 2) +
        Math.pow(destination.longitude - currentLocation.longitude, 2)
    );

    return {
      buses: liveBuses,
      stops: busStops,
      routeCoordinates,
      eta: Math.max(1, Math.round((distance / 0.005) * 60)),
    };
  }
}
