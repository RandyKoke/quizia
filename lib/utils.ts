// lib/utils.ts

/**
 * Combine les classNames (utile pour Tailwind)
 * @param classes - Classes à combiner
 * @returns Classes combinées
 */
export const cn = (...classes: (string | undefined | null | boolean)[]): string => {
  return classes.filter(Boolean).join(' ');
};

/**
 * Récupère le contraste de couleur (blanc ou noir)
 * @param hexColor - Couleur hex
 * @returns 'white' ou 'black'
 */
export const getContrast = (hexColor: string): 'white' | 'black' => {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'black' : 'white';
};

/**
 * Copie du texte au presse-papiers
 * @param text - Texte à copier
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/**
 * Valide un champ du formulaire
 * @param value - Valeur
 * @param type - Type de champ
 * @returns Message d'erreur ou vide
 */
export const validateField = (
  value: string,
  type: 'email' | 'password' | 'text' | 'number'
): string => {
  if (!value.trim()) return 'Ce champ est obligatoire';

  switch (type) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Email invalide';
    case 'password':
      return value.length >= 8 ? '' : 'Minimum 8 caractères';
    case 'number':
      return /^\d+$/.test(value) ? '' : 'Doit être un nombre';
    default:
      return '';
  }
};

/**
 * Formate les erreurs API
 * @param error - Erreur
 * @returns Message d'erreur lisible
 */
export const formatError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Une erreur inconnue est survenue';
};
