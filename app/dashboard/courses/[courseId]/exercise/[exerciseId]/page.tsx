'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface Exercise {
  id: string;
  title: string;
  problem: string;
  hints: string[];
  topics: string[];
  difficulty: string;
  courseId: string;
  chapterId: string;
  expectedAnswer?: string;
}

interface CourseData {
  name: string;
  icon: string;
  color: string;
  textColor: string;
  buttonColor: string;
  progress: number;
}

// Données des matières
const courseData: Record<string, CourseData> = {
  math: {
    name: 'Mathématiques',
    icon: '📐',
    color: 'from-blue-100 to-cyan-100',
    textColor: 'text-blue-600',
    buttonColor: 'from-blue-500 to-cyan-600',
    progress: 72,
  },
  french: {
    name: 'Français',
    icon: '📖',
    color: 'from-purple-100 to-pink-100',
    textColor: 'text-purple-600',
    buttonColor: 'from-purple-500 to-pink-600',
    progress: 68,
  },
  english: {
    name: 'Anglais',
    icon: '🌐',
    color: 'from-green-100 to-emerald-100',
    textColor: 'text-green-600',
    buttonColor: 'from-green-500 to-emerald-600',
    progress: 85,
  },
  physics: {
    name: 'Physique',
    icon: '⚛️',
    color: 'from-orange-100 to-red-100',
    textColor: 'text-orange-600',
    buttonColor: 'from-orange-500 to-red-600',
    progress: 100,
  },
};

const getDifficultyEmoji = (difficulty: string): string => {
  const emojis: Record<string, string> = {
    facile: '⭐',
    moyen: '⭐⭐',
    difficile: '⭐⭐⭐',
    'très difficile': '⭐⭐⭐⭐',
  };
  return emojis[difficulty] || '⭐';
};

export default function ExerciseDetailPage() {
  const params = useParams();
  const courseId = (params.courseId as string) || 'math';
  const exerciseId = (params.exerciseId as string) || '';
  const course = courseData[courseId] || courseData.math;

  // États
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loadingExercise, setLoadingExercise] = useState(true);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [streamingFeedback, setStreamingFeedback] = useState('');
  const [attempts, setAttempts] = useState<Array<{ answer: string; isCorrect: boolean; feedback: string; tips: string }>>([]);
  const [currentAttempt, setCurrentAttempt] = useState(0);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [error, setError] = useState('');

  // Charge l'exercice
  useEffect(() => {
    const fetchExercise = async () => {
      try {
        const response = await fetch(`/api/exercises/${exerciseId}`);
        if (!response.ok) throw new Error('Exercice non trouvé');

        const data = await response.json();
        setExercise(data);
        setStreamingText(data.problem);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        console.error('❌ Erreur fetch exercise:', err);
      } finally {
        setLoadingExercise(false);
      }
    };

    if (exerciseId) {
      fetchExercise();
    }
  }, [exerciseId]);

  // Soumet une réponse
  const submitAnswer = async () => {
    if (!studentAnswer.trim() || !exercise) {
      setError('Veuillez écrire une réponse');
      return;
    }

    setLoadingEvaluation(true);
    setStreamingFeedback('');
    setError('');

    try {
      const response = await fetch('/api/exercises/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exerciseId,
          studentAnswer,
          courseId,
          attemptNumber: currentAttempt + 1,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors de l\'évaluation');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Pas de reader disponible');

      let fullFeedback = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = new TextDecoder().decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const parsed = JSON.parse(data);

              if (parsed.type === 'token' && !parsed.done) {
                setStreamingFeedback((prev) => prev + parsed.token);
              } else if (parsed.type === 'evaluation' && parsed.done) {
                const isCorrect = parsed.data.isCorrect;

                setAttempts((prev) => [
                  ...prev,
                  {
                    answer: studentAnswer,
                    isCorrect,
                    feedback: parsed.data.feedback,
                    tips: parsed.data.tips,
                  },
                ]);

                setCurrentAttempt((prev) => prev + 1);
                setStudentAnswer('');
                setShowHints(false);

                // Après 3 essais, montre la correction
                if (currentAttempt + 1 >= 3) {
                  setShowCorrection(true);
                }
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      console.error('❌ Erreur submit:', err);
    } finally {
      setLoadingEvaluation(false);
    }
  };

  // Reset exercice
  const resetExercise = () => {
    setStudentAnswer('');
    setAttempts([]);
    setCurrentAttempt(0);
    setShowHints(false);
    setShowCorrection(false);
    setStreamingFeedback('');
  };

  // Loading
  if (loadingExercise) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <div className="animate-spin text-4xl">⏳</div>
          <p className="text-gray-600 font-semibold">Chargement de l'exercice...</p>
        </div>
      </div>
    );
  }

  // Error
  if (!exercise) {
    return (
      <div className="bg-red-50 rounded-xl p-6 border border-red-200">
        <p className="text-red-700 font-semibold">{error || 'Exercice non trouvé'}</p>
        <Link href={`/dashboard/courses/${courseId}`} className="text-blue-600 hover:underline mt-2 block">
          ← Retour au cours
        </Link>
      </div>
    );
  }

  const lastAttempt = attempts[attempts.length - 1];
  const hasSucceeded = attempts.some((a) => a.isCorrect);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`bg-gradient-to-br ${course.color} rounded-xl p-6 border border-gray-200`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className={`text-3xl font-bold ${course.textColor} mb-2`}>{exercise.title}</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-gray-600">{getDifficultyEmoji(exercise.difficulty)}</span>
              <span className="text-sm text-gray-600">Tentative {currentAttempt + 1}</span>
            </div>
          </div>
          <Link
            href={`/dashboard/courses/${courseId}`}
            className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
          >
            ← Retour
          </Link>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl p-8 border border-gray-200 space-y-6">
        {/* Problem */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">ÉNONCÉ</h2>
          <p className="text-lg text-gray-900 leading-relaxed whitespace-pre-wrap">{exercise.problem}</p>
        </div>

        {/* Topics */}
        {exercise.topics && exercise.topics.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {exercise.topics.map((topic, idx) => (
              <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                {topic}
              </span>
            ))}
          </div>
        )}

        {/* Attempts History */}
        {attempts.length > 0 && (
          <div className="border-t border-gray-200 pt-4 space-y-3">
            <h3 className="font-bold text-gray-900">📋 Historique des tentatives</h3>
            {attempts.map((attempt, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border ${
                  attempt.isCorrect
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">
                      {attempt.isCorrect ? '✅ Tentative ' : '❌ Tentative '}
                      {idx + 1}
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      <strong>Réponse :</strong> {attempt.answer}
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Feedback :</strong> {attempt.feedback}
                    </p>
                    {attempt.tips && !attempt.isCorrect && (
                      <p className="text-sm text-gray-700">
                        <strong>💡 Conseil :</strong> {attempt.tips}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Feedback actuel */}
        {streamingFeedback && (
          <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
            <h3 className="font-semibold text-gray-900 mb-2">
              {lastAttempt?.isCorrect ? '✅ Excellent !' : '❌ À revoir'}
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">{streamingFeedback}</p>
            {streamingFeedback && (
              <div className="animate-pulse h-2 w-1/4 bg-gray-300 rounded mt-2" />
            )}
          </div>
        )}

        {/* Correction complète (après 3 essais ou sur demande) */}
        {showCorrection && (
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg p-6 border-2 border-emerald-200 space-y-3">
            <h3 className="font-bold text-gray-900 text-lg">🎓 CORRECTION COMPLÈTE</h3>
            <div className="bg-white rounded p-4 border border-emerald-200">
              <p className="font-semibold text-gray-900 mb-2">Réponse correcte :</p>
              <p className="text-lg text-emerald-700 font-bold bg-emerald-50 p-3 rounded">
                {exercise.expectedAnswer || 'À déterminer selon ton travail'}
              </p>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Comprends bien cette réponse et refais l'exercice pour bien l'assimiler. La pratique régulière est la clé du succès !
            </p>
          </div>
        )}

        {/* Input Section */}
        {!hasSucceeded && currentAttempt < 3 && (
          <div className="border-t border-gray-200 pt-6 space-y-3">
            <label className="block">
              <span className="text-sm font-semibold text-gray-700 mb-2 block">Ta réponse :</span>
              <textarea
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Écris ta réponse ici..."
                className="w-full p-4 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none resize-none"
                rows={4}
                disabled={loadingEvaluation}
              />
            </label>

            {/* Hints Button */}
            {exercise.hints && exercise.hints.length > 0 && (
              <button
                onClick={() => setShowHints(!showHints)}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                disabled={loadingEvaluation}
              >
                💡 {showHints ? 'Cacher les indices' : 'Voir les indices'}
              </button>
            )}

            {/* Hints Display */}
            {showHints && exercise.hints && exercise.hints.length > 0 && (
              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 space-y-2">
                <p className="font-semibold text-gray-900 text-sm">Indices :</p>
                {exercise.hints.map((hint, idx) => (
                  <p key={idx} className="text-sm text-gray-700">
                    💡 {hint}
                  </p>
                ))}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={submitAnswer}
                disabled={!studentAnswer.trim() || loadingEvaluation}
                className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${
                  !studentAnswer.trim()
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : `bg-gradient-to-r ${course.buttonColor} text-white hover:shadow-lg`
                }`}
              >
                {loadingEvaluation ? '⏳ Évaluation...' : '✓ Soumettre ma réponse'}
              </button>
            </div>
          </div>
        )}

        {/* Success State */}
        {hasSucceeded && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border-2 border-green-200 text-center space-y-4">
            <p className="text-3xl">🎉</p>
            <h3 className="font-bold text-2xl text-green-700">Excellent !</h3>
            <p className="text-gray-700">Tu as réussi cet exercice ! Bien joué ! 💪</p>
            <div className="flex gap-3 justify-center pt-4">
              <button
                onClick={resetExercise}
                className={`px-6 py-2 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all`}
              >
                🔄 Réessayer
              </button>
              <Link
                href={`/dashboard/courses/${courseId}`}
                className={`px-6 py-2 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all text-center`}
              >
                ← Retour
              </Link>
            </div>
          </div>
        )}

        {/* Max Attempts Reached */}
        {currentAttempt >= 3 && !hasSucceeded && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border-2 border-blue-200 text-center space-y-4">
            <p className="text-3xl">📚</p>
            <h3 className="font-bold text-lg text-blue-700">Tu as atteint le nombre maximum de tentatives</h3>
            <p className="text-gray-700">Voici la bonne réponse pour apprendre :</p>
            <div className="bg-white rounded p-4 border border-blue-200 mt-4">
              <p className="font-semibold text-gray-900 mb-2">Réponse correcte :</p>
              <p className="text-lg text-blue-700 font-bold">{exercise.expectedAnswer || 'Non disponible'}</p>
            </div>
            <div className="flex gap-3 justify-center pt-4">
              <button
                onClick={resetExercise}
                className={`px-6 py-2 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all`}
              >
                🔄 Réessayer
              </button>
              <Link
                href={`/dashboard/courses/${courseId}`}
                className={`px-6 py-2 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all text-center`}
              >
                ← Retour
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <p className="text-2xl font-bold text-gray-900">{currentAttempt}</p>
          <p className="text-xs text-gray-600 mt-1">Tentatives</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <p className="text-2xl font-bold text-green-600">{attempts.filter((a) => a.isCorrect).length}</p>
          <p className="text-xs text-gray-600 mt-1">Réussies</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200 text-center">
          <p className="text-2xl font-bold text-orange-600">{attempts.filter((a) => !a.isCorrect).length}</p>
          <p className="text-xs text-gray-600 mt-1">Échouées</p>
        </div>
      </div>
    </div>
  );
}
