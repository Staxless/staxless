import * as arctic from "arctic";
import { Provider, type ProviderConfig, type NormalizedUserInfo, type OAuthClient } from "./provider-types.js";
import { loadSecret } from "../../lib/secrets-manager.js";

const config: ProviderConfig = {
  clientId: loadSecret('GOOGLE_CLIENT_ID') ?? process.env.GOOGLE_CLIENT_ID ?? "",
  clientSecret: loadSecret('GOOGLE_CLIENT_SECRET') ?? process.env.GOOGLE_CLIENT_SECRET ?? "",
  userInfoUrl: "https://www.googleapis.com/oauth2/v3/userinfo",
  scopes: ["profile", "email", "openid"],
};

export class GoogleProvider extends Provider {
  constructor() {
    super(config, "google");
  }

  protected createOAuthClient(): OAuthClient {
    const { clientId, clientSecret } = this.config;
    if (!clientId || !clientSecret) {
      throw new Error("Google requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET");
    }
    const redirectUri = `${process.env.API_GATEWAY_URL}/oauth/google/callback`;

    return {
      usePKCE: true,
      client: new arctic.Google(clientId, clientSecret, redirectUri),
    };
  }

  public normalizeUserInfo(userInfo: any): NormalizedUserInfo {
    const id = userInfo.sub;
    const name = userInfo.name || null;
    const email = userInfo.email || null;
    const picture = userInfo.picture || null;
    const fname = userInfo.given_name || name?.split(" ")[0] || null;
    const lname = userInfo.family_name || name?.split(" ")[1] || null;

    if (!id) throw new Error("Missing user ID from Google user info");

    return { id, name, email, picture, fname, lname };
  }
}
