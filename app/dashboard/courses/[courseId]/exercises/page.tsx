'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface Exercise {
  id: string;
  title: string;
  problem: string;
  expectedAnswer: string;
  hints: string[];
  topics: string[];
  difficulty: string;
  exerciseNumber: number;
  courseId: string;
  chapterId: string;
  level: string;
}

interface ExerciseAnswer {
  exerciseId: string;
  exerciseNumber: number;
  problem: string;
  studentAnswer: string;
  expectedAnswer: string;
  isCorrect: boolean;
  feedback: string;
  correction: string;
  tips: string;
  score: number;
}

interface CourseData {
  name: string;
  icon: string;
  color: string;
  textColor: string;
  buttonColor: string;
  progress: number;
  chapters: Array<{ id: string; title: string; topics: string[] }>;
}

// Données des matières (même que quiz page)
const courseData: Record<string, CourseData> = {
  math: {
    name: 'Mathématiques',
    icon: '📐',
    color: 'from-blue-100 to-cyan-100',
    textColor: 'text-blue-600',
    buttonColor: 'from-blue-500 to-cyan-600',
    progress: 72,
    chapters: [
      { id: 'ch1', title: 'Nombres réels', topics: ['Entiers', 'Rationnels', 'Irrationnels'] },
      { id: 'ch2', title: 'Équations linéaires', topics: ['Équations 1er degré', 'Systèmes', 'Résolution'] },
    ],
  },
  french: {
    name: 'Français',
    icon: '📖',
    color: 'from-purple-100 to-pink-100',
    textColor: 'text-purple-600',
    buttonColor: 'from-purple-500 to-pink-600',
    progress: 68,
    chapters: [
      { id: 'ch1', title: 'Grammaire de base', topics: ['Conjugaison', 'Accord', 'Temps'] },
      { id: 'ch2', title: 'Littérature', topics: ['Analyses', 'Contextes', 'Auteurs'] },
    ],
  },
  english: {
    name: 'Anglais',
    icon: '🌐',
    color: 'from-green-100 to-emerald-100',
    textColor: 'text-green-600',
    buttonColor: 'from-green-500 to-emerald-600',
    progress: 85,
    chapters: [
      { id: 'ch1', title: 'Essentials', topics: ['Vocabulaire', 'Présent simple', 'Questions'] },
      { id: 'ch2', title: 'Intermediate', topics: ['Past tenses', 'Perfect', 'Conditionals'] },
    ],
  },
  physics: {
    name: 'Physique',
    icon: '⚛️',
    color: 'from-orange-100 to-red-100',
    textColor: 'text-orange-600',
    buttonColor: 'from-orange-500 to-red-600',
    progress: 100,
    chapters: [
      { id: 'ch1', title: 'Mécanique classique', topics: ['Forces', 'Énergie', 'Mouvement'] },
      { id: 'ch2', title: 'Électricité', topics: ['Circuit', 'Charge', 'Voltage'] },
    ],
  },
};

// Calcule le niveau en fonction de la progression
const getLevelFromProgress = (progress: number): string => {
  if (progress < 20) return 'novice';
  if (progress < 40) return 'beginner';
  if (progress < 60) return 'intermediate';
  if (progress < 75) return 'confirmed';
  if (progress < 90) return 'advanced';
  return 'expert';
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

export default function ExercisesPage() {
  const params = useParams();
  const courseId = (params.courseId as string) || 'math';
  const course = courseData[courseId] || courseData.math;
  const level = getLevelFromProgress(course.progress);

  // États
  const [exercisesStarted, setExercisesStarted] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [answers, setAnswers] = useState<ExerciseAnswer[]>([]);
  const [loadingExercise, setLoadingExercise] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [streamingCorrection, setStreamingCorrection] = useState('');
  const [exercisesComplete, setExercisesComplete] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState('');
  const [showHints, setShowHints] = useState(false);

  // Fetch un exercice
  const fetchExercise = async (exerciseNumber: number) => {
    setLoadingExercise(true);
    setStreamingText('');
    setStreamingCorrection('');
    setStudentAnswer('');
    setShowHints(false);
    setError('');

    try {
      const chapter = course.chapters[0];
      const response = await fetch('/api/exercises/generate-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          chapterId: chapter.id,
          level,
          exerciseNumber,
          topics: chapter.topics,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors du chargement de l\'exercice');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Pas de reader disponible');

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
                setStreamingText((prev) => prev + parsed.token);
              } else if (parsed.type === 'exercise' && parsed.done) {
                setExercises((prev) => [...prev, parsed.data]);
                setStreamingText('');
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      console.error(' Erreur fetch exercise:', err);
    } finally {
      setLoadingExercise(false);
    }
  };

  // Évalue la réponse
  const evaluateAnswer = async () => {
    if (!studentAnswer.trim()) {
      setError('Veuillez écrire une réponse avant de soumettre');
      return;
    }

    setLoadingEvaluation(true);
    setStreamingCorrection('');

    const currentExercise = exercises[currentExerciseIndex];
    if (!currentExercise) return;

    try {
      const response = await fetch('/api/exercises/evaluate-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem: currentExercise.problem,
          studentAnswer,
          expectedAnswer: currentExercise.expectedAnswer,
          difficulty: currentExercise.difficulty,
          courseId,
          hints: currentExercise.hints,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors de l\'évaluation');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Pas de reader disponible');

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
                setStreamingCorrection((prev) => prev + parsed.token);
              } else if (parsed.type === 'evaluation' && parsed.done) {
                const isCorrect = parsed.data.isCorrect;
                const points = isCorrect ? 1 : 0;

                setAnswers((prev) => [
                  ...prev,
                  {
                    exerciseId: currentExercise.id,
                    exerciseNumber: currentExerciseIndex + 1,
                    problem: currentExercise.problem,
                    studentAnswer,
                    expectedAnswer: currentExercise.expectedAnswer,
                    isCorrect,
                    feedback: parsed.data.feedback,
                    correction: parsed.data.correction,
                    tips: parsed.data.tips,
                    score: points,
                  },
                ]);

                setScore((prev) => prev + points);

                // Attendre 3 secondes avant de passer à l'exercice suivant
                setTimeout(() => {
                  if (currentExerciseIndex + 1 >= 5) {
                    setExercisesComplete(true);
                  } else {
                    setCurrentExerciseIndex((prev) => prev + 1);
                    fetchExercise(currentExerciseIndex + 2);
                  }
                }, 3000);
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
      console.error(' Erreur evaluate:', err);
    } finally {
      setLoadingEvaluation(false);
    }
  };

  // Démarre les exercices
  const startExercises = () => {
    setExercisesStarted(true);
    setExercises([]);
    setAnswers([]);
    setCurrentExerciseIndex(0);
    setScore(0);
    fetchExercise(1);
  };

  // Reset exercices
  const resetExercises = () => {
    setExercisesStarted(false);
    setExercisesComplete(false);
    setExercises([]);
    setAnswers([]);
    setCurrentExerciseIndex(0);
    setScore(0);
    setStudentAnswer('');
    setStreamingText('');
    setStreamingCorrection('');
    setShowHints(false);
  };

  // Page d'accueil des exercices
  if (!exercisesStarted) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-8 border border-gray-200`}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-6xl block mb-4">💪</span>
              <h1 className={`text-4xl font-bold ${course.textColor} mb-2`}>Exercices: {course.name}</h1>
              <p className="text-gray-600">Entraîne-toi avec des exercices progressifs</p>
            </div>
            <Link
              href={`/dashboard/courses/${courseId}`}
              className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
            >
              ← Retour
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-white/50 rounded-lg p-3">
              <p className="text-gray-600 text-xs mb-1">Niveau détecté</p>
              <p className={`text-lg font-bold ${course.textColor}`}>{level.toUpperCase()}</p>
            </div>
            <div className="bg-white/50 rounded-lg p-3">
              <p className="text-gray-600 text-xs mb-1">Durée estimée</p>
              <p className={`text-lg font-bold ${course.textColor}`}>~30 minutes</p>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">🎯</div>
            <h3 className="font-bold text-gray-900 mb-1">5 Exercices</h3>
            <p className="text-sm text-gray-600">Progression: Facile → Difficile</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">✍️</div>
            <h3 className="font-bold text-gray-900 mb-1">Réponses Libres</h3>
            <p className="text-sm text-gray-600">Écris vraiment tes réponses</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">📝</div>
            <h3 className="font-bold text-gray-900 mb-1">Corrections Détaillées</h3>
            <p className="text-sm text-gray-600">Comprends comment faire</p>
          </div>
        </div>

        {/* Start Button */}
        <div className="flex justify-center pt-6">
          <button
            onClick={startExercises}
            className={`px-8 py-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold text-lg hover:shadow-lg transition-all transform hover:-translate-y-1`}
          >
            💪 Commencer les Exercices
          </button>
        </div>
      </div>
    );
  }

  // Exercices en cours
  if (!exercisesComplete && exercises.length > 0) {
    const currentExercise = exercises[currentExerciseIndex];
    const progressPercent = ((currentExerciseIndex + 1) / 5) * 100;
    const isAnswered = answers.some((a) => a.exerciseId === currentExercise.id);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-6 border border-gray-200`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-2xl font-bold ${course.textColor}`}>
              Exercice {currentExerciseIndex + 1}/5
            </h2>
            <Link
              href={`/dashboard/courses/${courseId}`}
              className="px-3 py-1 text-sm bg-white hover:bg-gray-50 text-gray-700 rounded-lg transition-all"
            >
              ← Retour
            </Link>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/50 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${course.buttonColor} transition-all duration-500`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className={`text-sm mt-2 ${course.textColor} font-semibold`}>{Math.round(progressPercent)}%</p>
        </div>

        {/* Exercise Card */}
        <div className="bg-white rounded-xl p-8 border border-gray-200 space-y-6">
          {/* Title & Difficulty */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-2xl font-bold text-gray-900">{currentExercise.title}</h3>
              <span className="text-sm font-semibold text-gray-600">{getDifficultyEmoji(currentExercise.difficulty)}</span>
            </div>
          </div>

          {/* Problem */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
            <p className="text-lg text-gray-900 leading-relaxed">
              {streamingText || currentExercise.problem}
            </p>
            {streamingText && streamingText !== currentExercise.problem && (
              <div className="animate-pulse h-3 w-1/4 bg-gray-300 rounded mt-3" />
            )}
          </div>

          {/* Topics */}
          {currentExercise.topics && currentExercise.topics.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {currentExercise.topics.map((topic, idx) => (
                <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                  {topic}
                </span>
              ))}
            </div>
          )}

          {/* Student Answer Input */}
          {!isAnswered && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-semibold text-gray-700 mb-2 block">Ta réponse :</span>
                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Écris ta réponse complète ici..."
                  className="w-full p-4 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none resize-none"
                  rows={4}
                  disabled={loadingEvaluation}
                />
              </label>

              {/* Hints Button */}
              <button
                onClick={() => setShowHints(!showHints)}
                className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
              >
                💡 {showHints ? 'Cacher les indices' : 'Voir les indices'}
              </button>

              {showHints && currentExercise.hints && currentExercise.hints.length > 0 && (
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 space-y-2">
                  <p className="font-semibold text-gray-900 text-sm">Indices :</p>
                  {currentExercise.hints.map((hint, idx) => (
                    <p key={idx} className="text-sm text-gray-700">
                      • {hint}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Correction */}
          {isAnswered && (
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-6 border border-indigo-200 space-y-3">
              <p className="font-bold text-gray-900">
                {answers[answers.length - 1]?.isCorrect ? '✅ Excellent !' : '❌ À revoir'}
              </p>
              <p className="text-sm text-gray-700">{answers[answers.length - 1]?.feedback}</p>
              <div className="border-t border-indigo-300 pt-3">
                <p className="text-xs font-semibold text-gray-600 mb-2">CORRECTION DÉTAILLÉE :</p>
                <div className="text-sm text-gray-700 leading-relaxed bg-white rounded p-3">
                  {streamingCorrection || <div className="animate-pulse h-4 bg-gray-300 rounded w-3/4" />}
                </div>
              </div>
              {answers[answers.length - 1]?.tips && (
                <div className="border-t border-indigo-300 pt-3">
                  <p className="text-xs font-semibold text-gray-600">💡 CONSEIL :</p>
                  <p className="text-sm text-gray-700 mt-1">{answers[answers.length - 1]?.tips}</p>
                </div>
              )}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Action Button */}
          {!isAnswered && (
            <button
              onClick={evaluateAnswer}
              disabled={!studentAnswer.trim() || loadingEvaluation}
              className={`w-full py-3 px-4 rounded-lg font-bold transition-all ${
                !studentAnswer.trim()
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : `bg-gradient-to-r ${course.buttonColor} text-white hover:shadow-lg`
              }`}
            >
              {loadingEvaluation ? '⏳ Évaluation...' : '✓ Soumettre ma réponse'}
            </button>
          )}
        </div>

        {isAnswered && (
          <p className="text-center text-sm text-gray-500">
            ⏭️ Passage à l'exercice suivant dans 3 secondes...
          </p>
        )}
      </div>
    );
  }

  // Exercices complete - Résumé
  if (exercisesComplete) {
    const percentage = (score / 5) * 100;
    let feedback = '';
    if (percentage === 100) feedback = 'Parfait ! Tu maîtrises complètement ces exercices ! 🌟';
    else if (percentage >= 80) feedback = 'Excellent ! Tu as bien compris ! 🎉';
    else if (percentage >= 60) feedback = 'Bon travail ! Continue ta pratique. 💪';
    else if (percentage >= 40) feedback = 'À travailler. Relis les corrections ! 📚';
    else feedback = 'Continue tes efforts. Tu progresseras ! 🤝';

    return (
      <div className="space-y-6">
        {/* Score Card */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-8 border border-gray-200 text-center`}>
          <h1 className={`text-5xl font-bold ${course.textColor} mb-2`}>{score}/5</h1>
          <p className="text-gray-600 text-xl mb-4">{percentage.toFixed(0)}%</p>
          <p className="text-gray-700 text-lg font-semibold">{feedback}</p>
        </div>

        {/* Résumé des exercices */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Détail des exercices</h2>

          {answers.map((answer, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-6 border-2 ${
                answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                <span className={`text-2xl ${answer.isCorrect ? '✅' : '❌'}`} />
                <div className="flex-1">
                  <p className="font-bold text-gray-900">Exercice {answer.exerciseNumber}/5: {answer.problem}</p>
                  <p className={`text-sm font-semibold mt-1 ${answer.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {answer.isCorrect ? 'Correct' : 'Incorrect'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                <div>
                  <p className="text-gray-600">
                    <strong>Ta réponse :</strong> {answer.studentAnswer}
                  </p>
                </div>
                {!answer.isCorrect && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Réponse attendue :</strong> {answer.expectedAnswer}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-gray-600 font-semibold mb-1">Feedback :</p>
                  <p className="text-gray-700">{answer.feedback}</p>
                </div>
                <div>
                  <p className="text-gray-600 font-semibold mb-1">Correction détaillée :</p>
                  <p className="text-gray-700 leading-relaxed">{answer.correction}</p>
                </div>
                {answer.tips && (
                  <div>
                    <p className="text-gray-600 font-semibold mb-1">💡 Conseil :</p>
                    <p className="text-gray-700">{answer.tips}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-6">
          <button
            onClick={resetExercises}
            className={`flex-1 py-3 px-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all`}
          >
            🔄 Refaire les Exercices
          </button>
          <Link
            href={`/dashboard/courses/${courseId}`}
            className={`flex-1 py-3 px-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all text-center`}
          >
            ← Retour au cours
          </Link>
        </div>
      </div>
    );
  }

  // Loading
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center space-y-4">
        <div className="animate-spin text-4xl">⏳</div>
        <p className="text-gray-600 font-semibold">Chargement des exercices...</p>
      </div>
    </div>
  );
}
