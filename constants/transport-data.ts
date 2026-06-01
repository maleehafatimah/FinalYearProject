export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type UserRole = 'student' | 'admin' | 'driver';

export type RouteCategory = 'Campus Shuttle' | 'Pars Campus' | 'City Pickup';

export type BusStop = Coordinate & {
  id: string;
  title: string;
  routeIds: string[];
};

export type RouteItem = {
  id: string;
  name: string;
  from: string;
  to: string;
  duration: string;
  busesAssigned: number;
  category: RouteCategory;
  stops: string[];
};

export type ScheduleItem = {
  id: string;
  routeId: string;
  route: string;
  departure: string;
  arrival: string;
  status: 'On Time' | 'Boarding Soon' | 'Delayed';
  serviceDays: string;
};

export type BusItem = {
  id: string;
  code: string;
  routeId: string;
  routeName: string;
  capacity: number;
  occupiedSeats: number;
  driverName: string;
  index: number;
  status: 'In Service' | 'At Stop' | 'Delayed';
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'warning' | 'success';
  targetStopId?: string;
  createdAt: string;
};

export type ProjectOverview = {
  activeBuses: number;
  totalRoutes: number;
  tripsToday: number;
  monitoredStops: number;
  supportedRoles: UserRole[];
};

export const routeCoordinates: Coordinate[] = [
  { latitude: 31.4504, longitude: 73.135 },
  { latitude: 31.453, longitude: 73.1372 },
  { latitude: 31.455, longitude: 73.14 },
  { latitude: 31.458, longitude: 73.1428 },
  { latitude: 31.46, longitude: 73.145 },
  { latitude: 31.4622, longitude: 73.1476 },
  { latitude: 31.465, longitude: 73.15 },
];

export const busStops: BusStop[] = [
  { id: 'stop-1', latitude: 31.4504, longitude: 73.135, title: 'Main Gate', routeIds: ['1', '2'] },
  { id: 'stop-2', latitude: 31.453, longitude: 73.1372, title: 'Admin Block', routeIds: ['1'] },
  { id: 'stop-3', latitude: 31.455, longitude: 73.14, title: 'Library Stop', routeIds: ['1', '3'] },
  { id: 'stop-4', latitude: 31.458, longitude: 73.1428, title: 'Cafeteria Point', routeIds: ['3'] },
  { id: 'stop-5', latitude: 31.46, longitude: 73.145, title: 'Hostel Stop', routeIds: ['1', '3'] },
  { id: 'stop-6', latitude: 31.4622, longitude: 73.1476, title: 'Transport Office', routeIds: ['2'] },
  { id: 'stop-7', latitude: 31.465, longitude: 73.15, title: 'Pars Campus Stop', routeIds: ['1'] },
  { id: 'stop-8', latitude: 31.4668, longitude: 73.152, title: 'Main Campus', routeIds: ['2'] },
];

export const routes: RouteItem[] = [
  {
    id: '1',
    name: 'Campus Loop A',
    from: 'Main Gate',
    to: 'Pars Campus',
    duration: '30 mins',
    busesAssigned: 3,
    category: 'Pars Campus',
    stops: ['Main Gate', 'Admin Block', 'Library Stop', 'Hostel Stop', 'Pars Campus Stop'],
  },
  {
    id: '2',
    name: 'City Connector',
    from: 'City Center',
    to: 'Main Campus',
    duration: '40 mins',
    busesAssigned: 2,
    category: 'City Pickup',
    stops: ['City Center', 'Mall Road', 'Main Gate', 'Transport Office', 'Main Campus'],
  },
  {
    id: '3',
    name: 'Hostel Shuttle',
    from: 'Boys Hostel',
    to: 'Academic Block',
    duration: '25 mins',
    busesAssigned: 2,
    category: 'Campus Shuttle',
    stops: ['Boys Hostel', 'Cafeteria Point', 'Library Stop', 'Hostel Stop', 'Academic Block'],
  },
];

export const schedules: ScheduleItem[] = [
  {
    id: '1',
    routeId: '1',
    route: 'Campus Loop A',
    departure: '08:00 AM',
    arrival: '08:30 AM',
    status: 'On Time',
    serviceDays: 'Mon-Fri',
  },
  {
    id: '2',
    routeId: '2',
    route: 'City Connector',
    departure: '09:00 AM',
    arrival: '09:40 AM',
    status: 'Boarding Soon',
    serviceDays: 'Mon-Sat',
  },
  {
    id: '3',
    routeId: '3',
    route: 'Hostel Shuttle',
    departure: '10:00 AM',
    arrival: '10:25 AM',
    status: 'On Time',
    serviceDays: 'Daily',
  },
  {
    id: '4',
    routeId: '1',
    route: 'Campus Loop A',
    departure: '02:00 PM',
    arrival: '02:30 PM',
    status: 'Delayed',
    serviceDays: 'Mon-Fri',
  },
];

export const buses: BusItem[] = [
  {
    id: 'bus-1',
    code: 'BUS-101',
    routeId: '1',
    routeName: 'Campus Loop A',
    capacity: 50,
    occupiedSeats: 32,
    driverName: 'Ali Raza',
    index: 1,
    status: 'In Service',
  },
  {
    id: 'bus-2',
    code: 'BUS-204',
    routeId: '2',
    routeName: 'City Connector',
    capacity: 45,
    occupiedSeats: 27,
    driverName: 'Usman Tariq',
    index: 3,
    status: 'At Stop',
  },
  {
    id: 'bus-3',
    code: 'BUS-305',
    routeId: '3',
    routeName: 'Hostel Shuttle',
    capacity: 35,
    occupiedSeats: 20,
    driverName: 'Hassan Iqbal',
    index: 4,
    status: 'In Service',
  },
];

export const notifications: NotificationItem[] = [
  {
    id: 'note-1',
    title: 'Approaching Stop',
    message: 'Campus Loop A is 3 minutes away from Library Stop.',
    level: 'success',
    targetStopId: 'stop-3',
    createdAt: '08:12 AM',
  },
  {
    id: 'note-2',
    title: 'Route Delay',
    message: 'Afternoon Pars Campus trip is running 10 minutes late.',
    level: 'warning',
    targetStopId: 'stop-7',
    createdAt: '01:54 PM',
  },
  {
    id: 'note-3',
    title: 'Schedule Reminder',
    message: 'City Connector boarding starts in 5 minutes at Main Gate.',
    level: 'info',
    targetStopId: 'stop-1',
    createdAt: '08:55 AM',
  },
];

export const projectOverview: ProjectOverview = {
  activeBuses: buses.length,
  totalRoutes: routes.length,
  tripsToday: schedules.length,
  monitoredStops: busStops.length,
  supportedRoles: ['student', 'admin', 'driver'],
};
