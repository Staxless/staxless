import dotenv from 'dotenv';
import express from 'express';
import healthCheckRoutes from './routes/health-router';
import stripeRoutes from './routes/stripe-routes';
import webhookRoutes from './routes/stripe-webhook-routes';

dotenv.config({ path: './secrets/.env' });

const app = express();
const PORT = process.env.PORT || 8083;

app.use((_req, _res, next) => {
  next();
});

// Must precede express.json(): Stripe signature verification needs the raw body.
app.use('/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());

app.use('/', healthCheckRoutes);

app.use('/', stripeRoutes);

app.use('/', webhookRoutes);

app.listen(PORT, () => {
  console.log(`Stripe service listening on port ${PORT}`);
});
