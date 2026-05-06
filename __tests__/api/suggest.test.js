/**
 * Tests for /api/suggest endpoint
 */

// Mock the Vertex AI module
jest.mock('@/lib/gemini', () => ({
  chat: jest.fn(),
}));

import { POST } from '@/app/api/suggest/route';
import { chat } from '@/lib/gemini';

// Helper to create mock Request objects
function createMockRequest(body) {
  return new Request('http://localhost:3000/api/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('/api/suggest', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 400 when message and image are both missing', async () => {
    const req = createMockRequest({ message: '', userName: 'Test' });
    const res = await POST(req);
    expect(res.status).toBe(400);

    const data = await res.json();
    expect(data.error).toBeTruthy();
  });

  it('returns a valid response for a text message', async () => {
    const mockResponse = {
      message: 'Try some dal chawal!',
      foodSuggestion: 'Dal Chawal with salad',
      behavioralTip: 'Eat slowly to feel full faster',
      nutritionTags: ['High Protein', 'Fiber Rich'],
    };

    chat.mockResolvedValue(mockResponse);

    const req = createMockRequest({
      message: 'What should I eat for lunch?',
      userName: 'Aryan',
      personaGender: 'female',
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.message).toBe('Try some dal chawal!');
    expect(data.foodSuggestion).toBeTruthy();
    expect(data.nutritionTags).toHaveLength(2);
  });

  it('sanitizes HTML from user input', async () => {
    chat.mockResolvedValue({
      message: 'Sure!',
      foodSuggestion: null,
      behavioralTip: null,
      nutritionTags: [],
    });

    const req = createMockRequest({
      message: '<script>alert("xss")</script>What should I eat?',
      userName: '<b>Hacker</b>',
      personaGender: 'female',
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    // Verify chat was called with sanitized input
    const callArgs = chat.mock.calls[0][0];
    expect(callArgs.userMessage).not.toContain('<script>');
    expect(callArgs.userName).not.toContain('<b>');
  });

  it('handles Gemini errors gracefully', async () => {
    chat.mockRejectedValue(new Error('Vertex AI unavailable'));

    const req = createMockRequest({
      message: 'Hello',
      userName: 'Test',
    });

    const res = await POST(req);
    expect(res.status).toBe(500);

    const data = await res.json();
    expect(data.error).toBeTruthy();
  });
});
