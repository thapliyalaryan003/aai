/**
 * Tests for sanitization utilities
 */
import { sanitizeText, sanitizeName, sanitizeImage, sanitizeGender } from '@/lib/sanitize';

describe('sanitizeText', () => {
  it('strips HTML tags', () => {
    expect(sanitizeText('<script>alert("xss")</script>Hello')).toBe('alertxssHello');
  });

  it('removes dangerous characters', () => {
    expect(sanitizeText('Hello; DROP TABLE users--')).toBe('Hello DROP TABLE users--');
  });

  it('trims and normalizes whitespace', () => {
    expect(sanitizeText('  hello   world  ')).toBe('hello world');
  });

  it('enforces max length', () => {
    const long = 'a'.repeat(2000);
    expect(sanitizeText(long).length).toBe(1000);
  });

  it('returns empty string for non-string input', () => {
    expect(sanitizeText(null)).toBe('');
    expect(sanitizeText(123)).toBe('');
  });
});

describe('sanitizeName', () => {
  it('allows Devanagari characters', () => {
    expect(sanitizeName('अर्यन')).toBe('अर्यन');
  });

  it('strips HTML from names', () => {
    expect(sanitizeName('<b>Name</b>')).toBe('Name');
  });
});

describe('sanitizeImage', () => {
  it('rejects unsupported MIME types', () => {
    expect(sanitizeImage('data', 'application/pdf')).toBeNull();
  });

  it('accepts valid JPEG images', () => {
    const result = sanitizeImage('base64data', 'image/jpeg');
    expect(result).toEqual({ data: 'base64data', mimeType: 'image/jpeg' });
  });

  it('rejects oversized images', () => {
    const huge = 'x'.repeat(10 * 1024 * 1024);
    expect(sanitizeImage(huge, 'image/jpeg')).toBeNull();
  });
});

describe('sanitizeGender', () => {
  it('returns male for male input', () => {
    expect(sanitizeGender('male')).toBe('male');
  });

  it('defaults to female for invalid input', () => {
    expect(sanitizeGender('invalid')).toBe('female');
    expect(sanitizeGender('')).toBe('female');
  });
});
