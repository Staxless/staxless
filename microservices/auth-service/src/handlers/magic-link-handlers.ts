import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { parseCookies, serializeCookie } from 'oslo/cookie';
import { getUsers, type UserDoc } from '../config/collections.js';
import { auth } from '../config/lucia-config.js';
import { magicLinkProvider } from '../config/magic-link-config.js';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const generateStateToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const stateProtection = (
  req: Request,
  res: Response,
  next: NextFunction
): undefined | Response => {
  const stateCookie = parseCookies(req.headers.cookie ?? '').get('magic_state');
  const stateQuery = req.query.state?.toString();

  if (!(stateCookie && stateQuery) || stateCookie !== stateQuery) {
    return res.status(403).json({ error: 'State token validation failed' });
  }
  next();
};

export async function handleRegistration(
  email: string,
  firstName: string,
  lastName: string,
  _res: Response,
  state: string
): Promise<{ sessionId: string; redirectUrl: string }> {
  const users = await getUsers();
  const existingUser = await users.findOne({ email });
  if (existingUser) {
    throw new Error('Email already registered. Please log in.');
  }

  const userId = crypto.randomUUID();
  const newUser: UserDoc = {
    _id: userId,
    email,
    firstname: firstName,
    lastname: lastName,
    avatar: '',
    created_at: new Date(),
    subscription: { type: 'free', startDate: new Date() },
    roles: ['user'],
  };
  await users.insertOne(newUser);
  const magicLink = await magicLinkProvider.generateMagicLink(userId, state);
  await magicLinkProvider.sendMagicLink(email, magicLink);

  return { sessionId: '', redirectUrl: `${FRONTEND_URL}/magic-link-sent` };
}

export async function handleLogin(
  email: string,
  _res: Response,
  state: string
): Promise<{ sessionId: string; redirectUrl: string }> {
  const user = await (await getUsers()).findOne({ email });
  if (!user) {
    throw new Error('No account found. Please register.');
  }

  const magicLink = await magicLinkProvider.generateMagicLink(user._id, state);
  await magicLinkProvider.sendMagicLink(email, magicLink);

  return { sessionId: '', redirectUrl: `${FRONTEND_URL}/magic-link-sent` };
}

export async function handleMagicLinkAction(
  action: string | null,
  email: string,
  firstName: string | undefined,
  lastName: string | undefined,
  res: Response,
  state: string
): Promise<{ sessionId: string; redirectUrl: string }> {
  switch (action) {
    case 'register':
      if (!(firstName && lastName)) {
        throw new Error(
          'First name and last name are required for registration'
        );
      }
      return await handleRegistration(email, firstName, lastName, res, state);
    case 'login':
      return await handleLogin(email, res, state);
    default:
      throw new Error('Invalid magic link action');
  }
}

export const handleError = (error: Error, res: Response): void => {
  const errorMessage = encodeURIComponent(
    error.message || 'An unexpected error occurred'
  );
  res.redirect(`${FRONTEND_URL}/login?error=${errorMessage}`);
};

function expectsJson(req: Request): boolean {
  const accept = req.headers.accept || '';
  const contentType = req.headers['content-type'] || '';
  return accept.includes('application/json') || contentType.includes('application/json');
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[a-zA-Z\s'-]+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_NAME_LENGTH = 50;
const MIN_NAME_LENGTH = 2;

function validateEmail(email: unknown): { isValid: boolean; value?: string; error?: string } {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required' };
  }

  const sanitized = email.trim().toLowerCase();

  if (sanitized.length === 0) {
    return { isValid: false, error: 'Email is required' };
  }

  if (sanitized.length > MAX_EMAIL_LENGTH) {
    return { isValid: false, error: 'Email address is too long' };
  }

  if (!EMAIL_REGEX.test(sanitized)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true, value: sanitized };
}

function validateName(name: unknown, fieldName: string): { isValid: boolean; value?: string; error?: string } {
  if (!name || typeof name !== 'string') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const sanitized = name.trim();

  if (sanitized.length < MIN_NAME_LENGTH) {
    return { isValid: false, error: `${fieldName} must be at least ${MIN_NAME_LENGTH} characters` };
  }

  if (sanitized.length > MAX_NAME_LENGTH) {
    return { isValid: false, error: `${fieldName} must be less than ${MAX_NAME_LENGTH} characters` };
  }

  if (!NAME_REGEX.test(sanitized)) {
    return { isValid: false, error: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
  }

  return { isValid: true, value: sanitized };
}

export const initializeMagicLinkFlow = (action: string) => {
  return async (
    req: Request,
    res: Response,
    _next: NextFunction
  ): Promise<void> => {
    const isApiRequest = expectsJson(req);

    const sendError = (error: string, redirectPath = '/login') => {
      if (isApiRequest) {
        res.status(400).json({ error });
      } else {
        res.redirect(`${FRONTEND_URL}${redirectPath}?error=${encodeURIComponent(error)}`);
      }
    };

    if (!['login', 'register'].includes(action)) {
      sendError('Invalid action');
      return;
    }

    try {
      const { email: rawEmail, firstName: rawFirstName, lastName: rawLastName } = req.body as {
        email?: unknown;
        firstName?: unknown;
        lastName?: unknown;
      };

      const emailValidation = validateEmail(rawEmail);
      if (!emailValidation.isValid) {
        sendError(emailValidation.error!);
        return;
      }
      const email = emailValidation.value!;

      let firstName: string | undefined;
      let lastName: string | undefined;

      if (action === 'register') {
        const firstNameValidation = validateName(rawFirstName, 'First name');
        if (!firstNameValidation.isValid) {
          sendError(firstNameValidation.error!, '/register');
          return;
        }
        firstName = firstNameValidation.value;

        const lastNameValidation = validateName(rawLastName, 'Last name');
        if (!lastNameValidation.isValid) {
          sendError(lastNameValidation.error!, '/register');
          return;
        }
        lastName = lastNameValidation.value;
      }

      const state = generateStateToken();
      const cookieOptions = {
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 60 * 10 * 1000,
        sameSite: 'lax' as const,
      };

      const cookies = [
        serializeCookie('magic_state', state, cookieOptions),
        serializeCookie('magic_action', action, cookieOptions),
      ];

      res.setHeader('Set-Cookie', cookies);

      const { redirectUrl } = await handleMagicLinkAction(
        action,
        email,
        firstName,
        lastName,
        res,
        state
      );

      if (isApiRequest) {
        res.json({ success: true, redirectUrl, message: 'Magic link sent successfully' });
      } else {
        res.redirect(redirectUrl);
      }
    } catch (error) {
      if (isApiRequest) {
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
        res.status(400).json({ error: errorMessage });
      } else {
        handleError(error as Error, res);
      }
    }
  };
};

export const validateMagicLink = () => {
  return async (
    req: Request,
    res: Response,
    _next: NextFunction
  ): Promise<void> => {
    const { token, state } = req.query;
    const cookies = parseCookies(req.headers.cookie ?? '');
    const storedState = cookies.get('magic_state') ?? null;
    const magicAction = cookies.get('magic_action') ?? null;

    if (!(token && state) || state !== storedState || !magicAction) {
      return res.redirect(`${FRONTEND_URL}/login?error=Invalid token or state`);
    }

    try {
      const sessionId = await magicLinkProvider.validateMagicLink(
        token.toString()
      );
      const sessionCookie = auth.createSessionCookie(sessionId).serialize();
      const clearCookies = [
        serializeCookie('magic_state', '', { maxAge: 0, path: '/' }),
        serializeCookie('magic_action', '', { maxAge: 0, path: '/' }),
      ];

      res.setHeader('Set-Cookie', [sessionCookie, ...clearCookies]);
      res.redirect(`${FRONTEND_URL}/dashboard`);
    } catch (error) {
      handleError(error as Error, res);
    }
  };
};
