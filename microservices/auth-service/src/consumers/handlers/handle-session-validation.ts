import type { KafkaMessage } from 'kafkajs';
import { getProducer } from '../../config/kafka-producer.js';
import { auth } from '../../config/lucia-config.js';

export default async function handleSessionValidation(message: KafkaMessage) {
  if (!message.value) {
    throw new Error('Kafka message value is undefined');
  }
  const { sessionId, correlationId } = JSON.parse(message.value.toString());

  let reply: Record<string, unknown>;
  try {
    const { user, session } = await auth.validateSession(sessionId);
    reply = { success: true, user, session };
  } catch (error) {
    console.error(
      `[Session Validation] Error validating session ${sessionId}:`,
      error
    );
    reply = {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const producer = await getProducer();
  await producer.send({
    topic: 'session-validation-replies',
    messages: [{ key: correlationId, value: JSON.stringify(reply) }],
  });
}
