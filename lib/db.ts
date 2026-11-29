import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL || '';

declare global {
  var _franchisePool: Pool | undefined;
}

const pool =
  global._franchisePool ||
  new Pool({
    connectionString,
    ssl: connectionString ? { rejectUnauthorized: false } : undefined,
    max: 15,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== 'production') {
  global._franchisePool = pool;
}

export default pool;

