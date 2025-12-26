// lib/validators.ts

/**
 * Valide une adresse email
 * @param email - Email à valider
 * @returns true si valide
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valide un mot de passe (min 8 caractères)
 * @param password - Mot de passe
 * @returns true si valide
 */
export const validatePassword = (password: string): boolean => {
  return password.length >= 8;
};

/**
 * Valide qu'un champ n'est pas vide
 * @param value - Valeur
 * @returns true si rempli
 */
export const isNotEmpty = (value: string | null | undefined): boolean => {
  return value !== null && value !== undefined && value.trim().length > 0;
};

/**
 * Valide un URL
 * @param url - URL à valider
 * @returns true si valide
 */
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Valide un nombre dans une plage
 * @param value - Valeur
 * @param min - Minimum
 * @param max - Maximum
 * @returns true si dans la plage
 */
export const validateRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};
