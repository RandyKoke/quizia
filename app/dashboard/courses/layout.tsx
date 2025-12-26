import { getServerSession } from 'next-auth';
import Link from 'next/link';

export default async function CoursesLayout({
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
          <p className="text-gray-600 mb-6">Tu dois être connecté pour accéder aux cours</p>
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

  return <>{children}</>;
}