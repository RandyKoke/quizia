// app/api/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface StudentStats {
  studentId: string;
  totalSessions: number;
  totalScore: number;
  totalMaxScore: number;
  globalPercentage: number;
  totalTimeMinutes: number;
  bySubject: Record<
    string,
    {
      name: string;
      icon: string;
      score: number;
      maxScore: number;
      percentage: number;
      quizCount: number;
      exerciseCount: number;
      lastSessionTime: string;
    }
  >;
  achievements: Array<{
    id: string;
    name: string;
    description: string;
    emoji: string;
    earned: boolean;
    earnedAt?: string;
  }>;
  streak: number;
  lastSessionDate: string;
  weeklyProgress: number;
}

// Mock data - en prod, ce serait une vraie DB
const mockSessions = [
  {
    id: 'sess-001',
    courseId: 'math',
    type: 'quiz',
    score: 7,
    maxScore: 10,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2h ago
    duration: 1200,
  },
  {
    id: 'sess-002',
    courseId: 'french',
    type: 'exercises',
    score: 3,
    maxScore: 5,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(), // 1h ago
    duration: 1800,
  },
  {
    id: 'sess-003',
    courseId: 'english',
    type: 'quiz',
    score: 8,
    maxScore: 10,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3h ago
    duration: 900,
  },
  {
    id: 'sess-004',
    courseId: 'physics',
    type: 'quiz',
    score: 10,
    maxScore: 10,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    duration: 1200,
  },
];

// Achievements disponibles
const allAchievements = [
  {
    id: 'quiz-ace',
    name: 'Quiz Ace',
    description: 'Score de 10/10 en quiz',
    emoji: '🎯',
    condition: (stats: any) => stats.bySubject.physics?.percentage === 100,
  },
  {
    id: 'perfect-score',
    name: 'Perfect Score',
    description: 'Score de 100% en toutes les matières',
    emoji: '⭐',
    condition: (stats: any) => Object.values(stats.bySubject).every((s: any) => s.percentage === 100),
  },
  {
    id: 'exercise-master',
    name: 'Exercise Master',
    description: '20+ exercices réussis',
    emoji: '💪',
    condition: (stats: any) =>
      Object.values(stats.bySubject).reduce((sum: number, s: any) => sum + s.exerciseCount, 0) >= 20,
  },
  {
    id: 'consistent',
    name: 'Consistent Learner',
    description: '7 jours d\'affilée',
    emoji: '🔥',
    condition: (stats: any) => stats.streak >= 7,
  },
  {
    id: 'high-performer',
    name: 'High Performer',
    description: 'Score global > 80%',
    emoji: '🏆',
    condition: (stats: any) => stats.globalPercentage > 80,
  },
  {
    id: 'early-bird',
    name: 'Early Bird',
    description: '10+ sessions complétées',
    emoji: '🌅',
    condition: (stats: any) => stats.totalSessions >= 10,
  },
];

// Calcule les stats à partir des sessions
const calculateStats = (sessions: any[]): StudentStats => {
  const subjectStats: Record<string, any> = {
    math: {
      name: 'Mathématiques',
      icon: '📐',
      score: 0,
      maxScore: 0,
      quizCount: 0,
      exerciseCount: 0,
      lastSessionTime: '',
    },
    french: {
      name: 'Français',
      icon: '📖',
      score: 0,
      maxScore: 0,
      quizCount: 0,
      exerciseCount: 0,
      lastSessionTime: '',
    },
    english: {
      name: 'Anglais',
      icon: '🌐',
      score: 0,
      maxScore: 0,
      quizCount: 0,
      exerciseCount: 0,
      lastSessionTime: '',
    },
    physics: {
      name: 'Physique',
      icon: '⚛️',
      score: 0,
      maxScore: 0,
      quizCount: 0,
      exerciseCount: 0,
      lastSessionTime: '',
    },
  };

  let totalScore = 0;
  let totalMaxScore = 0;
  let totalTimeMinutes = 0;

  // Agrège les données
  sessions.forEach((session) => {
    if (subjectStats[session.courseId]) {
      subjectStats[session.courseId].score += session.score;
      subjectStats[session.courseId].maxScore += session.maxScore;
      subjectStats[session.courseId].lastSessionTime = session.timestamp;

      if (session.type === 'quiz') {
        subjectStats[session.courseId].quizCount += 1;
      } else if (session.type === 'exercises') {
        subjectStats[session.courseId].exerciseCount += 1;
      }

      totalScore += session.score;
      totalMaxScore += session.maxScore;
      totalTimeMinutes += session.duration / 60;
    }
  });

  // Calcule les pourcentages
  Object.keys(subjectStats).forEach((key) => {
    if (subjectStats[key].maxScore > 0) {
      subjectStats[key].percentage = Math.round(
        (subjectStats[key].score / subjectStats[key].maxScore) * 100
      );
    } else {
      subjectStats[key].percentage = 0;
    }
  });

  const globalPercentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;

  // Calcule le streak (jours d'affilée)
  let streak = 0;
  if (sessions.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let currentDate = new Date(today);

    for (let i = 0; i < 365; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const hasSessionToday = sessions.some(
        (s) => s.timestamp.split('T')[0] === dateStr
      );

      if (hasSessionToday) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calcule la progression semaine
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const sessionsThisWeek = sessions.filter(
    (s) => new Date(s.timestamp) > oneWeekAgo
  );
  const weeklyProgress =
    sessionsThisWeek.length > 0
      ? Math.round(
          (sessionsThisWeek.reduce((sum, s) => sum + (s.score / s.maxScore) * 100, 0) /
            sessionsThisWeek.length -
            globalPercentage) /
            100 * 10
        ) || 0
      : 0;

  return {
    studentId: 'user-001',
    totalSessions: sessions.length,
    totalScore,
    totalMaxScore,
    globalPercentage,
    totalTimeMinutes: Math.round(totalTimeMinutes),
    bySubject: subjectStats,
    achievements: [],
    streak,
    lastSessionDate: sessions.length > 0 ? sessions[0].timestamp : new Date().toISOString(),
    weeklyProgress,
  };
};

// Calcule les achievements
const calculateAchievements = (stats: StudentStats) => {
  return allAchievements.map((achievement) => ({
    id: achievement.id,
    name: achievement.name,
    description: achievement.description,
    emoji: achievement.emoji,
    earned: achievement.condition(stats),
  }));
};

export async function GET(request: NextRequest) {
  try {
    // En prod, récupérer from DB avec studentId from auth
    const studentId = request.nextUrl.searchParams.get('studentId') || 'user-001';

    // Calcule les stats
    const baseStats = calculateStats(mockSessions);

    // Ajoute les achievements
    baseStats.achievements = calculateAchievements(baseStats);

    return NextResponse.json(baseStats);
  } catch (error) {
    console.error(' Erreur GET stats:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des stats' },
      { status: 500 }
    );
  }
}
