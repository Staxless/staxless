'use server';

import axios from 'axios';
import { cookies } from 'next/headers';
import { getApiGatewayUrl } from './api-config';

interface LogoutResult {
  success: boolean;
  error?: string;
}

export async function logout(): Promise<LogoutResult> {
  const cookieStore = await cookies();
  const authSession = cookieStore.get('auth_session');

  if (!authSession) {
    return { success: false, error: 'Auth session not found' };
  }

  try {
    const response = await axios.post(
      `${getApiGatewayUrl()}/auth/logout`,
      {},
      {
        headers: {
          Cookie: `auth_session=${authSession.value}`,
        },
        withCredentials: true,
      }
    );

    if (response.status === 200) {
      cookieStore.delete('auth_session');
      return { success: true };
    }
    return { success: false, error: 'Sign out failed' };
  } catch {
    return { success: false, error: 'Error during sign out' };
  }
}