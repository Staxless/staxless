import * as arctic from 'arctic';
import { Provider, type ProviderConfig, type NormalizedUserInfo, type OAuthClient } from './provider-types.js';

const config: ProviderConfig = {
  clientId: process.env.TEMPLATE_CLIENT_ID ?? '',
  clientSecret: process.env.TEMPLATE_CLIENT_SECRET ?? '',
  userInfoUrl: 'https://api.example.com/user',
  scopes: [],
};

export class TemplateProvider extends Provider {
  constructor() {
    super(config, 'template');
  }

  protected createOAuthClient(): OAuthClient {
    const { clientId, clientSecret } = this.config;
    if (!clientId || !clientSecret) {
      throw new Error('Template provider requires TEMPLATE_CLIENT_ID and TEMPLATE_CLIENT_SECRET');
    }
    const redirectUri = `${process.env.API_GATEWAY_URL}/oauth/template/callback`;

    return {
      usePKCE: false,
      client: new arctic.GitHub(clientId, clientSecret, { redirectURI: redirectUri }),
    };
  }

  public normalizeUserInfo(userInfo: any): NormalizedUserInfo {
    const id = userInfo.id || null;
    const name = userInfo.name || null;
    const email = userInfo.email || null;
    const picture = userInfo.picture || null;
    const fname = userInfo.given_name || name?.split(' ')[0] || null;
    const lname = userInfo.family_name || name?.split(' ')[1] || null;

    if (!id) throw new Error('Missing user ID from template provider user info');

    return { id, name, email, picture, fname, lname };
  }
}