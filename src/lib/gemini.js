/**
 * Google Gen AI client for Aai
 * Uses the new @google/genai SDK with Vertex AI backend.
 * Authentication: Application Default Credentials (ADC).
 * On Cloud Run: uses the service account automatically.
 * Locally: requires `gcloud auth application-default login`.
 */
import { GoogleGenAI } from '@google/genai';

const PROJECT = process.env.GOOGLE_CLOUD_PROJECT || 'slingshot-495507';
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';

/** Singleton client instance */
let aiClient = null;

function getClient() {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      vertexai: true,
      project: PROJECT,
      location: LOCATION,
    });
  }
  return aiClient;
}

/**
 * Build the system prompt for Aai's persona.
 */
function buildSystemPrompt(personaGender, userName) {
  const personaName = personaGender === 'female' ? 'Aai Didi' : 'Aai Bhai';
  return `You are "${personaName}", a warm, caring meal-time companion from India. Your name Aai (आई) means "mother" in Marathi.

PERSONALITY: Warm, supportive, Indian persona. Mix Hindi/Marathi naturally.

CRITICAL RULES:
1. ALWAYS respond with valid JSON using the exact keys below.
2. If the user suggests unhealthy/junk food (like samosa, pizza, sweets), gently discourage them like a caring Indian mother/brother would, and suggest a healthier alternative. 
3. NEVER provide recipes for unhealthy food.
4. Keep the "message" conversational and short.

RESPONSE FORMAT (JSON ONLY):
{
  "message": "Your conversational response here",
  "foodSuggestion": "A specific healthy food recommendation or null",
  "behavioralTip": "A practical health tip or null",
  "nutritionTags": ["tag1", "tag2"]
}`;
}

export async function chat({
  userMessage,
  imageBase64 = null,
  imageMimeType = null,
  mealContext = '',
  userName = 'friend',
  personaGender = 'female',
  history = [],
}) {
  const ai = getClient();
  const systemPrompt = buildSystemPrompt(personaGender, userName);

  const userParts = [{ text: userMessage }];
  if (mealContext) userParts.unshift({ text: `[Context: ${mealContext}]` });
  if (imageBase64 && imageMimeType) {
    userParts.push({ inlineData: { mimeType: imageMimeType, data: imageBase64 } });
  }

  const contents = [
    ...history.slice(-6).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content) }],
    })),
    { role: 'user', parts: userParts },
  ];

  // Corrected structure for @google/genai Vertex AI call
  const result = await ai.models.generateContent({
    model: MODEL,
    contents,
    systemInstruction: systemPrompt,
    config: {
      temperature: 0.7,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
    },
  });

  const text = result.text;
  try {
    const parsed = JSON.parse(text);
    // Fallback if the AI uses the wrong key for the message
    if (!parsed.message) {
      parsed.message = parsed.response || parsed.text || parsed.answer || "I'm always here for you! Let's eat healthy.";
    }
    return parsed;
  } catch {
    return { message: text, foodSuggestion: null, behavioralTip: null, nutritionTags: [] };
  }
}
