'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface SubjectStat {
  name: string;
  icon: string;
  score: number;
  maxScore: number;
  percentage: number;
  quizCount: number;
  exerciseCount: number;
  lastSessionTime: string;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  earned: boolean;
}

interface StudentStats {
  studentId: string;
  totalSessions: number;
  totalScore: number;
  totalMaxScore: number;
  globalPercentage: number;
  totalTimeMinutes: number;
  bySubject: Record<string, SubjectStat>;
  achievements: Achievement[];
  streak: number;
  lastSessionDate: string;
  weeklyProgress: number;
}

const getProgressColor = (percentage: number): string => {
  if (percentage >= 90) return 'from-green-400 to-emerald-500';
  if (percentage >= 75) return 'from-blue-400 to-cyan-500';
  if (percentage >= 60) return 'from-yellow-400 to-orange-500';
  return 'from-red-400 to-orange-500';
};

const getProgressTextColor = (percentage: number): string => {
  if (percentage >= 90) return 'text-green-600';
  if (percentage >= 75) return 'text-blue-600';
  if (percentage >= 60) return 'text-yellow-600';
  return 'text-red-600';
};

const formatTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

export default function StatsPage() {
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Erreur lors du chargement des stats');

        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        console.error('❌ Erreur fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin text-4xl">⏳</div>
          <p className="text-gray-600 font-semibold">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-red-50 rounded-xl p-6 border border-red-200">
        <p className="text-red-700 font-semibold">{error || 'Stats non disponibles'}</p>
        <Link href="/dashboard" className="text-blue-600 hover:underline mt-2 block">
          ← Retour au dashboard
        </Link>
      </div>
    );
  }

  const earnedAchievements = stats.achievements.filter((a) => a.earned);
  const subjects = Object.entries(stats.bySubject);
  const topSubject = subjects.reduce((prev, current) =>
    prev[1].percentage > current[1].percentage ? prev : current
  )[1];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Mes Statistiques</h1>
          <p className="text-gray-600">Vue complète de ta progression</p>
        </div>
        <Link
          href="/dashboard"
          className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all border border-gray-200"
        >
          ← Retour
        </Link>
      </div>

      {/* Global Score Card */}
      <div className={`bg-gradient-to-br ${getProgressColor(stats.globalPercentage)} rounded-xl p-8 text-white shadow-lg`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg opacity-90">Score Global</p>
            <h2 className="text-5xl font-bold mt-2">{stats.globalPercentage}%</h2>
            <p className="text-sm opacity-90 mt-2">
              {stats.totalScore}/{stats.totalMaxScore} points
            </p>
          </div>
          <div className="text-right">
            <p className="text-4xl">🎯</p>
            <p className="text-sm opacity-90 mt-2">
              {stats.totalSessions} session{stats.totalSessions > 1 ? 's' : ''}
            </p>
            <p className="text-sm opacity-90">
              {formatTime(stats.totalTimeMinutes)} d'étude
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold opacity-90">Progression</span>
            {stats.weeklyProgress > 0 && (
              <span className="text-sm font-semibold opacity-90">
                +{stats.weeklyProgress}% cette semaine ⬆️
              </span>
            )}
          </div>
          <div className="w-full bg-white/30 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-500"
              style={{ width: `${stats.globalPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
          <p className="text-3xl mb-2">🔥</p>
          <p className="text-2xl font-bold text-gray-900">{stats.streak}</p>
          <p className="text-xs text-gray-600 mt-1">Jours consécutifs</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
          <p className="text-3xl mb-2">⭐</p>
          <p className="text-2xl font-bold text-gray-900">{earnedAchievements.length}</p>
          <p className="text-xs text-gray-600 mt-1">Achievements</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
          <p className="text-3xl mb-2">📚</p>
          <p className="text-2xl font-bold text-gray-900">{stats.totalSessions}</p>
          <p className="text-xs text-gray-600 mt-1">Sessions</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
          <p className="text-3xl mb-2">⏱️</p>
          <p className="text-2xl font-bold text-gray-900">{formatTime(stats.totalTimeMinutes)}</p>
          <p className="text-xs text-gray-600 mt-1">Temps total</p>
        </div>
      </div>

      {/* Subject Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {subjects.map(([key, subject]) => (
          <div key={key} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-2xl">{subject.icon}</p>
                <h3 className="font-bold text-gray-900 text-lg mt-2">{subject.name}</h3>
              </div>
              <p className={`text-3xl font-bold ${getProgressTextColor(subject.percentage)}`}>
                {subject.percentage}%
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className={`w-full bg-gradient-to-r ${getProgressColor(subject.percentage)} rounded-full h-2 overflow-hidden`}>
                <div
                  className="h-full bg-opacity-50"
                  style={{ width: `${subject.percentage}%` }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 text-xs">Quiz</p>
                <p className="font-bold text-gray-900">{subject.quizCount}</p>
              </div>
              <div>
                <p className="text-gray-600 text-xs">Exercices</p>
                <p className="font-bold text-gray-900">{subject.exerciseCount}</p>
              </div>
            </div>

            {/* Last Session */}
            {subject.lastSessionTime && (
              <p className="text-xs text-gray-500 mt-3">
                Dernière session:{' '}
                {new Date(subject.lastSessionTime).toLocaleDateString('fr-FR', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}

            {/* CTA */}
            <Link
              href={`/dashboard/courses/${key}`}
              className={`w-full mt-4 py-2 px-4 rounded-lg font-semibold transition-all text-center text-white ${
                subject.percentage >= 80
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:shadow-lg'
              }`}
            >
              {subject.percentage >= 80 ? '✅ Maîtrisé' : '📚 Continuer'}
            </Link>
          </div>
        ))}
      </div>

      {/* Achievements Section */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">🏆 Achievements</h2>

        {earnedAchievements.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {earnedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200 text-center"
              >
                <p className="text-3xl mb-2">{achievement.emoji}</p>
                <p className="font-semibold text-gray-900">{achievement.name}</p>
                <p className="text-xs text-gray-600 mt-1">{achievement.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600 mb-6">Aucun achievement pour le moment. Continue ton apprentissage !</p>
        )}

        {/* Locked Achievements */}
        <h3 className="font-bold text-gray-900 mb-3">À déverrouiller :</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {stats.achievements
            .filter((a) => !a.earned)
            .map((achievement) => (
              <div
                key={achievement.id}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200 text-center opacity-60"
              >
                <p className="text-3xl mb-2 grayscale">{achievement.emoji}</p>
                <p className="font-semibold text-gray-600">{achievement.name}</p>
                <p className="text-xs text-gray-500 mt-1">{achievement.description}</p>
              </div>
            ))}
        </div>
      </div>

      {/* Recommendation */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
        <h3 className="font-bold text-gray-900 mb-2">💡 Recommandation</h3>
        <p className="text-gray-700 mb-4">
          {stats.globalPercentage >= 90
            ? '🌟 Bravo ! Tu es un étudiant d\'elite ! Continue comme ça !'
            : stats.globalPercentage >= 75
              ? `✨ Tu progresses bien ! Focus sur ${topSubject.name} pour atteindre 90%`
              : `📚 Continue ton effort ! Focus sur ${
                  subjects.reduce((prev, current) =>
                    prev[1].percentage < current[1].percentage ? prev : current
                  )[1].name
                } qui a besoin d'attention`}
        </p>

        {stats.globalPercentage < 90 && (
          <Link
            href={`/dashboard/courses/${
              subjects.reduce((prev, current) =>
                prev[1].percentage < current[1].percentage ? prev : current
              )[0]
            }`}
            className="inline-block px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-bold hover:shadow-lg transition-all"
          >
            Commencer une session
          </Link>
        )}
      </div>

      {/* Footer Stats */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="font-bold text-gray-900 mb-4">📈 Statistiques Détaillées</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Total Points</p>
            <p className="font-bold text-gray-900 text-lg mt-1">{stats.totalScore}</p>
          </div>
          <div>
            <p className="text-gray-600">Points Max</p>
            <p className="font-bold text-gray-900 text-lg mt-1">{stats.totalMaxScore}</p>
          </div>
          <div>
            <p className="text-gray-600">Moyenne/Session</p>
            <p className="font-bold text-gray-900 text-lg mt-1">
              {stats.totalSessions > 0
                ? Math.round((stats.totalScore / stats.totalSessions) * 10) / 10
                : 0}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Taux Réussite</p>
            <p className="font-bold text-gray-900 text-lg mt-1">{stats.globalPercentage}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
