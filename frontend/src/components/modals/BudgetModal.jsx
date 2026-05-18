import { useState } from 'react';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Skeleton';
import { useSetBudget } from '../../hooks/useQueries';
import { fmt } from '../../utils/helpers';

export default function BudgetModal({ current, onClose }) {
  const [limit, setLimit] = useState(current?.monthly_limit || '');
  const { mutateAsync, isPending } = useSetBudget();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!limit || +limit <= 0) return;
    await mutateAsync({ monthly_limit: +limit });
    onClose();
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h3 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
            {current ? 'Update Budget' : 'Set Monthly Budget'}
          </h3>
          <button className="btn-icon" onClick={onClose} style={{ padding: 7 }}>
            <Icon name="x" size={14} />
          </button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
          Set your total monthly spending limit. We'll track your progress and alert you when you're running low.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>
              Monthly Budget (₹)
            </label>
            <input
              type="number"
              className="input-field"
              style={{ fontSize: 16 }}
              placeholder="e.g. 60000"
              min="1"
              value={limit}
              onChange={e => setLimit(e.target.value)}
              autoFocus
              required
            />
            {limit > 0 && (
              <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                Daily limit: ≈ {fmt(Math.round(limit / 30))} / day
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isPending} style={{ flex: 2, justifyContent: 'center' }}>
              {isPending ? <Spinner size={16} color="#fff" /> : 'Save Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
