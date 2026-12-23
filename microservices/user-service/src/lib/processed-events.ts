import type { KafkaMessage } from 'kafkajs';
import type { Collection, Db } from 'mongodb';
import { database } from '../config/db-config.js';

const RETENTION_SECONDS = 30 * 24 * 60 * 60;

type ProcessedEvent = { _id: string; processedAt: Date };

let collection: Promise<Collection<ProcessedEvent>> | null = null;

function getCollection(): Promise<Collection<ProcessedEvent>> {
  collection ??= (async () => {
    const db: Db = await database.getClient();
    const processed = db.collection<ProcessedEvent>('processedEvents');
    await processed.createIndex(
      { processedAt: 1 },
      { expireAfterSeconds: RETENTION_SECONDS }
    );
    return processed;
  })().catch((error) => {
    collection = null;
    throw error;
  });
  return collection;
}

export function withDeduplication(
  handler: (message: KafkaMessage) => Promise<void>
): (message: KafkaMessage) => Promise<void> {
  return async (message) => {
    const eventId = message.headers?.['stripe-event-id']?.toString();
    if (!eventId) {
      await handler(message);
      return;
    }

    const id = `${eventId}:${message.key?.toString()}`;
    const processed = await getCollection();
    if (await processed.findOne({ _id: id })) {
      console.log(`Skipping already processed event ${id}`);
      return;
    }

    await handler(message);
    await processed.updateOne(
      { _id: id },
      { $setOnInsert: { processedAt: new Date() } },
      { upsert: true }
    );
  };
}
