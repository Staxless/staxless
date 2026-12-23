import { NextResponse } from 'next/server';
import { getUser } from '@/lib/validate-user';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await getUser();

    if (result.success) {
      const response = NextResponse.json({ user: result.data });
      response.headers.set('Cache-Control', 'private, max-age=10, stale-while-revalidate=20');
      return response;
    }

    const response = NextResponse.json({ user: null }, { status: 401 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    const response = NextResponse.json({ user: null }, { status: 500 });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }
}
