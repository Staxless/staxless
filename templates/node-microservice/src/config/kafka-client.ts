import { type Consumer, Kafka, type Producer } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'template-service',
  brokers: [process.env.KAFKA_BROKER || 'kafka-service:9092'],
});

export const createProducer = (): Producer => {
  return kafka.producer();
};

export const createConsumer = (groupId: string): Consumer => {
  return kafka.consumer({ groupId });
};
