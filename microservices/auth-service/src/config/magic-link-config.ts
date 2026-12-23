import { randomBytes } from 'node:crypto';
import { getProducer } from './kafka-producer.js';
import { auth } from './lucia-config.js';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000/api';
const TOKEN_EXPIRY_MINUTES = 15;
const KAFKA_ENABLED = process.env.KAFKA_ENABLED !== 'false';

export class MagicLinkProvider {
  async generateMagicLink(userId: string, state: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000);

    // @ts-expect-error
    await auth.adapter.MagicLink.insertOne({
      token,
      user_id: userId,
      expires_at: expiresAt,
      created_at: new Date(),
    });

    const magicLink = `${BACKEND_URL}/auth/magic-link/callback?token=${token}&state=${state}`;
    return magicLink;
  }

  async sendMagicLink(email: string, magicLink: string): Promise<void> {
    if (!KAFKA_ENABLED) {
      console.log(`[DEV] Kafka disabled, magic link for ${email}: ${magicLink}`);
      return;
    }

    const token = new URL(magicLink).searchParams.get('token') || '';
    try {
      const producer = await getProducer();
      await producer.send({
        topic: 'email-events',
        messages: [
          {
            key: 'send.magic-link.email',
            value: JSON.stringify({
              email,
              variables: {
                token,
                link: magicLink,
                expiryMinutes: TOKEN_EXPIRY_MINUTES,
              },
            }),
          },
        ],
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to send magic link: ${message}`);
    }
  }

  async validateMagicLink(token: string): Promise<string> {
    // @ts-expect-error
    const magicLink = await auth.adapter.MagicLink.findOne({ token });
    if (!magicLink) {
      throw new Error('Invalid or expired magic link');
    }

    if (new Date() > new Date(magicLink.expires_at)) {
      // @ts-expect-error
      await auth.adapter.MagicLink.deleteOne({ token });
      throw new Error('Magic link expired');
    }

    const session = await auth.createSession(magicLink.user_id, {});
    // @ts-expect-error
    await auth.adapter.MagicLink.deleteOne({ token });

    return session.id;
  }
}

export const magicLinkProvider = new MagicLinkProvider();
