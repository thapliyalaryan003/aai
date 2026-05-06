/**
 * Input sanitization utilities
 * Mitigates OWASP A03 (Injection) by cleaning user inputs
 * before they reach the AI model or any processing pipeline.
 */

const MAX_MESSAGE_LENGTH = 1000;
const MAX_NAME_LENGTH = 50;

/**
 * Sanitize a text message — strip HTML tags, limit length, trim whitespace.
 * @param {string} input - Raw user input
 * @param {number} maxLen - Maximum allowed length
 * @returns {string} Sanitized string
 */
export function sanitizeText(input, maxLen = MAX_MESSAGE_LENGTH) {
  if (typeof input !== 'string') return '';

  return input
    .replace(/<[^>]*>/g, '')           // Strip HTML tags
    .replace(/[<>'"`;]/g, '')          // Remove potentially dangerous chars
    .replace(/\s+/g, ' ')             // Normalize whitespace
    .trim()
    .slice(0, maxLen);
}

/**
 * Sanitize a user name.
 * @param {string} name - Raw name input
 * @returns {string} Sanitized name
 */
export function sanitizeName(name) {
  if (typeof name !== 'string') return '';

  return name
    .replace(/<[^>]*>/g, '')
    .replace(/[^a-zA-Z0-9\s\u0900-\u097F\u0980-\u09FF]/g, '') // Allow alphanumeric + Devanagari/Bengali
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

/**
 * Validate and sanitize base64 image data.
 * @param {string} base64 - Base64 string
 * @param {string} mimeType - MIME type
 * @returns {{ data: string, mimeType: string } | null}
 */
export function sanitizeImage(base64, mimeType) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  if (!base64 || typeof base64 !== 'string') return null;
  if (!allowedTypes.includes(mimeType)) return null;

  // Max 5MB in base64
  if (base64.length > 5 * 1024 * 1024 * 1.37) return null;

  return { data: base64, mimeType };
}

/**
 * Validate the gender field.
 * @param {string} gender
 * @returns {'male'|'female'}
 */
export function sanitizeGender(gender) {
  return gender === 'male' ? 'male' : 'female';
}
