'use client';

import { useSession } from 'next-auth/react';

export default function DashboardPage() {
  const { data: session } = useSession();

  // Stats cards data
  const stats = [
    {
      label: 'Exercices complétés',
      value: '24',
      icon: '✅',
      color: 'from-green-100 to-emerald-100',
      textColor: 'text-green-600',
    },
    {
      label: 'Cours en cours',
      value: '5',
      icon: '📚',
      color: 'from-blue-100 to-cyan-100',
      textColor: 'text-blue-600',
    },
    {
      label: 'Progression moyenne',
      value: '72%',
      icon: '📈',
      color: 'from-purple-100 to-pink-100',
      textColor: 'text-purple-600',
    },
    {
      label: 'Score total',
      value: '890/1000',
      icon: '⭐',
      color: 'from-yellow-100 to-orange-100',
      textColor: 'text-yellow-600',
    },
  ];

  // Recent activities
  const activities = [
    {
      title: 'Quiz Math - Chapitre 5',
      score: '18/20',
      time: 'Il y a 2 heures',
      status: '✅',
    },
    {
      title: 'Exercice Français - Grammaire',
      score: '15/20',
      time: 'Hier',
      status: '✅',
    },
    {
      title: 'Quiz Anglais - Vocabulaire',
      score: '16/20',
      time: 'Il y a 3 jours',
      status: '✅',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-xl p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">
          Bienvenue, {session?.user?.name?.split(' ')[0] || 'Étudiant'} ! 👋
        </h1>
        <p className="text-purple-100 text-lg">
          Continue ton apprentissage avec QuizIA. Tu progresses bien !
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-2">{stat.label}</p>
                <p className={`text-4xl font-bold ${stat.textColor}`}>{stat.value}</p>
              </div>
              <span className="text-4xl">{stat.icon}</span>
            </div>
            <div className="w-full bg-white/30 rounded-full h-2">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${stat.color.replace('from-', 'from-').replace('to-', 'to-')}`}
                style={{ width: stat.value.includes('%') ? stat.value : '60%' }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Activité récente</h2>
            </div>

            <div className="divide-y divide-gray-200">
              {activities.map((activity, idx) => (
                <div key={idx} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                    <span className="text-sm font-medium text-green-600">{activity.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{activity.time}</p>
                    <p className="text-lg font-bold text-purple-600">{activity.score}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 h-full">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Actions rapides</h2>

            <div className="space-y-3">
              <button className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                Commencer un exercice
              </button>
              <button className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                Voir mes cours
              </button>
              <button className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                Mes statistiques
              </button>
              <button className="w-full px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all">
                Paramètres du compte
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Motivation Section */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
        <div className="flex items-start gap-4">
          <span className="text-4xl">💪</span>
          <div>
            <h3 className="font-bold text-gray-900 mb-2">Tu es sur la bonne voie !</h3>
            <p className="text-gray-600">
              Tu as complété 24 exercices ce mois-ci. Continue comme ça pour atteindre tes objectifs !
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}