import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Compass, User, Lock, Mail, ShieldAlert } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import { InlineError } from '../components/InlineError.js';

export const AuthPage: React.FC<{ initialMode?: 'login' | 'register' }> = ({
  initialMode = 'login'
}) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'traveler' | 'operator'>('traveler');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsLogin(initialMode === 'login');
    setErrorMsg(null);
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login({ email, password });
      } else {
        await register({ name, email, password, role });
      }
      const requested = (location.state as { from?: string } | null)?.from;
      navigate(requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/dashboard', { replace: true });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete this request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shell auth-surface" style={{ maxWidth: 480 }}>
      <div className="auth-card" style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', padding: '2.5rem', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Compass size={36} color="var(--color-brand)" style={{ margin: '0 auto 0.5rem' }} />
          <h2 className="serif">{isLogin ? 'Sign in to TravelX' : 'Create an Account'}</h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            {isLogin
              ? 'Access your tour reservations and dashboard'
              : 'Join as a traveler or tour operator'}
          </p>
        </div>

        {/* Tab switch */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: '#f3f4f6', padding: '0.35rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setErrorMsg(null);
            }}
            style={{
              padding: '0.5rem',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              cursor: 'pointer',
              background: isLogin ? '#ffffff' : 'transparent',
              color: isLogin ? 'var(--color-dark)' : 'var(--color-muted)',
              boxShadow: isLogin ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setErrorMsg(null);
            }}
            style={{
              padding: '0.5rem',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600,
              cursor: 'pointer',
              background: !isLogin ? '#ffffff' : 'transparent',
              color: !isLogin ? 'var(--color-dark)' : 'var(--color-muted)',
              boxShadow: !isLogin ? 'var(--shadow-sm)' : 'none'
            }}
          >
            Register
          </button>
        </div>

        {errorMsg && <InlineError message={errorMsg} />}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!isLogin && (
            <>
              <div>
                <label htmlFor="register-name" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Full Name / Business Name:
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="var(--color-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
                  <input
                    id="register-name"
                    autoComplete="name"
                    type="text"
                    required
                    minLength={2}
                    placeholder="e.g. Ruwan Perera or Ceylon Safaris"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ width: '100%', padding: '0.65rem 0.65rem 0.65rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Account Type:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <label
                    style={{
                      border: `2px solid ${role === 'traveler' ? 'var(--color-brand)' : 'var(--color-border)'}`,
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      background: role === 'traveler' ? 'var(--color-brand-light)' : '#ffffff'
                    }}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="traveler"
                      checked={role === 'traveler'}
                      onChange={() => setRole('traveler')}
                      className="sr-only"
                    />
                    <strong>Traveler</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Book tours</div>
                  </label>

                  <label
                    style={{
                      border: `2px solid ${role === 'operator' ? 'var(--color-brand)' : 'var(--color-border)'}`,
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      background: role === 'operator' ? 'var(--color-brand-light)' : '#ffffff'
                    }}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="operator"
                      checked={role === 'operator'}
                      onChange={() => setRole('operator')}
                      className="sr-only"
                    />
                    <strong>Tour Operator</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>Publish experiences</div>
                  </label>
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="account-email" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Email Address:
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--color-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                id="account-email"
                autoComplete="email"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.65rem 0.65rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="account-password" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Password:
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--color-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                id="account-password"
                type="password"
                required
                minLength={isLogin ? 1 : 8}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.65rem 0.65rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', outline: 'none' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button button-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

