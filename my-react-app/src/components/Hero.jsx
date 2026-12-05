import { useAuth } from '../hooks/useAuth';
import '../styles/Hero.css';

export function Hero() {
  const { user } = useAuth();

  return (
    <div className="hero-section">
      <div className="hero-content">
        <div className="hero-text">
          <h1>Welcome to PhotosAI</h1>
          <p className="hero-subtitle">
            {user
              ? `Welcome back, ${user.email.split('@')[0]}! 🌊`
              : 'Sign in to get started'}
          </p>
          <p className="hero-description">
            Capture, organize, and share your precious moments with ease
          </p>
        </div>

        <div className="hero-features">
          <div className="feature-item">
            <span className="feature-icon">📸</span>
            <span className="feature-text">Upload Photos</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🎨</span>
            <span className="feature-text">Organize</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🌊</span>
            <span className="feature-text">Beautiful Gallery</span>
          </div>
        </div>
      </div>

      <div className="hero-gradient"></div>
    </div>
  );
}
