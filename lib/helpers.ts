// lib/helpers.ts

/**
 * Retourne la couleur basée sur le score
 * @param score - Score en pourcentage
 * @returns Couleur
 */
export const getColorByScore = (score: number): 'green' | 'blue' | 'orange' | 'red' => {
  if (score >= 90) return 'green';
  if (score >= 75) return 'blue';
  if (score >= 60) return 'orange';
  return 'red';
};

/**
 * Retourne l'emoji basé sur le status
 * @param status - Status
 * @returns Emoji
 */
export const getStatusEmoji = (status: 'completed' | 'ongoing' | 'locked'): string => {
  const statusMap = {
    completed: '✅',
    ongoing: '🔄',
    locked: '🔒',
  };
  return statusMap[status];
};

/**
 * Calcule la note basée sur le score
 * @param score - Score obtenu
 * @param maxScore - Score maximum
 * @returns Note (A, B, C, D, F)
 */
export const calculateGrade = (score: number, maxScore: number): string => {
  const percentage = (score / maxScore) * 100;
  if (percentage >= 90) return 'A';
  if (percentage >= 80) return 'B';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
};

/**
 * Génère un ID unique
 * @returns ID unique
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Délai asynchrone
 * @param ms - Millisecondes
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Clone un objet profondément
 * @param obj - Objet à cloner
 * @returns Objet cloné
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Mélange un tableau
 * @param array - Tableau à mélanger
 * @returns Tableau mélangé
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};
