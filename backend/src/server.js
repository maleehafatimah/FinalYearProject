import cors from 'cors';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import { config } from './config.js';
import { createPool } from './db.js';
import {
  createBus,
  createNotification,
  createRoute,
  createSchedule,
  deleteRoute,
  deleteSchedule,
  deleteBus,
  getLiveTracking,
  loginUser,
  getNotifications,
  getOverview,
  getRoutes,
  getSchedules,
  saveDriverLocation,
  getStops,
  updateBus,
  updateRoute,
  updateSchedule,
} from './repository.js';

const app = express();
const pool = createPool();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

function sendCreated(res, data) {
  return res.status(201).json({
    success: true,
    data,
  });
}

function sendBadRequest(res, error) {
  return res.status(400).json({
    success: false,
    message: error instanceof Error ? error.message : 'Invalid request.',
  });
}

app.get('/admin', (_req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});

app.get('/health', async (_req, res) => {
  let database = 'mock';

  if (pool) {
    try {
      await pool.query('select 1');
      database = 'connected';
    } catch {
      database = 'unavailable';
    }
  }

  res.json({
    status: 'ok',
    database,
    message: 'Smart Transport backend is running.',
  });
});

app.get('/api/overview', async (_req, res) => {
  res.json(await getOverview(pool));
});

app.get('/api/routes', async (_req, res) => {
  res.json(await getRoutes(pool));
});

app.get('/api/schedules', async (_req, res) => {
  res.json(await getSchedules(pool));
});

app.get('/api/stops', async (_req, res) => {
  res.json(await getStops(pool));
});

app.get('/api/notifications', async (req, res) => {
  res.json(await getNotifications(pool, req.query.stopId));
});

app.get('/api/live-tracking', async (_req, res) => {
  res.json(await getLiveTracking(pool));
});

app.get('/api/admin/state', async (_req, res) => {
  const [overview, routeList, scheduleList, stopList, noteList, liveTracking] = await Promise.all([
    getOverview(pool),
    getRoutes(pool),
    getSchedules(pool),
    getStops(pool),
    getNotifications(pool),
    getLiveTracking(pool),
  ]);

  res.json({
    overview,
    routes: routeList,
    schedules: scheduleList,
    stops: stopList,
    notifications: noteList,
    buses: liveTracking.buses,
  });
});

app.post('/api/routes', async (req, res) => {
  try {
    return sendCreated(res, await createRoute(pool, req.body ?? {}));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.put('/api/routes/:routeId', async (req, res) => {
  try {
    return res.json({
      success: true,
      data: await updateRoute(pool, req.params.routeId, req.body ?? {}),
    });
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.delete('/api/routes/:routeId', async (req, res) => {
  try {
    return res.json(await deleteRoute(pool, req.params.routeId));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.post('/api/schedules', async (req, res) => {
  try {
    return sendCreated(res, await createSchedule(pool, req.body ?? {}));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.put('/api/schedules/:scheduleId', async (req, res) => {
  try {
    return res.json({
      success: true,
      data: await updateSchedule(pool, req.params.scheduleId, req.body ?? {}),
    });
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.delete('/api/schedules/:scheduleId', async (req, res) => {
  try {
    return res.json(await deleteSchedule(pool, req.params.scheduleId));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.post('/api/buses', async (req, res) => {
  try {
    return sendCreated(res, await createBus(pool, req.body ?? {}));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.put('/api/buses/:busId', async (req, res) => {
  try {
    return res.json({
      success: true,
      data: await updateBus(pool, req.params.busId, req.body ?? {}),
    });
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.delete('/api/buses/:busId', async (req, res) => {
  try {
    return res.json(await deleteBus(pool, req.params.busId));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.post('/api/notifications', async (req, res) => {
  try {
    return sendCreated(res, await createNotification(pool, req.body ?? {}));
  } catch (error) {
    return sendBadRequest(res, error);
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email } = req.body ?? {};

  if (!email) {
    return res.status(400).json({
      status: 'error',
      message: 'Email is required.',
    });
  }

  const authResult = await loginUser(pool, email);

  if (!authResult) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid user credentials.',
    });
  }

  return res.json(authResult);
});

app.post('/api/driver/location', async (req, res) => {
  const { busId, latitude, longitude } = req.body ?? {};

  if (!busId || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({
      status: 'error',
      message: 'busId, latitude, and longitude are required.',
    });
  }

  return res.json(
    await saveDriverLocation(pool, {
      busId,
      latitude,
      longitude,
    })
  );
});

app.use((error, _req, res, _next) => {
  res.status(500).json({
    status: 'error',
    message: error instanceof Error ? error.message : 'Unexpected server error.',
  });
});

app.listen(config.port, config.host, () => {
  console.log(`Smart Transport backend listening on http://${config.host}:${config.port}`);
});
