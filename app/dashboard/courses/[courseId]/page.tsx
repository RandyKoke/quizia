'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  // Données des chapitres
  const courseData: Record<string, any> = {
    math: {
      name: 'Mathématiques',
      icon: '📐',
      description: 'Algèbre, géométrie et calcul - Progresse étape par étape',
      color: 'from-blue-100 to-cyan-100',
      textColor: 'text-blue-600',
      buttonColor: 'from-blue-500 to-cyan-600',
      progress: 72,
      chapters: [
        {
          id: 'ch1',
          title: 'Chapitre 1: Nombres réels',
          lessons: 8,
          completed: 8,
          status: 'completed' as const,
          topics: ['Entiers', 'Rationnels', 'Irrationnels', 'Propriétés'],
        },
        {
          id: 'ch2',
          title: 'Chapitre 2: Équations linéaires',
          lessons: 6,
          completed: 4,
          status: 'ongoing' as const,
          topics: ['Équations 1er degré', 'Systèmes', 'Résolution'],
        },
        {
          id: 'ch3',
          title: 'Chapitre 3: Fonctions',
          lessons: 10,
          completed: 0,
          status: 'locked' as const,
          topics: ['Domaine', 'Image', 'Limites', 'Dérivées'],
        },
      ],
    },
    french: {
      name: 'Français',
      icon: '📖',
      description: 'Grammaire, littérature et écriture - Maîtrise la langue',
      color: 'from-purple-100 to-pink-100',
      textColor: 'text-purple-600',
      buttonColor: 'from-purple-500 to-pink-600',
      progress: 68,
      chapters: [
        {
          id: 'ch1',
          title: 'Chapitre 1: Grammaire de base',
          lessons: 7,
          completed: 7,
          status: 'completed' as const,
          topics: ['Conjugaison', 'Accord', 'Temps'],
        },
        {
          id: 'ch2',
          title: 'Chapitre 2: Littérature',
          lessons: 8,
          completed: 6,
          status: 'ongoing' as const,
          topics: ['Analyses', 'Contextes', 'Auteurs'],
        },
      ],
    },
    english: {
      name: 'Anglais',
      icon: '🌐',
      description: 'Vocabulaire, grammaire et prononciation - Deviens fluide',
      color: 'from-green-100 to-emerald-100',
      textColor: 'text-green-600',
      buttonColor: 'from-green-500 to-emerald-600',
      progress: 85,
      chapters: [
        {
          id: 'ch1',
          title: 'Chapitre 1: Essentials',
          lessons: 10,
          completed: 10,
          status: 'completed' as const,
          topics: ['Vocabulaire', 'Présent simple', 'Questions'],
        },
        {
          id: 'ch2',
          title: 'Chapitre 2: Intermediate',
          lessons: 12,
          completed: 10,
          status: 'ongoing' as const,
          topics: ['Past tenses', 'Perfect', 'Conditionals'],
        },
        {
          id: 'ch3',
          title: 'Chapitre 3: Advanced',
          lessons: 8,
          completed: 0,
          status: 'locked' as const,
          topics: ['Reported speech', 'Passive', 'Phrasal verbs'],
        },
      ],
    },
    physics: {
      name: 'Physique',
      icon: '⚛️',
      description: 'Mécanique, électricité et optique - Comprends le monde',
      color: 'from-orange-100 to-red-100',
      textColor: 'text-orange-600',
      buttonColor: 'from-orange-500 to-red-600',
      progress: 100,
      chapters: [
        {
          id: 'ch1',
          title: 'Chapitre 1: Mécanique classique',
          lessons: 8,
          completed: 8,
          status: 'completed' as const,
          topics: ['Forces', 'Énergie', 'Mouvement'],
        },
        {
          id: 'ch2',
          title: 'Chapitre 2: Électricité',
          lessons: 7,
          completed: 7,
          status: 'completed' as const,
          topics: ['Circuit', 'Charge', 'Voltage'],
        },
      ],
    },
  };

  const course = courseData[courseId] || courseData.math;
  const totalLessons = course.chapters.reduce((sum: number, ch: any) => sum + ch.lessons, 0);
  const totalCompleted = course.chapters.reduce((sum: number, ch: any) => sum + ch.completed, 0);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapter(expandedChapter === chapterId ? null : chapterId);
  };

  const toggleLesson = (lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`bg-gradient-to-br ${course.color} rounded-xl p-8 border border-gray-200`}>
        <div className="flex items-start justify-between mb-6">
          <div>
            <span className="text-6xl block mb-4">{course.icon}</span>
            <h1 className={`text-4xl font-bold ${course.textColor} mb-2`}>{course.name}</h1>
            <p className="text-gray-600">{course.description}</p>
          </div>
          <Link
            href="/dashboard/courses"
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
          >
            ← Retour
          </Link>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/50 rounded-lg p-3">
            <p className="text-gray-600 text-xs mb-1">Progression</p>
            <p className={`text-2xl font-bold ${course.textColor}`}>{course.progress}%</p>
          </div>
          <div className="bg-white/50 rounded-lg p-3">
            <p className="text-gray-600 text-xs mb-1">Leçons</p>
            <p className={`text-2xl font-bold ${course.textColor}`}>
              {totalCompleted}/{totalLessons}
            </p>
          </div>
          <div className="bg-white/50 rounded-lg p-3">
            <p className="text-gray-600 text-xs mb-1">Chapitres</p>
            <p className={`text-2xl font-bold ${course.textColor}`}>
              {course.chapters.filter((c: any) => c.status === 'completed').length}/{course.chapters.length}
            </p>
          </div>
        </div>
      </div>

      {/* Chapters List */}
      <div className="space-y-4">
        {course.chapters.map((chapter: any) => (
          <div
            key={chapter.id}
            className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all"
          >
            {/* Chapter Header */}
            <button
              onClick={() => toggleChapter(chapter.id)}
              className="w-full px-6 py-4 flex items-start justify-between hover:bg-gray-50 transition-colors"
              disabled={chapter.status === 'locked'}
            >
              <div className="flex items-start gap-4 flex-1">
                {/* Status Icon */}
                <div className="mt-1">
                  {chapter.status === 'completed' && (
                    <span className="text-2xl">✅</span>
                  )}
                  {chapter.status === 'ongoing' && (
                    <span className="text-2xl">🔄</span>
                  )}
                  {chapter.status === 'locked' && (
                    <span className="text-2xl">🔒</span>
                  )}
                </div>

                {/* Chapter Info */}
                <div className="text-left flex-1">
                  <h3 className="font-bold text-gray-900 text-lg">{chapter.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {chapter.completed}/{chapter.lessons} leçons complétées
                  </p>

                  {/* Topics */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {chapter.topics.map((topic: string, idx: number) => (
                      <span
                        key={idx}
                        className="inline-block text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden max-w-xs">
                      <div
                        className={`h-full bg-gradient-to-r ${course.buttonColor} transition-all`}
                        style={{ width: `${(chapter.completed / chapter.lessons) * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-semibold ${course.textColor}`}>
                      {Math.round((chapter.completed / chapter.lessons) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Expand Icon */}
              <div
                className={`text-xl transition-transform ${
                  expandedChapter === chapter.id ? 'rotate-180' : ''
                }`}
              >
                ▼
              </div>
            </button>

            {/* Expanded Content */}
            {expandedChapter === chapter.id && chapter.status !== 'locked' && (
              <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 space-y-3">
                {Array.from({ length: chapter.lessons }).map((_, idx) => {
                  const lessonId = `${chapter.id}-lesson-${idx + 1}`;
                  const isCompleted = completedLessons.includes(lessonId) || idx < chapter.completed;

                  return (
                    <label
                      key={lessonId}
                      className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:bg-blue-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() => toggleLesson(lessonId)}
                        className="w-5 h-5 rounded border-gray-300 cursor-pointer"
                      />
                      <span className="flex-1 font-medium text-gray-700">
                        Leçon {idx + 1}: {chapter.topics[idx % chapter.topics.length]}
                      </span>
                      {isCompleted && <span className="text-green-600">✓</span>}
                    </label>
                  );
                })}
              </div>
            )}

            {/* Locked Message */}
            {expandedChapter === chapter.id && chapter.status === 'locked' && (
              <div className="border-t border-gray-200 px-6 py-6 bg-gray-50 text-center">
                <p className="text-gray-600 mb-3">🔒 Ce chapitre est verrouillé</p>
                <p className="text-sm text-gray-500">
                  Complète les chapitres précédents pour déverrouiller celui-ci
                </p>
              </div>
            )}

            {/* Action Button */}
            {chapter.status !== 'locked' && (
              <div className="border-t border-gray-200 px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100">
                <button
                  className={`w-full py-3 px-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5`}
                >
                  {chapter.status === 'completed' ? '📖 Réviser ce chapitre' : '▶️ Commencer les leçons'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Motivation Section */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-lg">
        <h3 className="text-2xl font-bold mb-2">Tu progresses bien ! 🌟</h3>
        <p className="text-indigo-100">
          Avec {course.progress}% de progression, tu es sur la bonne voie. Continue ton apprentissage et tu
          maîtriseras bientôt toutes les notions !
        </p>
      </div>
    </div>
  );
}