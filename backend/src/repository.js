import { busStops, buses, notifications, routeCoordinates, routes, schedules } from './data.js';

const demoUsers = [
  {
    id: 1,
    fullName: 'Student User',
    email: 'student@uaf.edu.pk',
    role: 'student',
  },
  {
    id: 2,
    fullName: 'Transport Admin',
    email: 'admin@uaf.edu.pk',
    role: 'admin',
  },
  {
    id: 3,
    fullName: 'Driver User',
    email: 'driver@uaf.edu.pk',
    role: 'driver',
  },
];

const routeCategories = new Set(['Campus Shuttle', 'Pars Campus', 'City Pickup']);
const busStatuses = new Set(['In Service', 'At Stop', 'Delayed']);
const scheduleStatuses = new Set(['On Time', 'Boarding Soon', 'Delayed']);
const notificationLevels = new Set(['info', 'warning', 'success']);

function asRequiredString(value, fieldName) {
  const text = String(value ?? '').trim();

  if (!text) {
    throw new Error(`${fieldName} is required.`);
  }

  return text;
}

function asPositiveNumber(value, fieldName) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${fieldName} must be a positive number.`);
  }

  return number;
}

function asNonNegativeNumber(value, fieldName) {
  const number = Number(value ?? 0);

  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${fieldName} must be zero or a positive number.`);
  }

  return number;
}

function pickAllowed(value, allowed, fallback) {
  return allowed.has(value) ? value : fallback;
}

function nextId(items, prefix = '') {
  const currentMax = items.reduce((max, item) => {
    const number = Number(String(item.id).replace(prefix, '').replace('bus-', '').replace('note-', ''));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 0);

  return `${prefix}${currentMax + 1}`;
}

function parseStops(value) {
  const stops = Array.isArray(value) ? value : String(value ?? '').split(',');
  return stops.map((stop) => String(stop).trim()).filter(Boolean);
}

function findMockRoute(routeId) {
  return routes.find((route) => String(route.id) === String(routeId));
}

function replaceMockRouteStops(routeId, stopNames) {
  for (let index = busStops.length - 1; index >= 0; index -= 1) {
    const stop = busStops[index];
    stop.routeIds = stop.routeIds.filter((id) => String(id) !== String(routeId));

    if (!stop.routeIds.length) {
      busStops.splice(index, 1);
    }
  }

  stopNames.forEach((title, index) => {
    const coordinate = getGeneratedCoordinate(busStops.length + index);
    busStops.push({
      id: nextId(busStops, 'stop-'),
      title,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      routeIds: [String(routeId)],
    });
  });
}

function mapScheduleRecord(schedule, routeName) {
  return {
    id: String(schedule.id),
    routeId: String(schedule.route_id ?? schedule.routeId),
    route: routeName ?? schedule.route,
    departure: schedule.departure_time ?? schedule.departure,
    arrival: schedule.arrival_time ?? schedule.arrival,
    serviceDays: schedule.service_days ?? schedule.serviceDays,
    status: schedule.status,
  };
}

function getGeneratedCoordinate(index) {
  const existing = routeCoordinates[index];

  if (existing) {
    return existing;
  }

  const last = routeCoordinates[routeCoordinates.length - 1] ?? {
    latitude: 31.4504,
    longitude: 73.135,
  };

  return {
    latitude: Number((last.latitude + 0.0018 * (index - routeCoordinates.length + 1)).toFixed(6)),
    longitude: Number((last.longitude + 0.002 * (index - routeCoordinates.length + 1)).toFixed(6)),
  };
}

function mapRouteRecord(route, routeStops) {
  return {
    id: String(route.id),
    name: route.name,
    from: route.origin ?? route.from,
    to: route.destination ?? route.to,
    duration: `${route.duration_minutes ?? parseInt(route.duration, 10)} mins`,
    busesAssigned: route.buses_assigned ?? route.busesAssigned,
    category: route.category,
    stops: routeStops.map((stop) => stop.name ?? stop.title),
  };
}

function mapBusRecord(bus) {
  return {
    id: `bus-${bus.id}`,
    code: bus.code,
    routeId: bus.route_id ? String(bus.route_id) : '',
    routeName: bus.route_name ?? 'Unassigned Route',
    capacity: bus.capacity,
    occupiedSeats: bus.occupied_seats,
    driverName: bus.driver_name,
    index: bus.index ?? 0,
    status: bus.status,
  };
}

export async function getOverview(pool) {
  if (!pool) {
    return {
      activeBuses: buses.length,
      totalRoutes: routes.length,
      tripsToday: schedules.length,
      monitoredStops: busStops.length,
      supportedRoles: ['student', 'admin', 'driver'],
    };
  }

  const [busCount, routeCount, scheduleCount, stopCount] = await Promise.all([
    pool.query('select count(*)::int as count from buses'),
    pool.query('select count(*)::int as count from routes'),
    pool.query('select count(*)::int as count from schedules'),
    pool.query('select count(*)::int as count from stops'),
  ]);

  return {
    activeBuses: busCount.rows[0].count,
    totalRoutes: routeCount.rows[0].count,
    tripsToday: scheduleCount.rows[0].count,
    monitoredStops: stopCount.rows[0].count,
    supportedRoles: ['student', 'admin', 'driver'],
  };
}

export async function getRoutes(pool) {
  if (!pool) {
    return routes;
  }

  const routeResult = await pool.query('select * from routes order by id');
  const stopResult = await pool.query('select * from stops order by route_id, stop_order');

  return routeResult.rows.map((route) =>
    mapRouteRecord(
      route,
      stopResult.rows.filter((stop) => stop.route_id === route.id)
    )
  );
}

export async function getSchedules(pool) {
  if (!pool) {
    return schedules;
  }

  const result = await pool.query(`
    select
      schedules.id,
      schedules.route_id,
      routes.name as route,
      schedules.departure_time,
      schedules.arrival_time,
      schedules.service_days,
      schedules.status
    from schedules
    join routes on routes.id = schedules.route_id
    order by schedules.id
  `);

  return result.rows.map((row) => ({
    id: String(row.id),
    routeId: String(row.route_id),
    route: row.route,
    departure: row.departure_time,
    arrival: row.arrival_time,
    serviceDays: row.service_days,
    status: row.status,
  }));
}

export async function getStops(pool) {
  if (!pool) {
    return busStops;
  }

  const result = await pool.query(`
    select id, name, latitude, longitude, route_id
    from stops
    order by route_id, stop_order
  `);

  return result.rows.map((row) => ({
    id: `stop-${row.id}`,
    title: row.name,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    routeIds: [String(row.route_id)],
  }));
}

export async function getNotifications(pool, stopId) {
  if (!pool) {
    if (!stopId) {
      return notifications;
    }

    const filtered = notifications.filter((item) => item.targetStopId === stopId);

    return filtered.length
      ? filtered
      : [
          {
            id: 'note-filtered',
            title: 'Approaching Stop',
            message: 'A monitored bus is nearing your selected stop.',
            level: 'info',
            targetStopId: stopId,
            createdAt: 'Now',
          },
        ];
  }

  const result = stopId
    ? await pool.query(
        `
        select id, title, message, level, stop_id, created_at
        from notifications
        where stop_id = $1
        order by id desc
      `,
        [Number(String(stopId).replace('stop-', ''))]
      )
    : await pool.query(`
        select id, title, message, level, stop_id, created_at
        from notifications
        order by id desc
      `);

  return result.rows.map((row) => ({
    id: `note-${row.id}`,
    title: row.title,
    message: row.message,
    level: row.level,
    targetStopId: row.stop_id ? `stop-${row.stop_id}` : undefined,
    createdAt: row.created_at,
  }));
}

export async function getLiveTracking(pool) {
  if (!pool) {
    const leadBus = buses[0];
    const location = routeCoordinates[leadBus?.index ?? 0];
    const destination = routeCoordinates[routeCoordinates.length - 1];
    const distance =
      location && destination
        ? Math.sqrt(
            Math.pow(destination.latitude - location.latitude, 2) +
              Math.pow(destination.longitude - location.longitude, 2)
          )
        : 0;

    return {
      buses,
      stops: busStops,
      routeCoordinates,
      eta: Math.max(1, Math.round((distance / 0.005) * 60)),
    };
  }

  const [busResult, locationResult, stopResult] = await Promise.all([
    pool.query(`
      select buses.id, buses.code, buses.route_id, buses.capacity, buses.occupied_seats, buses.driver_name, buses.status, routes.name as route_name
      from buses
      left join routes on routes.id = buses.route_id
      order by buses.id
    `),
    pool.query(`
      select distinct on (bus_id) bus_id, latitude, longitude, recorded_at
      from bus_locations
      order by bus_id, recorded_at desc
    `),
    pool.query(`
      select id, name, route_id, latitude, longitude
      from stops
      order by route_id, stop_order
    `),
  ]);

  const trackingStops = stopResult.rows.map((row) => ({
    id: `stop-${row.id}`,
    title: row.name,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    routeIds: [String(row.route_id)],
  }));
  const coordinates = trackingStops.length
    ? trackingStops.map((stop) => ({
        latitude: stop.latitude,
        longitude: stop.longitude,
      }))
    : routeCoordinates;

  const busesWithLocation = busResult.rows.map((bus, index) => {
    const latest = locationResult.rows.find((row) => row.bus_id === bus.id);
    const coordinateIndex = latest
      ? Math.max(
          0,
          coordinates.findIndex(
            (point) =>
              point.latitude === Number(latest.latitude) && point.longitude === Number(latest.longitude)
          )
        )
      : index;

    return {
      ...mapBusRecord(bus),
      index: coordinateIndex,
    };
  });

  const leadBus = busesWithLocation[0];
  const location = coordinates[leadBus?.index ?? 0];
  const destination = coordinates[coordinates.length - 1];
  const distance =
    location && destination
      ? Math.sqrt(
          Math.pow(destination.latitude - location.latitude, 2) +
            Math.pow(destination.longitude - location.longitude, 2)
        )
      : 0;

  return {
    buses: busesWithLocation,
    stops: trackingStops,
    routeCoordinates: coordinates,
    eta: Math.max(1, Math.round((distance / 0.005) * 60)),
  };
}

export async function createRoute(pool, payload) {
  const name = asRequiredString(payload.name, 'Route name');
  const origin = asRequiredString(payload.from ?? payload.origin, 'Origin');
  const destination = asRequiredString(payload.to ?? payload.destination, 'Destination');
  const durationMinutes = asPositiveNumber(payload.durationMinutes ?? payload.duration, 'Duration');
  const category = pickAllowed(payload.category, routeCategories, 'Campus Shuttle');
  const stopNames = parseStops(payload.stops);

  if (!stopNames.length) {
    throw new Error('At least one stop is required.');
  }

  if (!pool) {
    const id = nextId(routes);
    const newRoute = {
      id,
      name,
      from: origin,
      to: destination,
      duration: `${durationMinutes} mins`,
      busesAssigned: asNonNegativeNumber(payload.busesAssigned, 'Assigned buses'),
      category,
      stops: stopNames,
    };

    routes.push(newRoute);

    stopNames.forEach((title, index) => {
      const coordinate = getGeneratedCoordinate(busStops.length + index);
      routeCoordinates.push(coordinate);
      busStops.push({
        id: `stop-${busStops.length + 1}`,
        title,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        routeIds: [id],
      });
    });

    return newRoute;
  }

  const client = await pool.connect();

  try {
    await client.query('begin');
    const routeCode = String(payload.routeCode || `R-${Date.now().toString().slice(-6)}`);
    const routeResult = await client.query(
      `
        insert into routes (name, route_code, category, origin, destination, duration_minutes, buses_assigned)
        values ($1, $2, $3, $4, $5, $6, $7)
        returning *
      `,
      [
        name,
        routeCode,
        category,
        origin,
        destination,
        durationMinutes,
        asNonNegativeNumber(payload.busesAssigned, 'Assigned buses'),
      ]
    );
    const route = routeResult.rows[0];
    const insertedStops = [];

    for (const [index, stopName] of stopNames.entries()) {
      const coordinate = getGeneratedCoordinate(index);
      const stopResult = await client.query(
        `
          insert into stops (route_id, name, latitude, longitude, stop_order)
          values ($1, $2, $3, $4, $5)
          returning *
        `,
        [route.id, stopName, coordinate.latitude, coordinate.longitude, index + 1]
      );
      insertedStops.push(stopResult.rows[0]);
    }

    await client.query('commit');
    return mapRouteRecord(route, insertedStops);
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

export async function updateRoute(pool, routeId, payload) {
  const normalizedRouteId = String(routeId);
  const name = asRequiredString(payload.name, 'Route name');
  const origin = asRequiredString(payload.from ?? payload.origin, 'Origin');
  const destination = asRequiredString(payload.to ?? payload.destination, 'Destination');
  const durationMinutes = asPositiveNumber(payload.durationMinutes ?? payload.duration, 'Duration');
  const category = pickAllowed(payload.category, routeCategories, 'Campus Shuttle');
  const busesAssigned = asNonNegativeNumber(payload.busesAssigned, 'Assigned buses');
  const stopNames = parseStops(payload.stops);

  if (!stopNames.length) {
    throw new Error('At least one stop is required.');
  }

  if (!pool) {
    const route = findMockRoute(normalizedRouteId);

    if (!route) {
      throw new Error('Route was not found.');
    }

    route.name = name;
    route.from = origin;
    route.to = destination;
    route.duration = `${durationMinutes} mins`;
    route.busesAssigned = busesAssigned;
    route.category = category;
    route.stops = stopNames;

    replaceMockRouteStops(route.id, stopNames);

    buses.forEach((bus) => {
      if (String(bus.routeId) === normalizedRouteId) {
        bus.routeName = name;
      }
    });

    schedules.forEach((schedule) => {
      if (String(schedule.routeId) === normalizedRouteId) {
        schedule.route = name;
      }
    });

    return route;
  }

  const client = await pool.connect();

  try {
    await client.query('begin');
    const routeResult = await client.query(
      `
        update routes
        set name = $1,
            category = $2,
            origin = $3,
            destination = $4,
            duration_minutes = $5,
            buses_assigned = $6
        where id = $7
        returning *
      `,
      [name, category, origin, destination, durationMinutes, busesAssigned, Number(normalizedRouteId)]
    );

    if (!routeResult.rows.length) {
      throw new Error('Route was not found.');
    }

    await client.query('delete from stops where route_id = $1', [Number(normalizedRouteId)]);

    const insertedStops = [];
    for (const [index, stopName] of stopNames.entries()) {
      const coordinate = getGeneratedCoordinate(index);
      const stopResult = await client.query(
        `
          insert into stops (route_id, name, latitude, longitude, stop_order)
          values ($1, $2, $3, $4, $5)
          returning *
        `,
        [Number(normalizedRouteId), stopName, coordinate.latitude, coordinate.longitude, index + 1]
      );
      insertedStops.push(stopResult.rows[0]);
    }

    await client.query('commit');
    return mapRouteRecord(routeResult.rows[0], insertedStops);
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteRoute(pool, routeId) {
  const normalizedRouteId = String(routeId);

  if (!pool) {
    const index = routes.findIndex((route) => String(route.id) === normalizedRouteId);

    if (index === -1) {
      throw new Error('Route was not found.');
    }

    const [removedRoute] = routes.splice(index, 1);
    replaceMockRouteStops(removedRoute.id, []);

    for (let scheduleIndex = schedules.length - 1; scheduleIndex >= 0; scheduleIndex -= 1) {
      if (String(schedules[scheduleIndex].routeId) === normalizedRouteId) {
        schedules.splice(scheduleIndex, 1);
      }
    }

    buses.forEach((bus) => {
      if (String(bus.routeId) === normalizedRouteId) {
        bus.routeId = '';
        bus.routeName = 'Unassigned Route';
      }
    });

    return {
      success: true,
      message: `${removedRoute.name} route deleted successfully.`,
      routeId: removedRoute.id,
    };
  }

  const routeResult = await pool.query('delete from routes where id = $1 returning id, name', [
    Number(normalizedRouteId),
  ]);

  if (!routeResult.rows.length) {
    throw new Error('Route was not found.');
  }

  return {
    success: true,
    message: `${routeResult.rows[0].name} route deleted successfully.`,
    routeId: String(routeResult.rows[0].id),
  };
}

export async function createSchedule(pool, payload) {
  const routeId = asRequiredString(payload.routeId, 'Route ID');
  const departure = asRequiredString(payload.departure, 'Departure time');
  const arrival = asRequiredString(payload.arrival, 'Arrival time');
  const serviceDays = asRequiredString(payload.serviceDays, 'Service days');
  const status = pickAllowed(payload.status, scheduleStatuses, 'On Time');

  if (!pool) {
    const route = findMockRoute(routeId);

    if (!route) {
      throw new Error('Selected route was not found.');
    }

    const newSchedule = {
      id: nextId(schedules),
      routeId: String(route.id),
      route: route.name,
      departure,
      arrival,
      status,
      serviceDays,
    };

    schedules.push(newSchedule);
    return newSchedule;
  }

  const routeResult = await pool.query('select id, name from routes where id = $1', [Number(routeId)]);

  if (!routeResult.rows.length) {
    throw new Error('Selected route was not found.');
  }

  const result = await pool.query(
    `
      insert into schedules (route_id, departure_time, arrival_time, service_days, status)
      values ($1, $2, $3, $4, $5)
      returning *
    `,
    [Number(routeId), departure, arrival, serviceDays, status]
  );
  const schedule = result.rows[0];

  return {
    id: String(schedule.id),
    routeId: String(schedule.route_id),
    route: routeResult.rows[0].name,
    departure: schedule.departure_time,
    arrival: schedule.arrival_time,
    serviceDays: schedule.service_days,
    status: schedule.status,
  };
}

export async function updateSchedule(pool, scheduleId, payload) {
  const normalizedScheduleId = String(scheduleId);
  const routeId = asRequiredString(payload.routeId, 'Route ID');
  const departure = asRequiredString(payload.departure, 'Departure time');
  const arrival = asRequiredString(payload.arrival, 'Arrival time');
  const serviceDays = asRequiredString(payload.serviceDays, 'Service days');
  const status = pickAllowed(payload.status, scheduleStatuses, 'On Time');

  if (!pool) {
    const schedule = schedules.find((item) => String(item.id) === normalizedScheduleId);
    const route = findMockRoute(routeId);

    if (!schedule) {
      throw new Error('Schedule was not found.');
    }

    if (!route) {
      throw new Error('Selected route was not found.');
    }

    schedule.routeId = String(route.id);
    schedule.route = route.name;
    schedule.departure = departure;
    schedule.arrival = arrival;
    schedule.serviceDays = serviceDays;
    schedule.status = status;

    return schedule;
  }

  const routeResult = await pool.query('select id, name from routes where id = $1', [Number(routeId)]);

  if (!routeResult.rows.length) {
    throw new Error('Selected route was not found.');
  }

  const result = await pool.query(
    `
      update schedules
      set route_id = $1,
          departure_time = $2,
          arrival_time = $3,
          service_days = $4,
          status = $5
      where id = $6
      returning *
    `,
    [Number(routeId), departure, arrival, serviceDays, status, Number(normalizedScheduleId)]
  );

  if (!result.rows.length) {
    throw new Error('Schedule was not found.');
  }

  return mapScheduleRecord(result.rows[0], routeResult.rows[0].name);
}

export async function deleteSchedule(pool, scheduleId) {
  const normalizedScheduleId = String(scheduleId);

  if (!pool) {
    const index = schedules.findIndex((schedule) => String(schedule.id) === normalizedScheduleId);

    if (index === -1) {
      throw new Error('Schedule was not found.');
    }

    const [removedSchedule] = schedules.splice(index, 1);

    return {
      success: true,
      message: `${removedSchedule.route} schedule deleted successfully.`,
      scheduleId: removedSchedule.id,
    };
  }

  const result = await pool.query(
    `
      delete from schedules
      where id = $1
      returning id, route_id
    `,
    [Number(normalizedScheduleId)]
  );

  if (!result.rows.length) {
    throw new Error('Schedule was not found.');
  }

  return {
    success: true,
    message: 'Schedule deleted successfully.',
    scheduleId: String(result.rows[0].id),
  };
}

export async function createBus(pool, payload) {
  const code = asRequiredString(payload.code, 'Bus code');
  const routeId = asRequiredString(payload.routeId, 'Route ID');
  const capacity = asPositiveNumber(payload.capacity, 'Capacity');
  const occupiedSeats = asNonNegativeNumber(payload.occupiedSeats, 'Occupied seats');
  const driverName = asRequiredString(payload.driverName, 'Driver name');
  const status = pickAllowed(payload.status, busStatuses, 'In Service');

  if (occupiedSeats > capacity) {
    throw new Error('Occupied seats cannot be greater than capacity.');
  }

  if (!pool) {
    const route = findMockRoute(routeId);

    if (!route) {
      throw new Error('Selected route was not found.');
    }

    const newBus = {
      id: `bus-${nextId(buses)}`,
      code,
      routeId: String(route.id),
      routeName: route.name,
      driverName,
      capacity,
      occupiedSeats,
      index: Math.min(buses.length + 1, routeCoordinates.length - 1),
      status,
    };

    buses.push(newBus);
    route.busesAssigned = (route.busesAssigned ?? 0) + 1;
    return newBus;
  }

  const routeResult = await pool.query('select id, name from routes where id = $1', [Number(routeId)]);

  if (!routeResult.rows.length) {
    throw new Error('Selected route was not found.');
  }

  const result = await pool.query(
    `
      insert into buses (code, route_id, capacity, occupied_seats, driver_name, status)
      values ($1, $2, $3, $4, $5, $6)
      returning *
    `,
    [code, Number(routeId), capacity, occupiedSeats, driverName, status]
  );

  await pool.query('update routes set buses_assigned = buses_assigned + 1 where id = $1', [Number(routeId)]);

  return mapBusRecord({
    ...result.rows[0],
    route_name: routeResult.rows[0].name,
  });
}

export async function updateBus(pool, busId, payload) {
  const normalizedBusId = Number(String(busId).replace('bus-', ''));
  const code = asRequiredString(payload.code, 'Bus code');
  const routeId = asRequiredString(payload.routeId, 'Route ID');
  const capacity = asPositiveNumber(payload.capacity, 'Capacity');
  const occupiedSeats = asNonNegativeNumber(payload.occupiedSeats, 'Occupied seats');
  const driverName = asRequiredString(payload.driverName, 'Driver name');
  const status = pickAllowed(payload.status, busStatuses, 'In Service');

  if (!Number.isFinite(normalizedBusId)) {
    throw new Error('Valid bus ID is required.');
  }

  if (occupiedSeats > capacity) {
    throw new Error('Occupied seats cannot be greater than capacity.');
  }

  if (!pool) {
    const bus = buses.find((item) => item.id === `bus-${normalizedBusId}`);
    const route = findMockRoute(routeId);

    if (!bus) {
      throw new Error('Bus was not found.');
    }

    if (!route) {
      throw new Error('Selected route was not found.');
    }

    if (String(bus.routeId) !== String(route.id)) {
      const oldRoute = findMockRoute(bus.routeId);

      if (oldRoute) {
        oldRoute.busesAssigned = Math.max(0, (oldRoute.busesAssigned ?? 0) - 1);
      }

      route.busesAssigned = (route.busesAssigned ?? 0) + 1;
    }

    bus.code = code;
    bus.routeId = String(route.id);
    bus.routeName = route.name;
    bus.driverName = driverName;
    bus.capacity = capacity;
    bus.occupiedSeats = occupiedSeats;
    bus.status = status;

    return bus;
  }

  const [busResult, routeResult] = await Promise.all([
    pool.query('select id, route_id from buses where id = $1', [normalizedBusId]),
    pool.query('select id, name from routes where id = $1', [Number(routeId)]),
  ]);

  if (!busResult.rows.length) {
    throw new Error('Bus was not found.');
  }

  if (!routeResult.rows.length) {
    throw new Error('Selected route was not found.');
  }

  const oldRouteId = busResult.rows[0].route_id;
  const result = await pool.query(
    `
      update buses
      set code = $1,
          route_id = $2,
          capacity = $3,
          occupied_seats = $4,
          driver_name = $5,
          status = $6
      where id = $7
      returning *
    `,
    [code, Number(routeId), capacity, occupiedSeats, driverName, status, normalizedBusId]
  );

  if (oldRouteId && Number(oldRouteId) !== Number(routeId)) {
    await Promise.all([
      pool.query('update routes set buses_assigned = greatest(buses_assigned - 1, 0) where id = $1', [oldRouteId]),
      pool.query('update routes set buses_assigned = buses_assigned + 1 where id = $1', [Number(routeId)]),
    ]);
  }

  return mapBusRecord({
    ...result.rows[0],
    route_name: routeResult.rows[0].name,
  });
}

export async function deleteBus(pool, busId) {
  const normalizedBusId = Number(String(busId).replace('bus-', ''));

  if (!Number.isFinite(normalizedBusId)) {
    throw new Error('Valid bus ID is required.');
  }

  if (!pool) {
    const index = buses.findIndex((bus) => bus.id === `bus-${normalizedBusId}`);

    if (index === -1) {
      throw new Error('Bus was not found.');
    }

    const [removedBus] = buses.splice(index, 1);
    const route = findMockRoute(removedBus.routeId);

    if (route) {
      route.busesAssigned = Math.max(0, (route.busesAssigned ?? 0) - 1);
    }

    return {
      success: true,
      message: `${removedBus.code} deleted successfully.`,
      busId: removedBus.id,
    };
  }

  const busResult = await pool.query('select id, code, route_id from buses where id = $1', [normalizedBusId]);

  if (!busResult.rows.length) {
    throw new Error('Bus was not found.');
  }

  const bus = busResult.rows[0];

  await pool.query('delete from buses where id = $1', [normalizedBusId]);

  if (bus.route_id) {
    await pool.query('update routes set buses_assigned = greatest(buses_assigned - 1, 0) where id = $1', [
      bus.route_id,
    ]);
  }

  return {
    success: true,
    message: `${bus.code} deleted successfully.`,
    busId: `bus-${bus.id}`,
  };
}

export async function createNotification(pool, payload) {
  const title = asRequiredString(payload.title, 'Notification title');
  const message = asRequiredString(payload.message, 'Notification message');
  const level = pickAllowed(payload.level, notificationLevels, 'info');
  const stopId = payload.stopId ? String(payload.stopId) : undefined;
  const createdAt = String(payload.createdAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  if (!pool) {
    const newNotification = {
      id: `note-${nextId(notifications)}`,
      title,
      message,
      level,
      targetStopId: stopId,
      createdAt,
    };

    notifications.unshift(newNotification);
    return newNotification;
  }

  const result = await pool.query(
    `
      insert into notifications (title, message, level, stop_id, created_at)
      values ($1, $2, $3, $4, $5)
      returning *
    `,
    [title, message, level, stopId ? Number(stopId.replace('stop-', '')) : null, createdAt]
  );
  const notification = result.rows[0];

  return {
    id: `note-${notification.id}`,
    title: notification.title,
    message: notification.message,
    level: notification.level,
    targetStopId: notification.stop_id ? `stop-${notification.stop_id}` : undefined,
    createdAt: notification.created_at,
  };
}

export async function loginUser(pool, email) {
  if (!pool) {
    const matchedUser = demoUsers.find((user) => user.email.toLowerCase() === String(email).toLowerCase());

    if (!matchedUser) {
      return null;
    }

    return {
      user: matchedUser,
      token: `demo-token-${matchedUser.role}`,
    };
  }

  const result = await pool.query(
    `
      select id, full_name, email, role
      from users
      where lower(email) = lower($1)
      limit 1
    `,
    [email]
  );

  if (!result.rows.length) {
    return null;
  }

  const user = result.rows[0];

  return {
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
    },
    token: `db-token-${user.role}-${user.id}`,
  };
}

export async function saveDriverLocation(pool, payload) {
  const normalizedBusId = Number(String(payload.busId).replace('bus-', ''));

  if (!pool) {
    const bus = buses.find((item) => item.id === `bus-${normalizedBusId}`);
    const coordinateIndex = routeCoordinates.reduce(
      (closest, point, index) => {
        const distance =
          Math.pow(point.latitude - payload.latitude, 2) + Math.pow(point.longitude - payload.longitude, 2);
        return distance < closest.distance ? { distance, index } : closest;
      },
      { distance: Number.POSITIVE_INFINITY, index: 0 }
    ).index;

    if (bus) {
      bus.index = coordinateIndex;
    }

    return {
      success: true,
      message: 'Location received in mock mode.',
      busId: `bus-${normalizedBusId}`,
      latitude: payload.latitude,
      longitude: payload.longitude,
    };
  }

  await pool.query(
    `
      insert into bus_locations (bus_id, latitude, longitude)
      values ($1, $2, $3)
    `,
    [normalizedBusId, payload.latitude, payload.longitude]
  );

  return {
    success: true,
    message: 'Driver location updated.',
    busId: `bus-${normalizedBusId}`,
    latitude: payload.latitude,
    longitude: payload.longitude,
  };
}
