import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    // Verificar se o usuário está tentando acessar páginas protegidas
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Páginas públicas que não precisam de autenticação
    const publicPages = ['/signin', '/signup', '/auth/error', '/api/health'];
    
    // Se está em uma página pública, permitir acesso
    if (publicPages.some(page => pathname.startsWith(page))) {
      return NextResponse.next();
    }

    // Se não tem token e está tentando acessar página protegida
    if (!token && pathname !== '/signin') {
      const signInUrl = new URL('/signin', req.url);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }

    // Se tem token e está tentando acessar página de login
    if (token && pathname === '/signin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Redirecionamento da página raiz para dashboard se autenticado
    if (token && pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Sempre permitir acesso às páginas de API e públicas
        if (
          pathname.startsWith('/api/') ||
          pathname.startsWith('/signin') ||
          pathname.startsWith('/signup') ||
          pathname.startsWith('/auth/')
        ) {
          return true;
        }

        // Para outras páginas, verificar se tem token
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
