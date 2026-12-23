import { createConsumer } from '../config/kafka-client.js';
import { getProducer } from '../config/kafka-producer.js';
import { processWithDeadLetter } from '../lib/dead-letter.js';
import { authEventRegistry } from './handlers/index.js';

const consumer = createConsumer('auth-service-group');

export const startAuthConsumer = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'auth-events', fromBeginning: true });

  await consumer.run({
    eachMessage: async (payload) => {
      const eventKey = payload.message.key?.toString();
      const handler = eventKey ? authEventRegistry.get(eventKey) : undefined;
      if (!handler) {
        console.warn(`[Auth Consumer] No handler for event ${eventKey}, skipping`);
        return;
      }
      await processWithDeadLetter(payload, handler, getProducer);
    },
  });
};

export const stopAuthConsumer = () => consumer.disconnect();
