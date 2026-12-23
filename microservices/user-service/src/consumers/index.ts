import { createConsumer } from '../config/kafka-client.js';
import { getProducer } from '../config/kafka-producer.js';
import { processWithDeadLetter } from '../lib/dead-letter.js';
import { withDeduplication } from '../lib/processed-events.js';
import { paymentEventRegistry } from './handlers/index.js';

let consumer: ReturnType<typeof createConsumer> | null = null;
let isConnected = false;

export const startUserConsumer = async () => {
  if (isConnected) {
    console.log('Kafka consumer already connected');
    return;
  }

  consumer = createConsumer('user-service-group');

  try {
    const connectPromise = consumer.connect();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Kafka connection timeout')), 10_000)
    );

    await Promise.race([connectPromise, timeoutPromise]);
    console.log('✅ Kafka consumer connected');

    await consumer.subscribe({ topic: 'payment-events', fromBeginning: true });
    console.log('✅ Subscribed to payment-events topic');

    await consumer.run({
      eachMessage: async (payload) => {
        const eventKey = payload.message.key?.toString();
        const handler = eventKey ? paymentEventRegistry.get(eventKey) : undefined;
        if (!handler) {
          console.log(`No handler for event: ${eventKey}`);
          return;
        }
        await processWithDeadLetter(
          payload,
          withDeduplication(handler),
          getProducer
        );
      },
    });

    isConnected = true;
    console.log('✅ Kafka consumer running');
  } catch (error) {
    isConnected = false;
    console.error('❌ Failed to start Kafka consumer:', error);

    if (consumer) {
      try {
        await consumer.disconnect();
      } catch (disconnectError) {}
    }

    throw error;
  }
};

export const stopUserConsumer = async () => {
  if (consumer && isConnected) {
    try {
      await consumer.disconnect();
      isConnected = false;
      console.log('Kafka consumer disconnected');
    } catch (error) {
      console.error('Error disconnecting Kafka consumer:', error);
    }
  }
};

export const getConsumerStatus = () => ({
  isConnected,
  hasConsumer: consumer !== null,
});

export default consumer;
