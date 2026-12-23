import type { KafkaMessage } from 'kafkajs';

type EventHandler = (message: KafkaMessage) => Promise<void>;

const handleExampleEvent: EventHandler = async (message: KafkaMessage) => {
  const value = message.value?.toString();
  console.log('[Handler] Processing example event:', value);
};

export const templateEventRegistry = new Map<string, EventHandler>([
  ['example.event', handleExampleEvent],
]);
