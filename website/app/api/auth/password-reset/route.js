import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const response = await fetch('http://localhost:4000/api/auth/student-password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Password reset proxy error:', error);
    return NextResponse.json({ error: 'Unable to submit password reset request.' }, { status: 500 });
  }
}
