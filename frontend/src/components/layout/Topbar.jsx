import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from '../ui/Icon';
import TxnModal from '../modals/TxnModal';

const PAGE_NAMES = {
  '/':             'Dashboard',
  '/transactions': 'Transactions',
  '/analytics':    'Analytics',
  '/budget':       'Budget',
  '/settings':     'Settings',
};

export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);
  const page = PAGE_NAMES[location.pathname] || 'Trackify';

  return (
    <>
      <header style={{
        padding: '12px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {onMenuClick && (
            <button className="btn-icon" onClick={onMenuClick} style={{ padding: 7 }}>
              <Icon name="menu" size={16} />
            </button>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <span style={{ color: 'var(--muted)' }}>Trackify</span>
            <Icon name="chevron-right" size={13} color="var(--muted)" />
            <span style={{ fontWeight: 500, color: 'var(--text)' }}>{page}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Icon name="plus" size={14} color="#fff" />
            Quick Add
          </button>
        </div>
      </header>

      {showModal && (
        <TxnModal onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
