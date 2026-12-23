import crypto from 'node:crypto';
import { generateCodeVerifier, OAuth2RequestError } from 'arctic';
import axios from 'axios';
import type { NextFunction, Request, Response } from 'express';
import { parseCookies, serializeCookie } from 'oslo/cookie';
import { auth } from '../config/lucia-config.js';
import { providers } from '../config/oauth-config.js';
import type {
  NormalizedUserInfo,
  Provider,
} from '../lib/providers/provider-types.js';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const generateCSRFToken = (): string =>
  crypto.randomBytes(32).toString('hex');

export const csrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const csrfCookie = parseCookies(req.headers.cookie ?? '').get('csrf_token');
  const csrfHeader = req.headers['x-csrf-token'];
  if (!(csrfCookie && csrfHeader) || csrfCookie !== csrfHeader) {
    res.status(403).json({ error: 'CSRF token validation failed' });
    return;
  }
  next();
};

export async function getUserInfo(
  provider: Provider,
  code: string,
  req?: Request
): Promise<NormalizedUserInfo> {
  if (!code) {
    throw new Error('Authorization code missing');
  }
  if (!provider.instance) {
    throw new Error('Provider instance not configured');
  }
  try {
    let codeVerifier: string | undefined;
    if (provider.usePKCE) {
      codeVerifier = parseCookies(req?.headers.cookie ?? '').get(
        'code_verifier'
      );
      if (!codeVerifier) {
        throw new Error('Code verifier missing for PKCE flow');
      }
    }
    const tokens =
      provider.usePKCE && codeVerifier
        ? await provider.instance.validateAuthorizationCode(code, codeVerifier)
        : // @ts-expect-error
          await provider.instance.validateAuthorizationCode(code);
    const userResponse = await axios.get(provider.userInfoUrl, {
      headers: { Authorization: `Bearer ${tokens.accessToken}` },
    });
    return provider.normalizeUserInfo(userResponse.data);
  } catch (error) {
    throw error instanceof OAuth2RequestError
      ? error
      : new Error('Failed to retrieve user information');
  }
}

export async function createOAuthAccount(
  userId: string,
  providerUserId: string,
  providerId: string
): Promise<void> {
  // @ts-expect-error: Adapter typing to be resolved
  await auth.adapter.OauthAccount.insertOne({
    provider_id: providerId,
    provider_user_id: providerUserId,
    user_id: userId,
  });
}

export async function findOAuthAccount(
  providerUserId: string,
  providerId: string
): Promise<Record<string, unknown> | null> {
  // @ts-expect-error: Adapter typing to be resolved
  return await auth.adapter.OauthAccount.findOne({
    provider_id: providerId,
    provider_user_id: providerUserId,
  });
}

export async function handleRegistration(
  oauthUser: NormalizedUserInfo,
  provider: Provider
): Promise<{ sessionId: string; redirectUrl: string }> {
  const existingAccount = await findOAuthAccount(oauthUser.id, provider.name);
  if (existingAccount) {
    throw new Error('OAuth account already in use. Please login.');
  }
  const userId = crypto.randomUUID();
  const newUser = {
    _id: userId,
    firstname: oauthUser.fname || '',
    lastname: oauthUser.lname || '',
    email: oauthUser.email || null,
    avatar: oauthUser.picture || '',
    created_at: new Date(),
    subscription: {
      type: 'free',
      startDate: new Date(),
    },
    roles: ['user'],
  };
  // @ts-expect-error: Adapter typing to be resolved
  await auth.adapter.User.insertOne(newUser);
  await createOAuthAccount(userId, oauthUser.id, provider.name);
  const session = await auth.createSession(userId, {});
  return { sessionId: session.id, redirectUrl: 'checkout' };
}

export async function handleLogin(
  oauthUser: NormalizedUserInfo,
  provider: Provider
): Promise<{ sessionId: string; redirectUrl: string }> {
  const oauthAccount = await findOAuthAccount(oauthUser.id, provider.name);
  if (!oauthAccount) {
    throw new Error('No account found. Please register.');
  }
  const session = await auth.createSession(oauthAccount.user_id as string, {});
  return { sessionId: session.id, redirectUrl: 'dashboard' };
}

export function handleOAuthAction(
  action: string | null,
  oauthUser: NormalizedUserInfo,
  provider: Provider
): Promise<{ sessionId: string; redirectUrl: string }> {
  switch (action) {
    case 'register':
      return handleRegistration(oauthUser, provider);
    case 'login':
      return handleLogin(oauthUser, provider);
    default:
      throw new Error('Invalid OAuth action');
  }
}

export const handleError = (error: unknown, res: Response): void => {
  let errorMessage = 'An unexpected error occurred';
  if (
    error instanceof OAuth2RequestError &&
    error.message === 'bad_verification_code'
  ) {
    errorMessage = 'Bad verification code';
  } else if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
  ) {
    errorMessage = encodeURIComponent((error as { message: string }).message);
  }
  res.redirect(`${FRONTEND_URL}/login?error=${errorMessage}`);
};

export const initializeOAuthFlow = (action: string) => {
  return async (
    req: Request,
    res: Response,
    _next: NextFunction
  ): Promise<void> => {
    const providerName = req.params.providerName?.toLowerCase();

    if (!providerName) {
      res.redirect(`${FRONTEND_URL}/login?error=Provider name missing`);
      return;
    }

    const provider: Provider = providers[providerName];

    if (!['login', 'register'].includes(action)) {
      res.redirect(`${FRONTEND_URL}/login?error=Invalid action`);
      return;
    }

    if (!provider?.instance) {
      res.redirect(
        `${FRONTEND_URL}/login?error=Invalid provider ${providerName}`
      );
      return;
    }

    try {
      const state = crypto.randomBytes(16).toString('hex');
      const csrfToken = generateCSRFToken();
      const codeVerifier = provider.usePKCE
        ? generateCodeVerifier()
        : undefined;

      const cookieOptions = {
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        domain: process.env.COOKIE_DOMAIN || undefined,
        httpOnly: true,
        maxAge: 60 * 10 * 1000,
        sameSite: 'lax' as const,
      };

      const cookies = [
        serializeCookie('oauth_state', state, cookieOptions),
        serializeCookie('oauth_action', action, cookieOptions),
        serializeCookie('csrf_token', csrfToken, {
          ...cookieOptions,
          httpOnly: false,
        }),
      ];

      if (provider.usePKCE && codeVerifier) {
        cookies.push(
          serializeCookie('code_verifier', codeVerifier, cookieOptions)
        );
      }

      let authUrl: URL;
      if (provider.usePKCE && codeVerifier) {
        authUrl = await provider.instance.createAuthorizationURL(
          state,
          codeVerifier,
          {
            scopes: provider.scopes as string[],
          }
        );
      } else {
        // @ts-expect-error
        authUrl = await provider.instance.createAuthorizationURL(state, {
          scopes: provider.scopes,
        });
      }

      res.setHeader('Set-Cookie', cookies);
      res.redirect(authUrl.toString());
    } catch (error) {
      console.error('OAuth initialization error:', error);
      handleError(error, res);
    }
  };
};
