# 🍽️ Aai — Your Meal-Time AI Companion

> **Aai (आई)** means "mother" in Marathi — embodying the warm, nurturing energy of someone who always makes sure you eat well.

## 🎯 Problem Statement

**Food & Health App** — Design a smart solution that helps individuals make better food choices and build healthier eating habits by leveraging available data, user behavior, or contextual inputs.

## 💡 Our Solution

Aai is an **AI-powered meal-time companion** that:

- ⏰ **Reminds you to eat** — preset alarms for Breakfast (8 AM), Lunch (1 PM), Snack (5 PM), Dinner (8 PM), plus custom alarms
- 🤖 **Chats like a friend** — uses Google Gemini to have natural conversations about food, mood, and plans
- 📸 **Analyzes food images** — upload a photo of your meal for nutritional feedback
- 🍲 **Suggests healthier choices** — personalized recommendations based on time, mood, and context
- 💡 **Behavioral tips** — practical health nudges (e.g., "drink water before meals")
- 👤 **Personalized persona** — choose a male or female companion based on your preference

## 🏗️ Architecture

```
┌─────────────────────────────────┐
│         Next.js Frontend        │
│  (React, Semantic HTML, ARIA)   │
├─────────────────────────────────┤
│       API Routes (Server)       │
│  /api/suggest  │  /api/health   │
│  Rate Limiting │  Sanitization  │
├─────────────────────────────────┤
│      Google Vertex AI           │
│      (Gemini 2.0 Flash)         │
├─────────────────────────────────┤
│      Google Cloud Run           │
│   (Docker, Non-root, HTTPS)     │
└─────────────────────────────────┘
```

## 🛡️ Security (OWASP Top 10)

| Risk | Mitigation |
|------|-----------|
| A01 Broken Access Control | Rate limiting (10 req/min per IP) |
| A02 Cryptographic Failures | Secrets in `.env.local`, never committed |
| A03 Injection | Input sanitization before AI processing |
| A04 Insecure Design | Input validation, max lengths, type checks |
| A05 Security Misconfiguration | Security headers (CSP, X-Frame, etc.) |
| A07 XSS | React auto-escaping + HTML tag stripping |
| A08 Software Integrity | `package-lock.json` for dependency pinning |
| A09 Logging | Structured error logging, no PII in logs |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Google Cloud CLI (`gcloud`) authenticated
- GCP Project with Vertex AI API enabled

### Local Development

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your GCP project ID

# Authenticate for Vertex AI
gcloud auth application-default login

# Start dev server
npm run dev
```

### Docker

```bash
docker build -t aai .
docker run -p 8080:8080 aai
```

### Deploy to Cloud Run

```bash
gcloud run deploy aai \
  --source . \
  --project slingshot-495507 \
  --region us-central1 \
  --allow-unauthenticated
```

## 🧪 Testing

```bash
npm test
```

Tests cover:
- API endpoint validation and error handling
- Input sanitization (XSS, injection prevention)
- Rate limiting behavior

## ♿ Accessibility

- Semantic HTML5 elements (`<main>`, `<nav>`, `<article>`, `<section>`)
- ARIA labels on all interactive elements
- Keyboard navigation support
- High contrast color ratios (WCAG AA)
- Focus indicators on all interactive elements
- Screen reader friendly chat log (`role="log"`, `aria-live="polite"`)

## 🔧 Tech Stack

- **Frontend**: Next.js 14, React 18, Vanilla CSS
- **AI**: Google Vertex AI (Gemini 2.0 Flash)
- **Infrastructure**: Docker, Google Cloud Run
- **Testing**: Jest, React Testing Library
- **Security**: Custom rate limiter, input sanitizer, security headers

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.js          # Root layout + SEO metadata
│   ├── page.js            # Main app page
│   ├── globals.css        # Design system
│   └── api/
│       ├── suggest/route.js   # Gemini AI endpoint
│       └── health/route.js    # Health check
├── components/
│   ├── Header.jsx         # App header + nav
│   ├── Onboarding.jsx     # User setup flow
│   ├── ChatUI.jsx         # Chat interface
│   └── MealTimer.jsx      # Meal schedule + alarms
└── lib/
    ├── gemini.js           # Vertex AI client
    ├── sanitize.js         # Input sanitization
    └── rateLimit.js        # Rate limiter
```

## 👥 Team

Built with ❤️ for AMD Slingshot Hackathon

## 📄 License

MIT
