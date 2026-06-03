import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  function nextStep() {
    setError('');
    if (step === 1 && !role) {
      setError('Please select your role');
      return;
    }
    if (step === 2) {
      if (!name.trim()) { setError('Please enter your name'); return; }
      if (!email.trim()) { setError('Please enter your email'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    }
    setStep(s => s + 1);
  }

  function prevStep() {
    setError('');
    setStep(s => s - 1);
  }

  async function handleSubmit() {
    setError('');
    setSubmitting(true);
    const { error: err } = await signUp(email, password, { name, role, phone, location });
    if (err) {
      setError(err.message);
      setSubmitting(false);
    } else {
      navigate('/dashboard');
    }
  }

  const steps = [1, 2, 3];

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-logo">
          <div className="auth-logo-icon">🌾</div>
          <div className="auth-logo-text">AgriBridge</div>
          <div className="auth-logo-tagline">Join the marketplace</div>
        </div>

        <div className="auth-card">
          <div className="step-indicator">
            {steps.map((s, i) => (
              <span key={s} style={{ display: 'contents' }}>
                <div className={`step-dot ${step >= s ? (step > s ? 'completed' : 'active') : ''}`} />
                {i < steps.length - 1 && <div className={`step-line ${step > s ? 'completed' : ''}`} />}
              </span>
            ))}
          </div>

          {step === 1 && (
            <div className="animate-slide-up">
              <h2 className="auth-title">I am a...</h2>
              <div className="role-selector">
                <div
                  className={`card role-card ${role === 'farmer' ? 'selected' : ''}`}
                  onClick={() => setRole('farmer')}
                >
                  <div className="role-card-icon">🧑‍🌾</div>
                  <div className="role-card-title">Farmer</div>
                  <div className="role-card-desc">I grow and sell crops</div>
                </div>
                <div
                  className={`card role-card ${role === 'trader' ? 'selected' : ''}`}
                  onClick={() => setRole('trader')}
                >
                  <div className="role-card-icon">🏪</div>
                  <div className="role-card-title">Trader</div>
                  <div className="role-card-desc">I buy and trade crops</div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-slide-up">
              <h2 className="auth-title">Your Details</h2>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input form-input-lg" placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input form-input-lg" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-input form-input-lg" placeholder="Create a password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-slide-up">
              <h2 className="auth-title">Almost Done!</h2>
              <div className="form-group">
                <label className="form-label">Phone Number (optional)</label>
                <input type="tel" className="form-input form-input-lg" placeholder="e.g. +91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Location (optional)</label>
                <input type="text" className="form-input form-input-lg" placeholder="e.g. Pune, Maharashtra" value={location} onChange={e => setLocation(e.target.value)} />
              </div>

              <div className="card card-compact" style={{ background: 'var(--color-primary-50)', marginTop: 'var(--space-4)' }}>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-600)' }}>
                  <strong>📋 Summary</strong>
                  <div style={{ marginTop: 'var(--space-2)' }}>
                    Role: <span className={`badge ${role === 'farmer' ? 'badge-farmer' : 'badge-trader'}`}>{role}</span>
                  </div>
                  <div>Name: {name}</div>
                  <div>Email: {email}</div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="form-error" style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--color-danger-bg)', borderRadius: 'var(--radius-lg)' }}>
              ⚠️ {error}
            </div>
          )}

          <div className="flex gap-3" style={{ marginTop: 'var(--space-6)' }}>
            {step > 1 && (
              <button className="btn btn-secondary" onClick={prevStep} style={{ flex: 1 }}>
                ← Back
              </button>
            )}
            {step < 3 ? (
              <button className="btn btn-primary btn-lg" onClick={nextStep} style={{ flex: 1 }}>
                Next →
              </button>
            ) : (
              <button
                className="btn btn-primary btn-lg"
                onClick={handleSubmit}
                disabled={submitting}
                style={{ flex: 1 }}
              >
                {submitting ? '⏳ Creating account...' : '🚀 Create Account'}
              </button>
            )}
          </div>
        </div>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
