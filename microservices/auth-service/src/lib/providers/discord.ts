import * as arctic from "arctic";
import { Provider, type ProviderConfig, type NormalizedUserInfo, type OAuthClient } from "./provider-types.js";
import { loadSecret } from "../../lib/secrets-manager.js";

const config: ProviderConfig = {
  clientId: loadSecret('DISCORD_CLIENT_ID') ?? process.env.DISCORD_CLIENT_ID ?? "",
  clientSecret: loadSecret('DISCORD_CLIENT_SECRET') ?? process.env.DISCORD_CLIENT_SECRET ?? "",
  userInfoUrl: "https://discord.com/api/users/@me",
  scopes: ["identify", "email"],
};

export class DiscordProvider extends Provider {
  constructor() {
    super(config, "discord");
  }

  protected createOAuthClient(): OAuthClient {
    const { clientId, clientSecret } = this.config;
    if (!clientId || !clientSecret) {
      throw new Error("Discord requires DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET");
    }
    const redirectUri = `${process.env.API_GATEWAY_URL}/oauth/discord/callback`;

    return {
      usePKCE: false,
      client: new arctic.Discord(clientId, clientSecret, redirectUri),
    };
  }

  public normalizeUserInfo(userInfo: any): NormalizedUserInfo {
    const id = userInfo.id;
    const name = userInfo.username || null;
    const email = userInfo.email || null;
    const picture = userInfo.avatar
      ? `https://cdn.discordapp.com/avatars/${userInfo.id}/${userInfo.avatar}.png`
      : null;
    const fname = name?.split(" ")[0] || null;
    const lname = name?.split(" ")[1] || null;

    if (!id) throw new Error("Missing user ID from Discord user info");

    return { id, name, email, picture, fname, lname };
  }
}
