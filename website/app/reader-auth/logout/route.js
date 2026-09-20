import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST() {
  const cookieStore = cookies();
  cookieStore.delete('reader_token');
  cookieStore.delete('reader_user');
  
  return NextResponse.json({ success: true });
}
