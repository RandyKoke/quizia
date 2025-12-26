// ============================================================================
// middleware.ts (à la racine du projet)
// ============================================================================
// Protège les routes : empêche l'accès à des pages sans authentification.
// Ce fichier s'exécute AVANT chaque requête.

import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Routes protégées (nécessitent authentification)
  const protectedRoutes = [
    '/dashboard',
    '/admin',
  ];

  // Vérifie si la route actuelle est protégée
  const isProtectedRoute = protectedRoutes.some(route =>
    request.nextUrl.pathname.startsWith(route)
  );

  // Si c'est une route protégée ET l'utilisateur n'est pas connecté
  if (isProtectedRoute) {
    // Pour l'instant, on ne redirige pas (NextAuth gérera ça plus tard)
    // C'est juste un placeholder pour l'ÉTAPE 3
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};

