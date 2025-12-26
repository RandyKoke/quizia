'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface AdminStats {
  totalStudents: number;
  activeTodayCount: number;
  averageScore: number;
  completedSessions: number;
  weeklyGrowth: number;
  topCourse: {
    name: string;
    users: number;
    score: number;
  };
  bottomCourse: {
    name: string;
    users: number;
    score: number;
  };
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  color: string;
}

const quickActions: QuickAction[] = [
  {
    id: 'new-course',
    title: 'Créer Cours',
    description: 'Ajouter un nouveau cours',
    icon: '📚',
    href: '/admin/courses?action=create',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'manage-quiz',
    title: 'Quiz',
    description: 'Gérer les quiz',
    icon: '❓',
    href: '/admin/quiz',
    color: 'from-purple-500 to-pink-600',
  },
  {
    id: 'manage-exercises',
    title: 'Exercices',
    description: 'Gérer les exercices',
    icon: '🎯',
    href: '/admin/exercises',
    color: 'from-green-500 to-emerald-600',
  },
  {
    id: 'view-students',
    title: 'Étudiants',
    description: 'Gérer les étudiants',
    icon: '👥',
    href: '/admin/students',
    color: 'from-orange-500 to-red-600',
  },
  {
    id: 'reports',
    title: 'Rapports',
    description: 'Voir les statistiques',
    icon: '📊',
    href: '/admin/reports',
    color: 'from-indigo-500 to-purple-600',
  },
  {
    id: 'settings',
    title: 'Paramètres',
    description: 'Configuration',
    icon: '⚙️',
    href: '/admin/settings',
    color: 'from-gray-500 to-slate-600',
  },
];

const mockStats: AdminStats = {
  totalStudents: 2543,
  activeTodayCount: 847,
  averageScore: 76.8,
  completedSessions: 45230,
  weeklyGrowth: 32,
  topCourse: {
    name: 'Anglais',
    users: 1200,
    score: 85.5,
  },
  bottomCourse: {
    name: 'Physique',
    users: 890,
    score: 71.2,
  },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // En prod, fetch from API
        // const response = await fetch('/api/admin/analytics');
        // const data = await response.json();
        // setStats(data);

        // Pour l'instant, mock data
        setStats(mockStats);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        console.error('❌ Erreur fetch admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin text-5xl">⏳</div>
          <p className="text-gray-600 font-semibold text-lg">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 rounded-xl p-6 border border-red-200 m-6">
        <p className="text-red-700 font-semibold">{error || 'Erreur lors du chargement'}</p>
        <Link href="/dashboard" className="text-blue-600 hover:underline mt-2 block">
          ← Retour au dashboard étudiant
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">👑 Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Gestion complète de la plateforme</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-semibold">
                🔔
              </button>
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all"
              >
                ← Étudiant
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Étudiants Totaux</p>
                <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalStudents.toLocaleString()}</p>
              </div>
              <p className="text-3xl">👥</p>
            </div>
            <p className="text-xs text-gray-500 mt-4">Nombre total inscrit</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Actifs Aujourd'hui</p>
                <p className="text-4xl font-bold text-green-600 mt-2">{stats.activeTodayCount}</p>
              </div>
              <p className="text-3xl">🟢</p>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              {Math.round((stats.activeTodayCount / stats.totalStudents) * 100)}% d'engagement
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Score Moyen</p>
                <p className="text-4xl font-bold text-blue-600 mt-2">{stats.averageScore}%</p>
              </div>
              <p className="text-3xl">📊</p>
            </div>
            <p className="text-xs text-gray-500 mt-4">Moyenne globale plateforme</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Sessions Complétées</p>
                <p className="text-4xl font-bold text-purple-600 mt-2">
                  {(stats.completedSessions / 1000).toFixed(1)}k
                </p>
              </div>
              <p className="text-3xl">✅</p>
            </div>
            <p className="text-xs text-gray-500 mt-4">Toutes matières</p>
          </div>
        </div>

        {/* Growth & Top/Bottom */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Weekly Growth */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
            <h3 className="font-bold text-gray-900 mb-2">📈 Croissance Hebdomadaire</h3>
            <p className="text-5xl font-bold text-green-600 mb-2">+{stats.weeklyGrowth}%</p>
            <p className="text-sm text-gray-600">
              Augmentation des sessions et inscriptions cette semaine
            </p>
            <div className="mt-4 h-1 bg-green-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500"
                style={{ width: `${Math.min(stats.weeklyGrowth, 100)}%` }}
              />
            </div>
          </div>

          {/* Top Course */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
            <h3 className="font-bold text-gray-900 mb-2">🏆 Top Cours</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.topCourse.name}</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Étudiants:</span>
                <span className="font-bold text-gray-900">{stats.topCourse.users}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Score moyen:</span>
                <span className="font-bold text-blue-600">{stats.topCourse.score}%</span>
              </div>
            </div>
          </div>

          {/* Bottom Course */}
          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-200">
            <h3 className="font-bold text-gray-900 mb-2">⚠️ À Améliorer</h3>
            <p className="text-3xl font-bold text-orange-600 mt-2">{stats.bottomCourse.name}</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Étudiants:</span>
                <span className="font-bold text-gray-900">{stats.bottomCourse.users}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Score moyen:</span>
                <span className="font-bold text-orange-600">{stats.bottomCourse.score}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">⚡ Actions Rapides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.id}
                href={action.href}
                className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="text-4xl">{action.icon}</p>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${action.color}`} />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-blue-600 transition-colors">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📋 Activité Récente</h2>
          <div className="space-y-3">
            {[
              { time: 'Il y a 2h', action: 'Jean a complété le quiz Math', status: '✅' },
              { time: 'Il y a 4h', action: 'Marie s\'est inscrite à Anglais', status: '🆕' },
              { time: 'Il y a 6h', action: 'Nouveau cours Allemand créé', status: '📚' },
              { time: 'Il y a 8h', action: 'Pierre a réussi tous les exercices', status: '🎉' },
              { time: 'Il y a 10h', action: '150 sessions complétées aujourd\'hui', status: '🔥' },
            ].map((activity, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{activity.status}</span>
                  <div>
                    <p className="font-semibold text-gray-900">{activity.action}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-900">→</button>
              </div>
            ))}
          </div>
        </div>

        {/* Admin Tips */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
          <h3 className="font-bold text-gray-900 mb-2">💡 Conseils Admin</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>
              ✓ Vérifiez régulièrement les questions difficiles (taux réussite &lt; 40%)
            </li>
            <li>
              ✓ Suivez les étudiants avec un score &lt; 60% pour un support personnalisé
            </li>
            <li>
              ✓ Mettez à jour les contenus basés sur les feedbacks et analytics
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
