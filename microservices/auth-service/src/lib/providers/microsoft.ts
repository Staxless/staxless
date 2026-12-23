import * as arctic from "arctic";
import { Provider, type ProviderConfig, type NormalizedUserInfo, type OAuthClient } from "./provider-types.js";
import { loadSecret } from "../../lib/secrets-manager.js";

const config: ProviderConfig = {
  clientId: loadSecret('MICROSOFT_CLIENT_ID') ?? process.env.MICROSOFT_CLIENT_ID ?? "",
  clientSecret: loadSecret('MICROSOFT_CLIENT_SECRET') ?? process.env.MICROSOFT_CLIENT_SECRET ?? "",
  userInfoUrl: "https://graph.microsoft.com/v1.0/me",
  scopes: ["User"],
};

export class MicrosoftProvider extends Provider {
  constructor() {
    super(config, "microsoft");
  }

  protected createOAuthClient(): OAuthClient {
    const { clientId, clientSecret } = this.config;
    if (!clientId || !clientSecret) {
      throw new Error("Microsoft requires MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET");
    }
    const redirectUri = `${process.env.API_GATEWAY_URL}/oauth/microsoft/callback`;

    return {
      usePKCE: true,
      client: new arctic.MicrosoftEntraId("common", clientId, clientSecret, redirectUri),
    };
  }

  public normalizeUserInfo(userInfo: any): NormalizedUserInfo {
    const id = userInfo.id;
    const name = userInfo.displayName || null;
    const email = userInfo.userPrincipalName || null;
    const picture = null;
    const fname = userInfo.givenName || name?.split(" ")[0] || null;
    const lname = userInfo.surname || name?.split(" ")[1] || null;

    if (!id) throw new Error("Missing user ID from Microsoft user info");

    return { id, name, email, picture, fname, lname };
  }
}
