/**
 * POST /api/suggest
 * Main AI endpoint — sends user context to Gemini and returns food recommendations.
 *
 * Request body:
 * {
 *   message: string,
 *   imageBase64?: string,
 *   imageMimeType?: string,
 *   userName: string,
 *   personaGender: 'male' | 'female',
 *   mealContext?: string,
 *   history?: Array<{ role: string, content: string }>
 * }
 */
import { NextResponse } from 'next/server';
import { chat } from '@/lib/gemini';
import { sanitizeText, sanitizeName, sanitizeImage, sanitizeGender } from '@/lib/sanitize';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    // Rate limiting (OWASP A01)
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
    const { allowed, remaining, resetMs } = checkRateLimit(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment before trying again.' },
        {
          status: 429,
          headers: {
            'Retry-After': Math.ceil(resetMs / 1000).toString(),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }

    // Parse and validate request body
    const body = await request.json();

    const message = sanitizeText(body.message);
    if (!message && !body.imageBase64) {
      return NextResponse.json(
        { error: 'Message or image is required.' },
        { status: 400 }
      );
    }

    const userName = sanitizeName(body.userName) || 'friend';
    const personaGender = sanitizeGender(body.personaGender);
    const mealContext = sanitizeText(body.mealContext || '', 200);
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    // Sanitize image if provided
    let imageBase64 = null;
    let imageMimeType = null;
    if (body.imageBase64) {
      const sanitized = sanitizeImage(body.imageBase64, body.imageMimeType);
      if (sanitized) {
        imageBase64 = sanitized.data;
        imageMimeType = sanitized.mimeType;
      }
    }

    // Call Gemini
    const result = await chat({
      userMessage: message || 'Please analyze this food image and give me nutritional advice.',
      imageBase64,
      imageMimeType,
      mealContext,
      userName,
      personaGender,
      history,
    });

    return NextResponse.json(result, {
      headers: {
        'X-RateLimit-Remaining': remaining.toString(),
      },
    });
  } catch (error) {
    console.error('[/api/suggest] Error:', error.message);

    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
