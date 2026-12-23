import { getEnabledOAuthProviders } from './auth-providers.config.js';
import { GitHubProvider } from '../lib/providers/github.js';
import { GoogleProvider } from '../lib/providers/google.js';
import type { Provider } from '../lib/providers/provider-types.js';

const allProviders: { [key: string]: Provider } = {
  github: new GitHubProvider(),
  google: new GoogleProvider(),
};

export const providers: { [key: string]: Provider } = Object.fromEntries(
  getEnabledOAuthProviders()
    .filter((name) => allProviders[name])
    .map((name) => [name, allProviders[name]])
);

export function getConfiguredProviders() {
  return Object.keys(providers).map((name) => ({
    name,
    displayName: name.charAt(0).toUpperCase() + name.slice(1),
  }));
}
