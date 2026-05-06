'use client';

/**
 * Header component — App branding + meal timer toggle
 */
export default function Header({ user, onMealTimerClick, isMealTimerOpen }) {
  return (
    <header className="header" role="banner">
      <div className="header__brand">
        <div className="header__logo" aria-hidden="true">आई</div>
        <div>
          <h1 className="header__title">Aai</h1>
          <p className="header__subtitle">your meal companion</p>
        </div>
      </div>
      <nav className="header__actions" aria-label="App navigation">
        {user && (
          <button
            id="meal-timer-toggle"
            className={`header__btn ${isMealTimerOpen ? 'header__btn--active' : ''}`}
            onClick={onMealTimerClick}
            aria-label="Toggle meal timer"
            aria-expanded={isMealTimerOpen}
          >
            ⏰ Meals
          </button>
        )}
      </nav>
    </header>
  );
}
