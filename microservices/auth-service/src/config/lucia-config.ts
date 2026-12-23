import { MongodbAdapter } from '@lucia-auth/adapter-mongodb';
import { Lucia } from 'lucia';
import type { Collection, Db } from 'mongodb';
import { database } from './db-config.js';

interface CustomMongodbAdapter extends MongodbAdapter {
  OauthAccount: Collection;
  MagicLink: Collection;
}

export async function initializeLucia(): Promise<Lucia> {
  try {
    const db: Db = await database.getClient();
    const adapter = new MongodbAdapter(
      db.collection('session'),
      db.collection('users')
    ) as CustomMongodbAdapter;

    adapter.OauthAccount = db.collection('oauthAccount');
    adapter.MagicLink = db.collection('magicLinks');

    const lucia = new Lucia(adapter, {
      sessionCookie: {
        attributes: {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          domain: process.env.COOKIE_DOMAIN || undefined,
        },
      },
      getSessionAttributes: ({ country }: { country?: string }) => ({
        country,
      }),
      getUserAttributes: ({
        firstname,
        email,
        subscription,
        roles,
        avatar,
        stripe_customer_id,
      }) => ({
        name: firstname,
        email,
        subscription,
        roles,
        avatar,
        stripe_customer_id,
      }),
    });

    return lucia;
  } catch (error) {
    throw new Error(`Failed to initialize Lucia: ${(error as Error).message}`);
  }
}

export const auth: Lucia = await initializeLucia();

declare module 'lucia' {
  interface Register {
    Lucia: typeof auth;
    DatabaseUserAttributes: {
      firstname?: string;
      email?: string;
      subscription?: { type: string; startDate: Date };
      roles?: string[];
      avatar?: string;
      stripe_customer_id?: string;
    };
    DatabaseSessionAttributes: {
      country?: string;
    };
  }
}

export default auth;
