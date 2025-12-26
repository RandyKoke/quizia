'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  level: string;
  courseId: string;
  chapterId: string;
}

interface QuizAnswer {
  questionId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  options: string[];
  isCorrect: boolean;
  explanation: string;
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

// Données des matières (même structure que course detail page)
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

const getLevelLabel = (level: string): string => {
  const labels: Record<string, string> = {
    novice: 'Novice ⭐',
    beginner: 'Débutant ⭐⭐',
    intermediate: 'Intermédiaire ⭐⭐⭐',
    confirmed: 'Confirmé ⭐⭐⭐⭐',
    advanced: 'Avancé ⭐⭐⭐⭐⭐',
    expert: 'Expert ⭐⭐⭐⭐⭐⭐',
  };
  return labels[level] || 'Novice';
};

export default function QuizPage() {
  const params = useParams();
  const courseId = (params.courseId as string) || 'math';
  const course = courseData[courseId] || courseData.math;
  const level = getLevelFromProgress(course.progress);

  // États
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [streamingExplanation, setStreamingExplanation] = useState('');
  const [quizComplete, setQuizComplete] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState('');

  // Fetch une question
  const fetchQuestion = async (questionNumber: number) => {
    setLoadingQuestion(true);
    setStreamingText('');
    setSelectedOption(null);
    setError('');

    try {
      const chapter = course.chapters[0];
      const response = await fetch('/api/quiz/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          chapterId: chapter.id,
          level,
          questionNumber,
          totalQuestions: 10,
          topics: chapter.topics,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors du chargement de la question');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Pas de reader disponible');

      let fullQuestion = '';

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
              } else if (parsed.type === 'question' && parsed.done) {
                fullQuestion = parsed.data.question;
                setQuestions((prev) => [...prev, parsed.data]);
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
      console.error(' Erreur fetch question:', err);
    } finally {
      setLoadingQuestion(false);
    }
  };

  // Évalue la réponse
  const evaluateAnswer = async () => {
    if (selectedOption === null) return;

    setLoadingEvaluation(true);
    setStreamingExplanation('');

    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return;

    try {
      const response = await fetch('/api/quiz/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQuestion.question,
          userAnswer: currentQuestion.options[selectedOption],
          correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
          correctIndex: currentQuestion.correctIndex,
          options: currentQuestion.options,
          level,
          courseId,
        }),
      });

      if (!response.ok) throw new Error('Erreur lors de l\'évaluation');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Pas de reader disponible');

      let fullExplanation = '';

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
                setStreamingExplanation((prev) => prev + parsed.token);
              } else if (parsed.type === 'evaluation' && parsed.done) {
                const isCorrect = parsed.data.isCorrect;
                const points = isCorrect ? 1 : 0;

                setAnswers((prev) => [
                  ...prev,
                  {
                    questionId: currentQuestion.id,
                    question: currentQuestion.question,
                    userAnswer: currentQuestion.options[selectedOption],
                    correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
                    options: currentQuestion.options,
                    isCorrect,
                    explanation: parsed.data.explanation,
                    score: points,
                  },
                ]);

                setScore((prev) => prev + points);

                // Attendre 2 secondes avant de passer à la question suivante
                setTimeout(() => {
                  if (currentQuestionIndex + 1 >= 10) {
                    setQuizComplete(true);
                  } else {
                    setCurrentQuestionIndex((prev) => prev + 1);
                    fetchQuestion(currentQuestionIndex + 2);
                  }
                }, 2000);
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

  // Démarre le quiz
  const startQuiz = () => {
    setQuizStarted(true);
    setQuestions([]);
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    fetchQuestion(1);
  };

  // Reset quiz
  const resetQuiz = () => {
    setQuizStarted(false);
    setQuizComplete(false);
    setQuestions([]);
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedOption(null);
    setStreamingText('');
    setStreamingExplanation('');
  };

  // Page d'accueil du quiz
  if (!quizStarted) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-8 border border-gray-200`}>
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className="text-6xl block mb-4">{course.icon}</span>
              <h1 className={`text-4xl font-bold ${course.textColor} mb-2`}>Quiz: {course.name}</h1>
              <p className="text-gray-600">Teste tes connaissances avec ce quiz adaptatif</p>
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
              <p className={`text-lg font-bold ${course.textColor}`}>{getLevelLabel(level)}</p>
            </div>
            <div className="bg-white/50 rounded-lg p-3">
              <p className="text-gray-600 text-xs mb-1">Durée estimée</p>
              <p className={`text-lg font-bold ${course.textColor}`}>~15 minutes</p>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">❓</div>
            <h3 className="font-bold text-gray-900 mb-1">10 Questions</h3>
            <p className="text-sm text-gray-600">À choix multiples adaptées à ton niveau</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">⚡</div>
            <h3 className="font-bold text-gray-900 mb-1">Feedback Instantané</h3>
            <p className="text-sm text-gray-600">Explications claires avec calculs détaillés</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="text-3xl mb-2">📈</div>
            <h3 className="font-bold text-gray-900 mb-1">Progression Suivie</h3>
            <p className="text-sm text-gray-600">Tes réponses améliore tes stats</p>
          </div>
        </div>

        {/* Start Button */}
        <div className="flex justify-center pt-6">
          <button
            onClick={startQuiz}
            className={`px-8 py-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold text-lg hover:shadow-lg transition-all transform hover:-translate-y-1`}
          >
            🚀 Commencer le Quiz
          </button>
        </div>
      </div>
    );
  }

  // Quiz en cours
  if (!quizComplete && questions.length > 0) {
    const currentQuestion = questions[currentQuestionIndex];
    const progressPercent = ((currentQuestionIndex + 1) / 10) * 100;
    const isAnswered = answers.some((a) => a.questionId === currentQuestion.id);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-6 border border-gray-200`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-2xl font-bold ${course.textColor}`}>
              Question {currentQuestionIndex + 1}/10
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

        {/* Question Card */}
        <div className="bg-white rounded-xl p-8 border border-gray-200 space-y-6">
          {/* Question */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {streamingText || currentQuestion.question}
            </h3>
            {streamingText && streamingText !== currentQuestion.question && (
              <div className="animate-pulse h-2 w-1/4 bg-gray-300 rounded mt-2" />
            )}
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (!isAnswered) setSelectedOption(idx);
                }}
                disabled={isAnswered || loadingEvaluation}
                className={`w-full p-4 rounded-lg border-2 text-left font-medium transition-all ${
                  selectedOption === idx
                    ? `border-blue-500 bg-blue-50 text-gray-900`
                    : isAnswered && idx === currentQuestion.correctIndex
                      ? `border-green-500 bg-green-50 text-gray-900`
                      : isAnswered && idx === selectedOption && selectedOption !== currentQuestion.correctIndex
                        ? `border-red-500 bg-red-50 text-gray-900`
                        : `border-gray-200 hover:border-gray-400 text-gray-700 hover:bg-gray-50`
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center text-sm font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                  {isAnswered && idx === currentQuestion.correctIndex && <span className="text-green-600 ml-auto">✅</span>}
                  {isAnswered && idx === selectedOption && idx !== currentQuestion.correctIndex && (
                    <span className="text-red-600 ml-auto">❌</span>
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* Evaluation */}
          {isAnswered && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200 space-y-3">
              <p className="font-bold text-gray-900">
                {answers[answers.length - 1]?.isCorrect ? '✅ Bravo !' : '❌ Incorrect'}
              </p>
              <div className="text-sm text-gray-700 leading-relaxed">
                {streamingExplanation || <div className="animate-pulse h-4 bg-gray-300 rounded w-3/4" />}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={evaluateAnswer}
              disabled={selectedOption === null || isAnswered || loadingEvaluation}
              className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${
                selectedOption === null || isAnswered
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : `bg-gradient-to-r ${course.buttonColor} text-white hover:shadow-lg`
              }`}
            >
              {loadingEvaluation ? '⏳ Évaluation...' : '✓ Soumettre'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Quiz complete - Résumé
  if (quizComplete) {
    const percentage = (score / 10) * 100;
    let feedback = '';
    if (percentage === 100) feedback = 'Parfait ! Tu maîtrises complètement ce sujet ! 🌟';
    else if (percentage >= 80) feedback = 'Excellent travail ! Tu as bien progressé ! 🎉';
    else if (percentage >= 60) feedback = 'Bon effort ! Continue ta pratique. 💪';
    else if (percentage >= 40) feedback = 'À travailler. Relis tes notes et réessaie ! 📚';
    else feedback = 'Recommence. Demande de l\'aide si nécessaire. 🤝';

    return (
      <div className="space-y-6">
        {/* Score Card */}
        <div className={`bg-gradient-to-br ${course.color} rounded-xl p-8 border border-gray-200 text-center`}>
          <h1 className={`text-5xl font-bold ${course.textColor} mb-2`}>{score}/10</h1>
          <p className="text-gray-600 text-xl mb-4">{percentage.toFixed(0)}%</p>
          <p className="text-gray-700 text-lg font-semibold">{feedback}</p>
        </div>

        {/* Résumé des réponses */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Détail des réponses</h2>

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
                  <p className="font-bold text-gray-900">Q{idx + 1}: {answer.question}</p>
                  <p className={`text-sm font-semibold mt-1 ${answer.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {answer.isCorrect ? 'Correct' : 'Incorrect'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 space-y-2 text-sm">
                <div>
                  <p className="text-gray-600">
                    <strong>Ta réponse :</strong> {answer.userAnswer}
                  </p>
                </div>
                {!answer.isCorrect && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Bonne réponse :</strong> {answer.correctAnswer}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-gray-600 font-semibold mb-1">Explication :</p>
                  <p className="text-gray-700 leading-relaxed">{answer.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-6">
          <button
            onClick={resetQuiz}
            className={`flex-1 py-3 px-4 bg-gradient-to-r ${course.buttonColor} text-white rounded-lg font-bold hover:shadow-lg transition-all`}
          >
            🔄 Refaire le Quiz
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
        <p className="text-gray-600 font-semibold">Chargement du quiz...</p>
      </div>
    </div>
  );
}
