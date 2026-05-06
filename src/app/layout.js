import './globals.css';

/**
 * Root layout for Aai - Meal-time AI Companion
 * Provides HTML structure, metadata, and font loading
 */
export const metadata = {
  title: 'Aai — Your Meal-Time AI Companion',
  description:
    'Aai (आई) means mother in Marathi. A smart meal-time companion that helps you make healthier food choices through personalized AI-powered recommendations based on your mood, plans, and context.',
  keywords: ['health', 'food', 'AI', 'nutrition', 'meal planner', 'Gemini', 'companion'],
  authors: [{ name: 'Team Aai' }],
  openGraph: {
    title: 'Aai — Your Meal-Time AI Companion',
    description: 'Make healthier food choices with your AI meal companion',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#0d0b09" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
