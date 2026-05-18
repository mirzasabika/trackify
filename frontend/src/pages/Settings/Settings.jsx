import { useState } from 'react';
import toast from 'react-hot-toast';
import Icon from '../../components/ui/Icon';
import { Spinner } from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { authAPI } from '../../api/services';
import { initials } from '../../utils/helpers';

function Section({ title, desc, emoji, children }) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11, background: 'var(--bg-card2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>{emoji}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{title}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{desc}</div>
          </div>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { dark, toggle }             = useTheme();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '' });
  const [pwForm,      setPwForm]      = useState({ currentPassword: '', newPassword: '' });
  const [editProfile, setEditProfile] = useState(false);
  const [editPw,      setEditPw]      = useState(false);
  const [loading,     setLoading]     = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) return;
    setLoading(true);
    try {
      await authAPI.updateProfile(profileForm);
      updateUser({ name: profileForm.name });
      toast.success('Profile updated!');
      setEditProfile(false);
    } finally { setLoading(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) { toast.error('New password min 6 chars'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '' });
      setEditPw(false);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ paddingBottom: 32 }}>
      <div className="page-header">
        <h2 className="page-title">Settings</h2>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 680 }}>

        {/* Profile */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: editProfile ? 20 : 0 }}>
            <div style={{
              width: 54, height: 54, borderRadius: 14,
              background: 'var(--accent-bg)', border: '2px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color: 'var(--accent)',
            }}>
              {initials(user?.name)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)' }}>{user?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{user?.email}</div>
            </div>
            <button
              className="btn-secondary"
              onClick={() => setEditProfile(p => !p)}
              style={{ fontSize: 12, padding: '7px 14px' }}
            >
              <Icon name="edit" size={13} /> {editProfile ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editProfile && (
            <form onSubmit={saveProfile}>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
                  Display Name
                </label>
                <input
                  className="input-field"
                  value={profileForm.name}
                  onChange={e => setProfileForm({ name: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? <Spinner size={14} color="#fff" /> : 'Save Profile'}
              </button>
            </form>
          )}
        </div>

        {/* Appearance */}
        <Section title="Appearance" desc="Toggle between dark and light themes" emoji="🎨">
          <button
            onClick={toggle}
            style={{
              width: 52, height: 28, borderRadius: 999, border: 'none',
              background: dark ? 'var(--accent)' : 'var(--border)',
              position: 'relative', cursor: 'pointer', transition: 'background .3s', flexShrink: 0,
            }}
          >
            <div style={{
              position: 'absolute', top: 4, width: 20, height: 20, borderRadius: '50%',
              background: '#fff', transition: 'left .3s',
              left: dark ? 28 : 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11,
            }}>
              {dark ? '🌙' : '☀️'}
            </div>
          </button>
        </Section>

        {/* Password */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editPw ? 20 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--bg-card2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🔒</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Password</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>Update your account password</div>
              </div>
            </div>
            <button className="btn-secondary" onClick={() => setEditPw(p => !p)} style={{ fontSize: 12, padding: '7px 14px' }}>
              {editPw ? 'Cancel' : 'Change'}
            </button>
          </div>
          {editPw && (
            <form onSubmit={changePassword}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Current password"
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
                  required
                />
                <input
                  type="password"
                  className="input-field"
                  placeholder="New password (min 6 chars)"
                  value={pwForm.newPassword}
                  onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                  required
                  minLength={6}
                />
                <button type="submit" className="btn-primary" disabled={loading} style={{ alignSelf: 'flex-start' }}>
                  {loading ? <Spinner size={14} color="#fff" /> : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Currency */}
        <Section title="Currency & Region" desc="Indian Rupee (₹) · en-IN locale" emoji="🌍">
          <span className="badge badge-income">INR</span>
        </Section>

        {/* Security */}
        <Section title="Security" desc="JWT authentication · bcrypt password hashing" emoji="🛡️">
          <span className="badge badge-income">Active</span>
        </Section>

        {/* Notifications */}
        <Section title="Notifications" desc="Budget alerts and spending reminders" emoji="🔔">
          <span className="badge badge-income">Enabled</span>
        </Section>

        {/* Logout */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--danger-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🚪</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Sign Out</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>Sign out of your Trackify account</div>
              </div>
            </div>
            <button
              onClick={() => { logout(); window.location.href = '/login'; }}
              className="btn-danger"
              style={{ padding: '9px 16px' }}
            >
              <Icon name="logout" size={13} /> Sign Out
            </button>
          </div>
        </div>

        {/* Version */}
        <div style={{
          padding: 16, borderRadius: 14, background: 'var(--accent-bg)',
          border: '1px solid color-mix(in srgb, var(--accent) 20%, transparent)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 4 }}>
            Trackify v1.0.0 — Production Ready
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
            React 18 · Node.js · Express · MySQL · JWT · React Query · Recharts
          </div>
        </div>
      </div>
    </div>
  );
}
