'use client';

import { useState } from 'react';

/**
 * Onboarding component — Collects user name and persona preference.
 * Persona: female companion for male users, male companion for female users.
 */
export default function Onboarding({ onComplete }) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !gender) return;
    onComplete({
      name: name.trim(),
      gender,
      personaGender: gender === 'male' ? 'female' : 'male',
    });
  };

  return (
    <section className="onboarding" aria-label="Welcome setup">
      <div className="onboarding__avatar" aria-hidden="true">आई</div>
      <h2 className="onboarding__title">Namaste! I&apos;m Aai 🙏</h2>
      <p className="onboarding__desc">
        Aai (आई) means &quot;mother&quot; in Marathi. I&apos;m your caring meal-time companion — 
        I&apos;ll remind you to eat on time and help you choose healthier meals. Let&apos;s get to know each other!
      </p>

      <form className="onboarding__form" onSubmit={handleSubmit} aria-label="Setup form">
        <div className="form-group">
          <label className="form-group__label" htmlFor="user-name">
            What should I call you?
          </label>
          <input
            id="user-name"
            className="form-group__input"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            required
            aria-required="true"
          />
        </div>

        <div className="form-group">
          <label className="form-group__label" id="persona-label">
            Choose your Aai companion
          </label>
          <div className="persona-select" role="radiogroup" aria-labelledby="persona-label">
            <button
              type="button"
              className={`persona-option ${gender === 'male' ? 'persona-option--selected' : ''}`}
              onClick={() => setGender('male')}
              role="radio"
              aria-checked={gender === 'male'}
              aria-label="I am male, assign female companion"
            >
              <span className="persona-option__emoji">👨</span>
              <span className="persona-option__label">I&apos;m Male</span>
            </button>
            <button
              type="button"
              className={`persona-option ${gender === 'female' ? 'persona-option--selected' : ''}`}
              onClick={() => setGender('female')}
              role="radio"
              aria-checked={gender === 'female'}
              aria-label="I am female, assign male companion"
            >
              <span className="persona-option__emoji">👩</span>
              <span className="persona-option__label">I&apos;m Female</span>
            </button>
          </div>
        </div>

        <button
          id="onboarding-submit"
          className="btn-primary"
          type="submit"
          disabled={!name.trim() || !gender}
          aria-label="Start chatting with Aai"
        >
          Let&apos;s Go! 🍽️
        </button>
      </form>
    </section>
  );
}
