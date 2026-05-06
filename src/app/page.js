'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import Onboarding from '@/components/Onboarding';
import ChatUI from '@/components/ChatUI';
import MealTimer from '@/components/MealTimer';

/**
 * Main page — orchestrates onboarding, chat, and meal timer.
 */
export default function Home() {
  const [user, setUser] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [showMealTimer, setShowMealTimer] = useState(false);
  const [mealAlert, setMealAlert] = useState(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('aai_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        setShowOnboarding(false);
      } catch {
        localStorage.removeItem('aai_user');
      }
    }
  }, []);

  const handleOnboardingComplete = (userData) => {
    setUser(userData);
    localStorage.setItem('aai_user', JSON.stringify(userData));
    setShowOnboarding(false);
  };

  const handleMealAlert = useCallback((meal) => {
    // Avoid duplicate alerts
    if (mealAlert?.id === meal.id) return;
    setMealAlert(meal);

    // Auto-dismiss after 30 seconds
    setTimeout(() => setMealAlert(null), 30000);
  }, [mealAlert]);

  const dismissAlert = () => setMealAlert(null);

  return (
    <div className="app-container">
      {/* Meal Alert Banner */}
      {mealAlert && (
        <div className="meal-alert" role="alert" aria-live="assertive">
          🔔 Hey{user ? ` ${user.name}` : ''}! It&apos;s {mealAlert.name} time!
          <button
            className="meal-alert__dismiss"
            onClick={dismissAlert}
            aria-label="Dismiss meal alert"
          >
            Got it
          </button>
        </div>
      )}

      <Header
        user={user}
        onMealTimerClick={() => setShowMealTimer(!showMealTimer)}
        isMealTimerOpen={showMealTimer}
      />

      <main className="main-content" id="main-content" role="main">
        {showOnboarding ? (
          <Onboarding onComplete={handleOnboardingComplete} />
        ) : (
          <ChatUI user={user} />
        )}
      </main>

      {showMealTimer && (
        <MealTimer
          onClose={() => setShowMealTimer(false)}
          onMealAlert={handleMealAlert}
        />
      )}
    </div>
  );
}
