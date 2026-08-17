const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'docker_learning',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'your_password',
  connectionTimeoutMillis: 3000,
});

/**
 * Creates the "users" table if it does not exist
 */
async function initDb() {
  const queryText = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(queryText);
    console.log('[PostgreSQL] "users" table initialized or verified.');
  } catch (err) {
    console.error('[PostgreSQL] Failed to initialize table:', err.message);
  }
}

/**
 * Health check helper for PostgreSQL
 */
async function checkPostgresHealth() {
  try {
    await pool.query('SELECT 1');
    return 'ok';
  } catch (err) {
    return 'error';
  }
}

module.exports = {
  pool,
  initDb,
  checkPostgresHealth,
};
