import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/services';
import { Spinner } from '../../components/ui/Skeleton';
import Icon from '../../components/ui/Icon';

export default function AuthPage() {
  const [mode, setMode]       = useState('login');
  const [form, setForm]       = useState({ name: '', email: 'demo@trackify.app', password: 'password123' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'signup' && !form.name.trim()) { toast.error('Name is required'); return; }
    setLoading(true);
    try {
      const fn  = mode === 'login' ? authAPI.login : authAPI.register;
      const res = await fn(form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome${mode === 'signup' ? ' to Trackify' : ' back'}, ${res.data.user.name.split(' ')[0]}! 🎉`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg-primary)',
      padding: 20, position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient blobs */}
      <div style={{
        position: 'absolute', top: '8%', left: '12%', width: 500, height: 500,
        borderRadius: '50%', background: 'radial-gradient(circle,rgba(16,185,129,.07) 0%,transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', right: '8%', width: 350, height: 350,
        borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,.05) 0%,transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Card */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 20, padding: '36px 36px 32px',
        width: '100%', maxWidth: 420,
        boxShadow: '0 30px 70px rgba(0,0,0,.3)',
        animation: 'scaleIn .3s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 15, margin: '0 auto 14px',
            background: 'var(--accent-bg)',
            border: '1px solid color-mix(in srgb, var(--accent) 35%, transparent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
          }}>💰</div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 30, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>
            Trackify
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Smart Expense Intelligence</p>
        </div>

        {/* Mode toggle */}
        <div style={{
          display: 'flex', background: 'var(--bg-card2)', borderRadius: 11,
          padding: 4, marginBottom: 24,
        }}>
          {[['login', 'Sign In'], ['signup', 'Create Account']].map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 9, fontSize: 13, fontWeight: 500,
                border: 'none', cursor: 'pointer', transition: 'all .2s',
                background: mode === m ? 'var(--accent)' : 'transparent',
                color: mode === m ? '#fff' : 'var(--muted)',
              }}
            >{label}</button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'signup' && (
              <input
                className="input-field"
                placeholder="Full name"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                autoComplete="name"
              />
            )}

            <input
              type="email"
              className="input-field"
              placeholder="Email address"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              autoComplete="email"
              required
            />

            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                className="input-field"
                placeholder="Password"
                style={{ paddingRight: 44 }}
                value={form.password}
                onChange={e => set('password', e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 4,
                }}
              >
                <Icon name={showPw ? 'eye-off' : 'eye'} size={15} />
              </button>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center', padding: '13px 0' }}>
              {loading ? <Spinner size={18} color="#fff" /> : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </div>
        </form>

        {/* Demo hint */}
        <div style={{
          marginTop: 18, padding: '11px 14px', borderRadius: 10,
          background: 'var(--accent-bg)', border: '1px solid color-mix(in srgb, var(--accent) 20%, transparent)',
          fontSize: 12, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.7,
        }}>
          🔑 Demo: <span style={{ color: 'var(--accent)' }}>demo@trackify.app</span> / <span style={{ color: 'var(--accent)' }}>password123</span>
        </div>
      </div>
    </div>
  );
}
