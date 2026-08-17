const { createClient } = require('redis');

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = process.env.REDIS_PORT || '6379';

const client = createClient({
  url: `redis://${redisHost}:${redisPort}`,
  socket: {
    reconnectStrategy: (retries) => {
      // Reconnect attempt strategy
      if (retries > 5) {
        return new Error('Max Redis reconnection retries reached');
      }
      return 1000; // Retry every 1 second
    },
  },
});

let isConnected = false;

client.on('connect', () => {
  isConnected = true;
  console.log('[Redis] Connected successfully.');
});

client.on('error', (err) => {
  isConnected = false;
  console.error('[Redis] Connection error:', err.message);
});

// Attempt connection
(async () => {
  try {
    await client.connect();
  } catch (err) {
    console.error('[Redis] Initial connection failed:', err.message);
  }
})();

/**
 * Health check helper for Redis
 */
async function checkRedisHealth() {
  if (!isConnected || !client.isOpen) {
    return 'error';
  }
  try {
    const reply = await client.ping();
    return reply === 'PONG' ? 'ok' : 'error';
  } catch (err) {
    return 'error';
  }
}

module.exports = {
  client,
  checkRedisHealth,
};
