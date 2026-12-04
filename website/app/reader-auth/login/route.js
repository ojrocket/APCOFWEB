import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { apiUrl } from '../../../lib/api';

export async function POST(request) {
  try {
    const body = await request.json();
    body.source = 'user';
    const response = await fetch(apiUrl('/api/auth/user-login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error || 'Login failed' }, { status: response.status });
    }

    // Set HttpOnly cookie
    const cookieStore = cookies();
    cookieStore.set('reader_token', data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    // Simple user cookie to show the name
    cookieStore.set('reader_user', JSON.stringify(data.user), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json({ success: true, user: data.user });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
