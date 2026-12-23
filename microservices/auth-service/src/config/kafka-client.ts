import { type Consumer, Kafka, type Producer } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'staxless-app',
  brokers: ['kafka-service:9092'],
});

export const createProducer = (): Producer => {
  return kafka.producer();
};

export const createConsumer = (groupId: string): Consumer => {
  return kafka.consumer({ groupId });
};
