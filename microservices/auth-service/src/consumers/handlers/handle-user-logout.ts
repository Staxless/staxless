import type { KafkaMessage } from 'kafkajs';
import { auth } from '../../config/lucia-config.js';

export default async function handleUserLogout(message: KafkaMessage) {
  if (!message.value) {
    throw new Error('Kafka message value is undefined');
  }
  const { sessionId } = JSON.parse(message.value.toString());
  if (sessionId) {
    await auth.invalidateSession(sessionId);
  }
}
