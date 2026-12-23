import type { Producer } from 'kafkajs';
import { createProducer } from './kafka-client.js';

let producer: Producer | null = null;
let connecting: Promise<Producer> | null = null;

export function getProducer(): Promise<Producer> {
  connecting ??= (async () => {
    const instance = createProducer();
    await instance.connect();
    producer = instance;
    return instance;
  })().catch((error) => {
    connecting = null;
    throw error;
  });
  return connecting;
}

export async function disconnectProducer(): Promise<void> {
  const instance = producer;
  producer = null;
  connecting = null;
  await instance?.disconnect();
}
