export const authProvidersConfig = {
  magicLink: {
    enabled: true,
    displayName: 'Email Magic Link',
    description: 'Sign in with a magic link sent to your email',
  },

  oauth: {
    github: {
      enabled: true,
      displayName: 'GitHub',
      description: 'Sign in with your GitHub account',
    },
    google: {
      enabled: true,
      displayName: 'Google',
      description: 'Sign in with your Google account',
    },
    microsoft: {
      enabled: false,
      displayName: 'Microsoft',
      description: 'Sign in with your Microsoft account',
    },
    discord: {
      enabled: false,
      displayName: 'Discord',
      description: 'Sign in with your Discord account',
    },
    twitter: {
      enabled: false,
      displayName: 'Twitter',
      description: 'Sign in with your Twitter account',
    },
  },
} as const;

export function getEnabledOAuthProviders(): string[] {
  return Object.entries(authProvidersConfig.oauth)
    .filter(([_, config]) => config.enabled)
    .map(([name]) => name);
}

export function isMagicLinkEnabled(): boolean {
  return authProvidersConfig.magicLink.enabled;
}

export function getAllEnabledProviders() {
  const result: {
    magicLink?: { enabled: boolean; displayName: string; description: string };
    oauth: Array<{ name: string; displayName: string; description: string }>;
  } = {
    oauth: [],
  };

  if (authProvidersConfig.magicLink.enabled) {
    result.magicLink = {
      enabled: true,
      displayName: authProvidersConfig.magicLink.displayName,
      description: authProvidersConfig.magicLink.description,
    };
  }

  result.oauth = Object.entries(authProvidersConfig.oauth)
    .filter(([_, config]) => config.enabled)
    .map(([name, config]) => ({
      name,
      displayName: config.displayName,
      description: config.description,
    }));

  return result;
}
