// lib/types.ts

/**
 * Types partagés pour toute l'application
 */

export type CourseStatus = 'completed' | 'ongoing' | 'locked';
export type DifficultyLevel = 'facile' | 'moyen' | 'difficile' | 'très difficile';
export type BadgeType = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'gray';
export type ColorVariant = 'blue' | 'green' | 'red' | 'orange' | 'purple';

export interface Course {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  textColor: string;
  buttonColor: string;
  progress: number;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: number;
  completed: number;
  status: CourseStatus;
  topics: string[];
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  questions: Question[];
  timeLimit?: number;
  difficulty: DifficultyLevel;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Exercise {
  id: string;
  courseId: string;
  chapterId: string;
  title: string;
  problem: string;
  hints: string[];
  topics: string[];
  difficulty: DifficultyLevel;
  expectedAnswer?: string;
}

export interface StudentStats {
  studentId: string;
  totalSessions: number;
  totalScore: number;
  totalMaxScore: number;
  globalPercentage: number;
  bySubject: Record<string, SubjectStat>;
  achievements: Achievement[];
  streak: number;
}

export interface SubjectStat {
  name: string;
  icon: string;
  score: number;
  maxScore: number;
  percentage: number;
  quizCount: number;
  exerciseCount: number;
  lastSessionTime: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  earned: boolean;
  earnedAt?: string;
}

export interface FormError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
