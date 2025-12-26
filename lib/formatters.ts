// lib/formatters.ts

/**
 * Formatte un pourcentage
 * @param value - Valeur
 * @param max - Valeur maximale
 * @param decimals - Nombre de décimales
 * @returns Pourcentage formaté (ex: "72%")
 */
export const formatPercentage = (value: number, max: number, decimals: number = 0): string => {
  if (max === 0) return '0%';
  const percentage = (value / max) * 100;
  return `${Math.round(percentage * Math.pow(10, decimals)) / Math.pow(10, decimals)}%`;
};

/**
 * Formatte le temps en minutes/heures
 * @param minutes - Temps en minutes
 * @returns Temps formaté (ex: "1h 30m")
 */
export const formatTime = (minutes: number): string => {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

/**
 * Formatte une date
 * @param date - Date à formater
 * @param format - Format (ex: "fr-FR")
 * @returns Date formatée
 */
export const formatDate = (date: string | Date, locale: string = 'fr-FR'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Formatte une date avec heure
 * @param date - Date à formater
 * @param locale - Locale
 * @returns Date et heure formatées
 */
export const formatDateTime = (date: string | Date, locale: string = 'fr-FR'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Coupe un texte et ajoute "..."
 * @param text - Texte à couper
 * @param length - Longueur maximale
 * @returns Texte coupé
 */
export const truncateText = (text: string, length: number = 50): string => {
  return text.length > length ? `${text.substring(0, length)}...` : text;
};

/**
 * Formatte un nombre avec séparateurs
 * @param num - Nombre
 * @returns Nombre formaté (ex: "1 234 567")
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('fr-FR');
};
