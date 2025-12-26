'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Session } from 'next-auth';
import { useState } from 'react';

export default function DashboardSidebar({ session }: { session: Session | null }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { href: '/dashboard', label: 'Accueil', icon: '🏠' },
    { href: '/dashboard/stats', label: 'Statistiques', icon: '📊' },
    { href: '/dashboard/exercises', label: 'Exercices', icon: '🎯' },
    { href: '/dashboard/courses', label: 'Mes Cours', icon: '📚' },
    { href: '/dashboard/settings', label: 'Paramètres', icon: '⚙️' },
  ];

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        type="button"
        aria-label="Ouvrir le menu"
        className="fixed top-20 left-4 z-40 md:hidden p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 w-64 bg-white border-r border-gray-200 flex flex-col fixed md:relative h-screen z-30`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-200">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <div>
              <h2 className="font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                QuizIA
              </h2>
              <p className="text-xs text-gray-500">Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                isActive(item.href)
                  ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-600 border-l-4 border-purple-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User Info Section */}
        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
            <p className="text-xs text-gray-500 mb-2">Connecté en tant que</p>
            <p className="font-medium text-gray-900 text-sm">{session?.user?.name || 'Utilisateur'}</p>
            <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
          </div>

          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-all text-sm"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}