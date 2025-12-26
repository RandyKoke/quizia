import { getServerSession } from 'next-auth';
import Link from 'next/link';
import DashboardSidebar from './sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Accès refusé</h1>
          <p className="text-gray-600 mb-6">Tu dois être connecté pour accéder au dashboard</p>
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-bold hover:shadow-lg transition-all"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* ============ SIDEBAR ============ */}
      <DashboardSidebar session={session} />

      {/* ============ MAIN CONTENT ============ */}
      <main className="flex-1 overflow-auto">
        {/* Header avec infos utilisateur */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{session.user?.name || 'Utilisateur'}</p>
                <p className="text-xs text-gray-500">{session.user?.email}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold">
                {(session.user?.name?.[0] || 'U').toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Contenu dynamique */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}