require('dotenv').config();
const express = require('express');
const { pool, initDb, checkPostgresHealth } = require('./db');
const { client: redisClient, checkRedisHealth } = require('./redis');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Auto-initialize DB table on server boot
initDb();

// 1. GET / - Welcome endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Docker Compose Learning API',
  });
});

// 2. GET /health - Service health status
app.get('/health', async (req, res) => {
  const postgresStatus = await checkPostgresHealth();
  const redisStatus = await checkRedisHealth();

  res.json({
    api: 'ok',
    postgres: postgresStatus,
    redis: redisStatus,
  });
});

// 3. GET /users - Get all users from PostgreSQL
app.get('/users', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY id ASC;'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to fetch users from database',
      details: err.message,
    });
  }
});

// 4. POST /users - Save a user to PostgreSQL
app.post('/users', async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      error: 'Both "name" and "email" fields are required',
    });
  }

  try {
    const queryText = `
      INSERT INTO users (name, email)
      VALUES ($1, $2)
      RETURNING id, name, email, created_at;
    `;
    const result = await pool.query(queryText, [name, email]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to save user into database',
      details: err.message,
    });
  }
});

// 5. GET /cache/:key - Get value stored in Redis
app.get('/cache/:key', async (req, res) => {
  const { key } = req.params;

  try {
    const value = await redisClient.get(key);
    if (value === null) {
      return res.status(404).json({
        key,
        value: null,
        message: 'Key not found in Redis',
      });
    }
    res.json({
      key,
      value,
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to read key from Redis',
      details: err.message,
    });
  }
});

// 6. POST /cache/:key - Store value in Redis
app.post('/cache/:key', async (req, res) => {
  const { key } = req.params;
  const { value } = req.body;

  if (value === undefined) {
    return res.status(400).json({
      error: 'Request body must contain a "value" field',
    });
  }

  try {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    await redisClient.set(key, stringValue);
    res.status(201).json({
      key,
      value: stringValue,
      message: 'Stored in Redis',
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to store value in Redis',
      details: err.message,
    });
  }
});

// Start Express HTTP Server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
