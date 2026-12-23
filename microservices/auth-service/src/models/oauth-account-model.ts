import {
  type Collection,
  type InsertOneResult,
  ObjectId,
  type UpdateResult,
} from 'mongodb';
import { database } from '../config/db-config.js';

interface OauthAccountSchema {
  _id?: ObjectId;
  provider_id: string;
  provider_user_id: string;
  user_id: string;
}

const oauthAccountSchema = {
  bsonType: 'object',
  required: ['provider_id', 'provider_user_id', 'user_id'],
  properties: {
    provider_id: {
      bsonType: 'string',
      description: 'Must be a string and is required.',
    },
    provider_user_id: {
      bsonType: 'string',
      description: 'Must be a string and is required.',
    },
    user_id: {
      bsonType: 'string',
      description: 'Must be a string and is required.',
    },
  },
};

let collection: Collection<OauthAccountSchema> | null = null;

export const initializeCollection = async (): Promise<
  Collection<OauthAccountSchema>
> => {
  if (collection) {
    return collection;
  }
  try {
    const db = await database.getClient();
    const collections = await db
      .listCollections({ name: 'oauthAccount' })
      .toArray();
    if (collections.length === 0) {
      await db.createCollection('oauthAccount', {
        validator: { $jsonSchema: oauthAccountSchema },
      });
    }
    collection = db.collection('oauthAccount');
    return (
      collection || Promise.reject('Failed to get oauthAccount collection')
    );
  } catch (error) {
    throw new Error(
      `Failed to initialize oauthAccount collection: ${(error as Error).message}`
    );
  }
};

export const OauthAccount = {
  async create(oauthAccountData: OauthAccountSchema): Promise<InsertOneResult> {
    const coll = await initializeCollection();
    return await coll.insertOne(oauthAccountData);
  },

  async findById(oauthAccountId: string): Promise<OauthAccountSchema | null> {
    const coll = await initializeCollection();
    const result = await coll.findOne({
      _id: new ObjectId(oauthAccountId),
    });
    return result as OauthAccountSchema | null;
  },

  async findByProvider(
    provider_id: string,
    provider_user_id: string
  ): Promise<OauthAccountSchema | null> {
    const coll = await initializeCollection();
    const result = await coll.findOne({
      provider_id,
      provider_user_id,
    });
    return result as OauthAccountSchema | null;
  },

  async updateProviderUserId(
    provider_id: string,
    provider_user_id: string,
    newProviderUserId: string
  ): Promise<UpdateResult> {
    const coll = await initializeCollection();
    return await coll.updateOne(
      { provider_id, provider_user_id },
      { $set: { provider_user_id: newProviderUserId } }
    );
  },
};

export default OauthAccount;
