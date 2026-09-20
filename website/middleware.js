import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('reader_token');

  // Protect student library and publications routes
  if (request.nextUrl.pathname.startsWith('/publications') || request.nextUrl.pathname.startsWith('/student/library')) {
    if (!token) {
      return NextResponse.redirect(new URL('/user/login', request.url));
    }
  }

  // Prevent logged-in users from accessing the login page
  if ((request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/user/login') && token) {
    return NextResponse.redirect(new URL('/student/library', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/publications/:path*', '/student/library/:path*', '/login', '/user/login'],
};
