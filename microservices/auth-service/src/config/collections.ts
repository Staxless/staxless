import type { Collection } from 'mongodb';
import { database } from './db-config.js';

export interface UserDoc {
  _id: string;
  email: string | null;
  firstname: string;
  lastname: string;
  avatar: string;
  created_at: Date;
  subscription: { type: string; startDate: Date };
  roles: string[];
  stripe_customer_id?: string;
}

export interface MagicLinkDoc {
  token: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
}

export const getUsers = async (): Promise<Collection<UserDoc>> =>
  (await database.getClient()).collection<UserDoc>('users');

export const getMagicLinks = async (): Promise<Collection<MagicLinkDoc>> =>
  (await database.getClient()).collection<MagicLinkDoc>('magicLinks');
