import type { KafkaMessage } from 'kafkajs';
import handleSubscriptionUpdate from './handle-subscription-update.js';

export const paymentEventRegistry = new Map<
  string,
  (message: KafkaMessage) => Promise<void>
>([
  ['user.subscription.updated', handleSubscriptionUpdate],
  ['user.payment.completed', handleSubscriptionUpdate],
  ['user.payment.failed', handleSubscriptionUpdate],
  ['user.subscription.canceled', handleSubscriptionUpdate],
  ['user.subscription.cancel_scheduled', handleSubscriptionUpdate],
  ['user.stripe_customer.linked', handleSubscriptionUpdate],
]);
