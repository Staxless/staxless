import type { EachMessagePayload, KafkaMessage, Producer } from 'kafkajs';

const MAX_ATTEMPTS = 5;
const BASE_DELAY_MS = 200;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function processWithDeadLetter(
  { topic, partition, message }: EachMessagePayload,
  handler: (message: KafkaMessage) => Promise<void>,
  getProducer: () => Promise<Producer>
): Promise<void> {
  const key = message.key?.toString();
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await handler(message);
      return;
    } catch (error) {
      lastError = error;
      console.error(
        `[${topic}] ${key} at offset ${message.offset} failed (attempt ${attempt}/${MAX_ATTEMPTS}):`,
        error
      );
      if (attempt < MAX_ATTEMPTS) {
        await sleep(BASE_DELAY_MS * 2 ** (attempt - 1));
      }
    }
  }

  const deadLetterTopic = `${topic}.dlq`;
  const producer = await getProducer();
  await producer.send({
    topic: deadLetterTopic,
    messages: [
      {
        key: message.key,
        value: message.value,
        headers: {
          ...message.headers,
          'dlq-source-topic': topic,
          'dlq-source-partition': String(partition),
          'dlq-source-offset': message.offset,
          'dlq-error':
            lastError instanceof Error ? lastError.message : String(lastError),
        },
      },
    ],
  });
  console.error(
    `[${topic}] ${key} at offset ${message.offset} moved to ${deadLetterTopic}`
  );
}
