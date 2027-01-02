import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './AuthPages.css';

function AuthShell({ title, subtitle, altText, altLink, altLabel, children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-visual">
          <img src="/images/hero-feast.jpg" alt="Delicious food spread" />
          <div className="auth-visual-scrim" />
          <div className="auth-visual-copy">
            <span className="auth-pill">
              <Sparkles size={13} /> Swiggy Customer App
            </span>
            <h2>Great food is just one click away.</h2>
            <p>Browse top kitchens, track orders live, and enjoy exclusive offers tailored for you.</p>
          </div>
        </div>

        <div className="auth-form-side">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <p className="auth-switch">
            {altText} <Link to={altLink}>{altLabel}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login, demoLogin, loading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    try {
      await login({ email, password });
      addToast('Welcome back to Swiggy!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    }
  }

  function handleDemo() {
    demoLogin();
    addToast('Signed in as demo customer Harsha Vardhini.', 'success');
    navigate('/');
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to track your orders and access saved addresses."
      altText="New to Swiggy?"
      altLink="/signup"
      altLabel="Create an account"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">Email Address</label>
          <div className="input-with-icon">
            <Mail size={17} />
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">Password</label>
          <div className="input-with-icon">
            <Lock size={17} />
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={17} />
        </button>

        <div className="auth-divider"><span>or</span></div>

        <button type="button" className="btn btn-secondary btn-full" onClick={handleDemo}>
          Continue as Demo Customer
        </button>
      </form>
    </AuthShell>
  );
}

export function SignupPage() {
  const { signup, loading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      await signup(form);
      addToast('Account created! Welcome to Swiggy.', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Could not create account.');
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join thousands of food lovers ordering fresh meals daily."
      altText="Already have an account?"
      altLink="/login"
      altLabel="Sign in"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="signup-name">Full Name</label>
          <div className="input-with-icon">
            <User size={17} />
            <input
              id="signup-name"
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Harsha Vardhini"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="signup-email">Email Address</label>
          <div className="input-with-icon">
            <Mail size={17} />
            <input
              id="signup-email"
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="signup-phone">Phone Number</label>
          <div className="input-with-icon">
            <Phone size={17} />
            <input
              id="signup-phone"
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="signup-address">Delivery Address (Optional)</label>
          <div className="input-with-icon">
            <MapPin size={17} />
            <input
              id="signup-address"
              type="text"
              className="form-input"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="Area, Street, Bengaluru"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="signup-password">Password</label>
          <div className="input-with-icon">
            <Lock size={17} />
            <input
              id="signup-password"
              type="password"
              className="form-input"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="At least 6 characters"
              required
            />
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'} <ArrowRight size={17} />
        </button>
      </form>
    </AuthShell>
  );
}
