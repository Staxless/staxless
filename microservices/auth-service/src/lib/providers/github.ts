import * as arctic from "arctic";
import { Provider, type ProviderConfig, type NormalizedUserInfo, type OAuthClient } from "./provider-types.js";
import { loadSecret } from "../../lib/secrets-manager.js";

const config: ProviderConfig = {
  clientId: loadSecret('GH_OAUTH_CLIENT_ID') ?? process.env.GH_OAUTH_CLIENT_ID ?? "",
  clientSecret: loadSecret('GH_OAUTH_CLIENT_SECRET') ?? process.env.GH_OAUTH_CLIENT_SECRET ?? "",
  userInfoUrl: "https://api.github.com/user",
  scopes: ["user:email"],
};

export class GitHubProvider extends Provider {
  constructor() {
    super(config, "github");
  }

  protected createOAuthClient(): OAuthClient {
    const { clientId, clientSecret } = this.config;
    if (!clientId || !clientSecret) {
      throw new Error("GitHub requires GH_OAUTH_CLIENT_ID and GH_OAUTH_CLIENT_SECRET");
    }
    const redirectUri = `${process.env.API_GATEWAY_URL}/oauth/github/callback`;

    return {
      usePKCE: false,
      client: new arctic.GitHub(clientId, clientSecret, { redirectURI: redirectUri }),
    };
  }

  public normalizeUserInfo(userInfo: any): NormalizedUserInfo {
    const id = userInfo.id.toString();
    const name = userInfo.name || userInfo.login || null;
    const email = userInfo.email || null;
    const picture = userInfo.avatar_url || null;
    const fname = name?.split(" ")[0] || null;
    const lname = name?.split(" ")[1] || null;

    if (!id) throw new Error("Missing user ID from GitHub user info");

    return { id, name, email, picture, fname, lname };
  }
}
