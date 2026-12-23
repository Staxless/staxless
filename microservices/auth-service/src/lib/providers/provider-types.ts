import * as arctic from "arctic";

export interface ProviderConfig {
  clientId: string;
  clientSecret?: string | null;
  userInfoUrl: string;
  scopes?: string[];
  usePKCE?: boolean;
  customParams?: Record<string, any>;
}

export type ArcticProvider = 
 | arctic.GitHub
  | arctic.Google
  | arctic.MicrosoftEntraId
  | arctic.Discord
  | arctic.Twitter
  | arctic.Spotify;

export type NormalizedUserInfo = {
  id: string;
  name: string | null;
  email: string | null;
  picture: string | null;
  fname: string | null;
  lname: string | null;
};

export abstract class Provider {
  readonly instance: ArcticProvider;
  readonly userInfoUrl: string;
  readonly name: string;
  readonly scopes: string[];
  readonly usePKCE: boolean;

  constructor(protected config: ProviderConfig, name: string) {
    const { userInfoUrl, scopes = [], usePKCE = false } = config;

    this.instance = this.createProviderInstance();
    this.userInfoUrl = userInfoUrl;
    this.name = name.toLowerCase();
    this.scopes = scopes;
    this.usePKCE = usePKCE;
  }

  protected createProviderInstance(): ArcticProvider {
    const { clientId, clientSecret } = this.config;
    // @ts-ignore
    return new arctic.OAuth2Client(clientId, clientSecret, process.env.REDIRECT_URI);
  }

  abstract normalizeUserInfo(userInfo: any): NormalizedUserInfo;
}
