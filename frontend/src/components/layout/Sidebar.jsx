import { NavLink, useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { initials } from '../../utils/helpers';

const NAV = [
  { to: '/',             icon: 'home',     label: 'Dashboard' },
  { to: '/transactions', icon: 'dollar',   label: 'Transactions' },
  { to: '/analytics',    icon: 'chart',    label: 'Analytics' },
  { to: '/budget',       icon: 'target',   label: 'Budget' },
  { to: '/settings',     icon: 'settings', label: 'Settings' },
];

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={{
      width: 220, background: 'var(--bg-card)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      height: '100%', flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--accent-bg)', border: '1px solid color-mix(in srgb,var(--accent) 30%,transparent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
            }}>💰</div>
            <span style={{ fontFamily: 'Syne', fontSize: 19, fontWeight: 800, color: 'var(--text)' }}>
              Trackify
            </span>
          </div>
          {onClose && (
            <button className="btn-icon" onClick={onClose} style={{ padding: 6 }}>
              <Icon name="x" size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon name={icon} size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid var(--border)' }}>
        <button className="nav-item" onClick={toggle} style={{ marginBottom: 2 }}>
          <Icon name={dark ? 'sun' : 'moon'} size={15} />
          {dark ? 'Light Mode' : 'Dark Mode'}
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 12px', marginTop: 4,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'var(--accent-bg)', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Syne', fontSize: 11, fontWeight: 700, color: 'var(--accent)',
          }}>
            {initials(user?.name)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 12, fontWeight: 500, color: 'var(--text)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{user?.name}</div>
            <div style={{ fontSize: 10, color: 'var(--muted)' }}>Pro Plan</div>
          </div>
          <button
            onClick={handleLogout}
            className="btn-icon"
            style={{ padding: 6, flexShrink: 0 }}
            title="Sign out"
          >
            <Icon name="logout" size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
