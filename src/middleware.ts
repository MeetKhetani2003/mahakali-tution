import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const pathname = req.nextUrl.pathname;
    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');

    if (isAuthPage) {
      if (isAuth) {
        if (token.role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', req.url));
        if (token.role === 'teacher') return NextResponse.redirect(new URL('/teacher/dashboard', req.url));
        return NextResponse.redirect(new URL('/student/dashboard', req.url));
      }
      return null;
    }

    // Protect all role-based routes
    if (!isAuth && (pathname.startsWith('/admin') || pathname.startsWith('/teacher') || pathname.startsWith('/student') || pathname.startsWith('/dashboard'))) {
      let from = req.nextUrl.pathname;
      if (req.nextUrl.search) {
        from += req.nextUrl.search;
      }
      return NextResponse.redirect(new URL('/login?from=' + encodeURIComponent(from), req.url));
    }

    if (pathname.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/student/dashboard', req.url));
    }
    
    if (pathname.startsWith('/teacher') && token?.role !== 'teacher' && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/student/dashboard', req.url));
    }

    // Redirect generic /dashboard to specific
    if (pathname === '/dashboard') {
      if (token?.role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', req.url));
      if (token?.role === 'teacher') return NextResponse.redirect(new URL('/teacher/dashboard', req.url));
      return NextResponse.redirect(new URL('/student/dashboard', req.url));
    }

    return null;
  },
  {
    callbacks: {
      async authorized() {
        return true;
      },
    },
  }
);

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/teacher/:path*', '/student/:path*', '/login', '/register'],
};
