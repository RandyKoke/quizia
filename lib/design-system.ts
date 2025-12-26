// lib/design-system.ts

/**
 * Design System - Tokens unifiés
 */

export const DESIGN_SYSTEM = {
  // Couleurs
  colors: {
    primary: '#2158E5',
    primaryLight: '#3B82F6',
    primaryDark: '#1E40AF',
    secondary: '#5E52F0',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#0EA5E9',
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
  },

  // Espacements
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    '2xl': '48px',
    '3xl': '64px',
  },

  // Typographie
  typography: {
    h1: {
      size: '32px',
      weight: 700,
      lineHeight: '1.2',
    },
    h2: {
      size: '24px',
      weight: 700,
      lineHeight: '1.2',
    },
    h3: {
      size: '20px',
      weight: 600,
      lineHeight: '1.3',
    },
    body: {
      size: '14px',
      weight: 400,
      lineHeight: '1.5',
    },
    caption: {
      size: '12px',
      weight: 400,
      lineHeight: '1.4',
    },
  },

  // Ombres
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.02)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.04)',
    md: '0 4px 6px rgba(0, 0, 0, 0.04)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.04)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.06)',
  },

  // Bordures
  radius: {
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },

  // Transitions
  transitions: {
    fast: '150ms ease-in-out',
    normal: '250ms ease-in-out',
    slow: '350ms ease-in-out',
  },

  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
};

// Constantes
export const COURSES = {
  math: {
    id: 'math',
    name: 'Mathématiques',
    icon: '📐',
    color: 'from-blue-100 to-cyan-100',
  },
  french: {
    id: 'french',
    name: 'Français',
    icon: '📖',
    color: 'from-purple-100 to-pink-100',
  },
  english: {
    id: 'english',
    name: 'Anglais',
    icon: '🌐',
    color: 'from-green-100 to-emerald-100',
  },
  physics: {
    id: 'physics',
    name: 'Physique',
    icon: '⚛️',
    color: 'from-orange-100 to-red-100',
  },
};

export const DIFFICULTY_LEVELS = {
  facile: { level: 1, icon: '⭐', label: 'Facile' },
  moyen: { level: 2, icon: '⭐⭐', label: 'Moyen' },
  difficile: { level: 3, icon: '⭐⭐⭐', label: 'Difficile' },
  'très difficile': { level: 4, icon: '⭐⭐⭐⭐', label: 'Très difficile' },
};

export const ACHIEVEMENT_BADGES = {
  'quiz-ace': {
    name: 'Quiz Ace',
    emoji: '🎯',
    description: 'Score de 10/10 en quiz',
  },
  'perfect-score': {
    name: 'Perfect Score',
    emoji: '⭐',
    description: 'Score de 100% en toutes les matières',
  },
  'exercise-master': {
    name: 'Exercise Master',
    emoji: '💪',
    description: '20+ exercices réussis',
  },
  consistent: {
    name: 'Consistent Learner',
    emoji: '🔥',
    description: '7 jours d\'affilée',
  },
  'high-performer': {
    name: 'High Performer',
    emoji: '🏆',
    description: 'Score global > 80%',
  },
};

export const STATUS_TYPES = {
  completed: { emoji: '✅', label: 'Complété', color: 'green' },
  ongoing: { emoji: '🔄', label: 'En cours', color: 'blue' },
  locked: { emoji: '🔒', label: 'Verrouillé', color: 'gray' },
};
