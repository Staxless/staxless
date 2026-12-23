import * as arctic from "arctic";

export interface ProviderConfig {
  clientId: string;
  clientSecret?: string | null;
  userInfoUrl: string;
  scopes?: string[];
  customParams?: Record<string, any>;
}

export type OAuthClient =
  | {
      usePKCE: true;
      client: arctic.Google | arctic.MicrosoftEntraId | arctic.Twitter;
    }
  | {
      usePKCE: false;
      client: arctic.GitHub | arctic.Discord | arctic.Spotify;
    };

export type NormalizedUserInfo = {
  id: string;
  name: string | null;
  email: string | null;
  picture: string | null;
  fname: string | null;
  lname: string | null;
};

export abstract class Provider {
  readonly oauth: OAuthClient;
  readonly userInfoUrl: string;
  readonly name: string;
  readonly scopes: string[];

  constructor(protected config: ProviderConfig, name: string) {
    const { userInfoUrl, scopes = [] } = config;

    this.oauth = this.createOAuthClient();
    this.userInfoUrl = userInfoUrl;
    this.name = name.toLowerCase();
    this.scopes = scopes;
  }

  protected abstract createOAuthClient(): OAuthClient;

  abstract normalizeUserInfo(userInfo: any): NormalizedUserInfo;
}
