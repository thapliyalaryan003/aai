'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Default meal schedule — Indian meal times.
 */
const DEFAULT_MEALS = [
  { id: 'breakfast', name: 'Breakfast', emoji: '🌅', hour: 8, minute: 0 },
  { id: 'lunch', name: 'Lunch', emoji: '☀️', hour: 13, minute: 0 },
  { id: 'snack', name: 'Snack Time', emoji: '🍵', hour: 17, minute: 0 },
  { id: 'dinner', name: 'Dinner', emoji: '🌙', hour: 20, minute: 0 },
];

/**
 * MealTimer — Shows meal schedule, countdown to next meal, and custom alarm support.
 */
export default function MealTimer({ onClose, onMealAlert }) {
  const [meals, setMeals] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('aai_meals');
      if (saved) {
        try { return JSON.parse(saved); } catch { /* use default */ }
      }
    }
    return DEFAULT_MEALS;
  });

  const [customTime, setCustomTime] = useState('');
  const [customName, setCustomName] = useState('');
  const [countdown, setCountdown] = useState('');
  const [nextMeal, setNextMeal] = useState(null);

  // Save meals to localStorage
  useEffect(() => {
    localStorage.setItem('aai_meals', JSON.stringify(meals));
  }, [meals]);

  // Calculate next meal and countdown
  const updateCountdown = useCallback(() => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // Find next upcoming meal
    const sorted = [...meals].sort((a, b) => {
      const aMin = a.hour * 60 + a.minute;
      const bMin = b.hour * 60 + b.minute;
      return aMin - bMin;
    });

    let next = sorted.find((m) => m.hour * 60 + m.minute > currentMinutes);
    if (!next) next = sorted[0]; // Wrap to next day's first meal

    setNextMeal(next);

    // Calculate time remaining
    let targetMinutes = next.hour * 60 + next.minute;
    let diff = targetMinutes - currentMinutes;
    if (diff <= 0) diff += 24 * 60; // Next day

    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    setCountdown(`${hours}h ${mins.toString().padStart(2, '0')}m`);

    // Trigger alert if within 1 minute of meal time
    if (diff <= 1 && diff >= 0 && onMealAlert) {
      onMealAlert(next);
    }
  }, [meals, onMealAlert]);

  useEffect(() => {
    updateCountdown();
    const interval = setInterval(updateCountdown, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [updateCountdown]);

  // Add custom meal alarm
  const addCustomMeal = () => {
    if (!customTime) return;
    const [hour, minute] = customTime.split(':').map(Number);
    const name = customName.trim() || 'Custom Meal';

    setMeals((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, name, emoji: '🔔', hour, minute },
    ]);
    setCustomTime('');
    setCustomName('');
  };

  // Remove a custom meal
  const removeMeal = (id) => {
    if (['breakfast', 'lunch', 'snack', 'dinner'].includes(id)) return; // Don't remove defaults
    setMeals((prev) => prev.filter((m) => m.id !== id));
  };

  const formatMealTime = (hour, minute) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
  };

  const isActiveMeal = (meal) => {
    return nextMeal?.id === meal.id;
  };

  return (
    <div
      className="meal-timer-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Meal timer settings"
    >
      <div className="meal-timer">
        <div className="meal-timer__header">
          <h2 className="meal-timer__title">⏰ Meal Schedule</h2>
          <button
            className="meal-timer__close"
            onClick={onClose}
            aria-label="Close meal timer"
          >
            ✕
          </button>
        </div>

        {/* Next Meal Countdown */}
        {nextMeal && (
          <div className="meal-timer__next" aria-live="polite">
            <div className="meal-timer__next-label">Next Meal</div>
            <div className="meal-timer__next-name">
              {nextMeal.emoji} {nextMeal.name}
            </div>
            <div className="meal-timer__next-countdown" aria-label={`${countdown} remaining`}>
              {countdown}
            </div>
          </div>
        )}

        {/* Meal List */}
        <div className="meal-timer__list" role="list" aria-label="Meal schedule">
          {meals
            .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute))
            .map((meal) => (
              <div
                key={meal.id}
                className={`meal-timer__item ${isActiveMeal(meal) ? 'meal-timer__item--active' : ''}`}
                role="listitem"
              >
                <div className="meal-timer__item-left">
                  <span className="meal-timer__item-emoji">{meal.emoji}</span>
                  <span className="meal-timer__item-name">{meal.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="meal-timer__item-time">
                    {formatMealTime(meal.hour, meal.minute)}
                  </span>
                  {!['breakfast', 'lunch', 'snack', 'dinner'].includes(meal.id) && (
                    <button
                      onClick={() => removeMeal(meal.id)}
                      aria-label={`Remove ${meal.name}`}
                      style={{
                        background: 'none', border: 'none', color: 'var(--rose-400)',
                        cursor: 'pointer', fontSize: '14px', padding: '2px 6px',
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>

        {/* Add Custom Alarm */}
        <div className="meal-timer__custom">
          <input
            className="meal-timer__custom-input"
            type="text"
            placeholder="Alarm name"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            maxLength={30}
            aria-label="Custom alarm name"
          />
          <input
            className="meal-timer__custom-input"
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            aria-label="Custom alarm time"
            style={{ maxWidth: '130px' }}
          />
          <button
            className="meal-timer__custom-btn"
            onClick={addCustomMeal}
            disabled={!customTime}
            aria-label="Add custom alarm"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}
