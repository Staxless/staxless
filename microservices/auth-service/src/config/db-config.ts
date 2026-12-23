import type { Db } from 'mongodb';
import type { BaseDatabase } from '../lib/database.js';
import { loadSecret } from '../lib/secrets-manager.js';
import { createMongoDatabase } from './mongo-db-client.js';

export const database: BaseDatabase<Db> = createMongoDatabase({
  uri:
    loadSecret('DATABASE_URL') ||
    process.env.DATABASE_URL ||
    'mongodb://localhost:27017',
  dbName: loadSecret('DATABASE_NAME') || process.env.DATABASE_NAME || 'db',
});

export async function initializeDatabase(): Promise<void> {
  try {
    await database.connect();
  } catch (error) {
    throw new Error(
      `Failed to initialize database: ${(error as Error).message}`
    );
  }
}

export async function closeDatabase(): Promise<void> {
  try {
    await database.disconnect();
  } catch (error) {
    throw new Error(
      `Failed to close database connection: ${(error as Error).message}`
    );
  }
}
