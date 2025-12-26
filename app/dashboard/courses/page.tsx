'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function CoursesPage() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'ongoing' | 'completed'>('all');

  // Données des matières avec progression
  const courses = [
    {
      id: 'math',
      name: 'Mathématiques',
      icon: '📐',
      description: 'Algèbre, géométrie et calcul',
      progress: 72,
      status: 'ongoing' as const,
      chapters: 12,
      completedChapters: 9,
      color: 'from-blue-100 to-cyan-100',
      textColor: 'text-blue-600',
      buttonColor: 'from-blue-500 to-cyan-600',
    },
    {
      id: 'french',
      name: 'Français',
      icon: '📖',
      description: 'Grammaire, littérature et écriture',
      progress: 68,
      status: 'ongoing' as const,
      chapters: 10,
      completedChapters: 7,
      color: 'from-purple-100 to-pink-100',
      textColor: 'text-purple-600',
      buttonColor: 'from-purple-500 to-pink-600',
    },
    {
      id: 'english',
      name: 'Anglais',
      icon: '🌐',
      description: 'Vocabulaire, grammaire et prononciation',
      progress: 85,
      status: 'ongoing' as const,
      chapters: 15,
      completedChapters: 13,
      color: 'from-green-100 to-emerald-100',
      textColor: 'text-green-600',
      buttonColor: 'from-green-500 to-emerald-600',
    },
    {
      id: 'physics',
      name: 'Physique',
      icon: '⚛️',
      description: 'Mécanique, électricité et optique',
      progress: 100,
      status: 'completed' as const,
      chapters: 8,
      completedChapters: 8,
      color: 'from-orange-100 to-red-100',
      textColor: 'text-orange-600',
      buttonColor: 'from-orange-500 to-red-600',
    },
  ];

  // Filtrer les matières
  const filteredCourses = courses.filter((course) => {
    if (selectedFilter === 'all') return true;
    return course.status === selectedFilter;
  });

  // Calculer les stats
  const totalProgress = Math.round(
    courses.reduce((sum, course) => sum + course.progress, 0) / courses.length
  );
  const completedCount = courses.filter((c) => c.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Mes Matières</h1>
          <p className="text-gray-600">Progresse dans tes cours avec QuizIA</p>
        </div>
        <div className="text-right">
          <p className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {totalProgress}%
          </p>
          <p className="text-gray-600 text-sm">Progression moyenne</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <p className="text-gray-600 text-sm mb-2">Matières en cours</p>
          <p className="text-4xl font-bold text-purple-600">{courses.length - completedCount}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <p className="text-gray-600 text-sm mb-2">Matières complétées</p>
          <p className="text-4xl font-bold text-green-600">{completedCount}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
          <p className="text-gray-600 text-sm mb-2">Chapitres complétés</p>
          <p className="text-4xl font-bold text-blue-600">
            {courses.reduce((sum, c) => sum + c.completedChapters, 0)}
          </p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => setSelectedFilter('all')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            selectedFilter === 'all'
              ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Toutes ({courses.length})
        </button>
        <button
          onClick={() => setSelectedFilter('ongoing')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            selectedFilter === 'ongoing'
              ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          En cours ({courses.length - completedCount})
        </button>
        <button
          onClick={() => setSelectedFilter('completed')}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            selectedFilter === 'completed'
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Complétées ({completedCount})
        </button>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className={`bg-gradient-to-br ${course.color} rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1`}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-200/50">
              <div className="flex items-start justify-between mb-3">
                <span className="text-5xl">{course.icon}</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    course.status === 'completed'
                      ? 'bg-green-500/20 text-green-700'
                      : 'bg-blue-500/20 text-blue-700'
                  }`}
                >
                  {course.status === 'completed' ? '✅ Complétée' : '🔄 En cours'}
                </span>
              </div>
              <h2 className={`text-2xl font-bold ${course.textColor} mb-1`}>{course.name}</h2>
              <p className="text-gray-600 text-sm">{course.description}</p>
            </div>

            {/* Progress Section */}
            <div className="p-6 space-y-4">
              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Progression</span>
                  <span className={`text-lg font-bold ${course.textColor}`}>{course.progress}%</span>
                </div>
                <div className="w-full bg-white/50 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${course.buttonColor} transition-all duration-500`}
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </div>

              {/* Chapters Info */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  📚 {course.completedChapters}/{course.chapters} chapitres
                </span>
                <span className="font-medium text-gray-700">
                  {course.completedChapters} / {course.chapters}
                </span>
              </div>

              {/* Action Button */}
              <Link
                href={`/dashboard/courses/${course.id}`}
                className={`block w-full py-3 px-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-semibold text-center hover:shadow-lg transition-all transform hover:-translate-y-0.5 mt-2`}
              >
                {course.status === 'completed' ? 'Réviser' : 'Continuer'}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredCourses.length === 0 && (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <p className="text-2xl font-semibold text-gray-600 mb-2">Aucune matière trouvée</p>
          <p className="text-gray-500">Réessaye avec un autre filtre</p>
        </div>
      )}

      {/* Motivation Section */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
        <h3 className="text-2xl font-bold mb-2">Continue tes efforts ! 🚀</h3>
        <p className="text-indigo-100 mb-4">
          Tu as complété {courses.reduce((sum, c) => sum + c.completedChapters, 0)} chapitres. À ce rythme, tu vas
          terminer toutes les matières très bientôt !
        </p>
        <Link
          href="/dashboard"
          className="inline-block px-6 py-2 bg-white text-purple-600 rounded-lg font-bold hover:shadow-lg transition-all"
        >
          Retour au dashboard
        </Link>
      </div>
    </div>
  );
}