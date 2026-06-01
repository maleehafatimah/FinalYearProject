import pg from 'pg';

import { config } from './config.js';

const { Pool } = pg;

export function createPool() {
  if (!config.databaseUrl) {
    return null;
  }

  return new Pool({
    connectionString: config.databaseUrl,
  });
}
