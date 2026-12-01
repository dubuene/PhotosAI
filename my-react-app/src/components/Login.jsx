import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { trackUser } from '../utils/userTracking';
import '../styles/Login.css';

export function Login() {
  const { user, login, signup, logout, error: authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSocialLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await trackUser(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSocialLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    setSocialLoading(true);
    setError('');
    try {
      const provider = new GithubAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await trackUser(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSocialLoading(false);
    }
  };

  if (user) {
    return (
      <div className="auth-container">
        <div className="user-info">
          <p>Welcome, <strong>{user.email}</strong></p>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="login-form">
        <h2>{isSignUp ? 'Create Account' : 'Login'}</h2>

        {(error || authError) && (
          <div className="error-message">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Login')}
          </button>
        </form>

        <div className="toggle-auth">
          <p>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            {' '}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="toggle-btn"
            >
              {isSignUp ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>

        <div className="divider">
          <span>or</span>
        </div>

        <div className="social-login">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={socialLoading}
            className="social-btn google-btn"
          >
            🔵 Google
          </button>
          <button
            type="button"
            onClick={handleGithubSignIn}
            disabled={socialLoading}
            className="social-btn github-btn"
          >
            ⚫ GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
