import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { initializeDatabase } from './config/db-config.js';
import { startUserConsumer } from './consumers/index.js';
import healthCheckRoutes from './routes/health-router.js';
import userRoutes from './routes/user-routes.js';

dotenv.config({ path: './secrets/.env' });

const app = express();
const PORT = process.env.PORT || 8082;

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  })
);

app.use('/', healthCheckRoutes);
app.use('/', userRoutes);

async function initializeKafka() {
  const KAFKA_ENABLED = process.env.KAFKA_ENABLED !== 'false';
  const MAX_RETRIES = 5;
  const RETRY_DELAY = 5000;
  const INITIAL_DELAY = 2000;

  if (!KAFKA_ENABLED) {
    console.log('Kafka is disabled via KAFKA_ENABLED env var');
    return;
  }

  console.log(
    `Waiting ${INITIAL_DELAY / 1000}s before starting Kafka consumer...`
  );
  await new Promise((resolve) => setTimeout(resolve, INITIAL_DELAY));

  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      console.log(
        `Attempting to start Kafka consumer (attempt ${retries + 1}/${MAX_RETRIES})...`
      );
      await startUserConsumer();
      console.log('✅ Kafka consumer started successfully');
      return;
    } catch (error) {
      retries++;
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.warn(
        `⚠️  Kafka connection failed (attempt ${retries}/${MAX_RETRIES}): ${errorMsg}`
      );

      if (retries < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_DELAY / 1000} seconds...`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
      } else {
        console.error(
          '❌ Failed to connect to Kafka after maximum retries. Service will continue without Kafka consumer.'
        );
      }
    }
  }
}

async function startServer() {
  try {
    console.log('Connecting to database...');
    await initializeDatabase();
    console.log('✅ Database connected');

    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });

    initializeKafka().catch((error) => {
      console.error('Kafka initialization error:', error);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

startServer();
