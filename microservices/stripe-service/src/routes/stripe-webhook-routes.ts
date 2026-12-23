import express, { type Request, type Response } from 'express';
import Stripe from 'stripe';
import { getProducer } from '../config/kafka-producer.js';
import { loadSecret } from '../lib/secrets-manager.js';
import { handleEvent, PermanentEventError } from '../lib/stripe-webhook-handlers.js';

const router = express.Router();

if (!(loadSecret('STRIPE_PRIVATE_KEY') || process.env.STRIPE_PRIVATE_KEY)) {
  throw new Error('Missing STRIPE_PRIVATE_KEY');
}

if (
  !(loadSecret('STRIPE_WEBHOOK_SECRET') || process.env.STRIPE_WEBHOOK_SECRET)
) {
  throw new Error('Missing STRIPE_WEBHOOK_SECRET');
}

const stripe = new Stripe(
  (loadSecret('STRIPE_PRIVATE_KEY') as string) ??
    process.env.STRIPE_PRIVATE_KEY,
  {
    apiVersion: '2024-04-10',
  }
);

const webhookSecret =
  (loadSecret('STRIPE_WEBHOOK_SECRET') as string) ??
  process.env.STRIPE_WEBHOOK_SECRET;

router.post('/webhook', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    console.error('❌ Missing Stripe signature header');
    return res.status(400).send('Missing Stripe signature header');
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    console.log('✅ Webhook verified:', event.type, '| ID:', event.id);
  } catch (err) {
    const error = err as Error;
    console.error('❌ Webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    const producer = await getProducer();
    await handleEvent(event, stripe, producer);
    console.log('✅ Event processed successfully:', event.type);
    return res.json({ received: true });
  } catch (error) {
    if (error instanceof PermanentEventError) {
      console.error(
        '❌ Event cannot be processed, not retrying:',
        event.type,
        event.id,
        error.message
      );
      return res.json({ received: true });
    }
    console.error(
      '❌ Event processing failed, Stripe will retry:',
      event.type,
      event.id,
      error
    );
    return res.status(500).send('Event processing failed');
  }
});

export default router;
