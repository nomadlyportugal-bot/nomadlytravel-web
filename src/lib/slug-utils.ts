/**
 * Utility to generate SEO-friendly slugs from strings.
 * Handles accents, special characters, and length limits.
 */
export const generateSlug = (text: string): string => {
  if (!text) return "";
  
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/[^a-z0-9\s-]/g, "")     // Remove special characters
    .replace(/[\s]+/g, "-")          // Replace spaces with hyphens
    .replace(/-+/g, "-")             // Remove multiple hyphens
    .trim()
    .substring(0, 60);               // Limit length for SEO stability
};

/**
 * Generates a unique slug by appending a random suffix.
 * Useful for entities where titles might collide (e.g., community posts).
 */
export const generateUniqueSlug = (text: string): string => {
  const baseSlug = generateSlug(text);
  const suffix = Math.random().toString(36).substring(2, 7);
  return `${baseSlug}-${suffix}`;
};

/**
 * Checks if a string is a valid UUID.
 */
export const isUuid = (str: string | undefined): boolean => {
  if (!str) return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};
