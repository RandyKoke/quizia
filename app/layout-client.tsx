'use client';

import { SessionProvider } from 'next-auth/react';
import { Session } from 'next-auth';

export default function RootLayoutClient({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  return (
    <SessionProvider session={session}>
      <div className="flex flex-col min-h-screen">
        {/* ============ NAVBAR ============ */}
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo Section */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 rounded-lg flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
                  <span className="text-white font-bold text-lg">Q</span>
                </div>
                <a
                  href="/"
                  className="font-bold text-xl bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
                >
                  QuizIA
                </a>
              </div>

              {/* Menu Center - Hidden on mobile */}
              <div className="hidden md:flex items-center gap-8">
                <a
                  href="/"
                  className="text-gray-600 hover:text-purple-600 transition-colors font-medium text-sm"
                >
                  Accueil
                </a>
                <a
                  href="/pricing"
                  className="text-gray-600 hover:text-purple-600 transition-colors font-medium text-sm"
                >
                  Tarifs
                </a>
                <a
                  href="/legal"
                  className="text-gray-600 hover:text-purple-600 transition-colors font-medium text-sm"
                >
                  Légal
                </a>
              </div>

              {/* Right Section - Auth Buttons */}
              <div className="flex items-center gap-3 sm:gap-4">
                {session ? (
                  <>
                    <a
                      href="/dashboard"
                      className="hidden sm:inline-block px-4 py-2 text-gray-700 hover:text-purple-600 font-medium transition-colors text-sm"
                    >
                      Dashboard
                    </a>
                    <form action="/api/auth/signout" method="POST">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-all text-sm"
                      >
                        Déconnexion
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <a
                      href="/auth/login"
                      className="hidden sm:inline-block px-4 py-2 text-gray-700 hover:text-purple-600 font-medium transition-colors text-sm"
                    >
                      Connexion
                    </a>
                    <a
                      href="/auth/register"
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300 text-sm whitespace-nowrap"
                    >
                      S'inscrire
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* ============ MAIN CONTENT ============ */}
        <main className="flex-1">
          {children}
        </main>

        {/* ============ FOOTER ============ */}
        <footer className="bg-white/60 backdrop-blur-sm border-t border-gray-200/50 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12">
              {/* Brand */}
              <div className="col-span-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">Q</span>
                  </div>
                  <span className="font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    QuizIA
                  </span>
                </div>
                <p className="text-gray-600 text-sm">Apprentissage adaptatif par IA</p>
              </div>

              {/* Product Links */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4 text-sm">Produit</h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <a href="/" className="text-gray-600 hover:text-purple-600 transition-colors">
                      Accueil
                    </a>
                  </li>
                  <li>
                    <a href="/pricing" className="text-gray-600 hover:text-purple-600 transition-colors">
                      Tarifs
                    </a>
                  </li>
                </ul>
              </div>

              {/* Legal Links */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4 text-sm">Légal</h4>
                <ul className="space-y-3 text-sm">
                  <li>
                    <a href="/legal" className="text-gray-600 hover:text-purple-600 transition-colors">
                      Mentions légales
                    </a>
                  </li>
                  <li>
                    <a href="/legal#rgpd" className="text-gray-600 hover:text-purple-600 transition-colors">
                      RGPD
                    </a>
                  </li>
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4 text-sm">Contact</h4>
                <p className="text-gray-600 text-sm">contact@quizia.com</p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-8">
              <p className="text-center text-gray-600 text-sm">
                © 2025 QuizIA. Tous droits réservés.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}