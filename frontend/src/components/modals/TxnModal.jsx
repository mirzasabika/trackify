import { useState } from 'react';
import Icon from '../ui/Icon';
import { Spinner } from '../ui/Skeleton';
import { useCreateTransaction, useUpdateTransaction } from '../../hooks/useQueries';
import { CATEGORIES, CAT_ICONS, todayISO } from '../../utils/helpers';

export default function TxnModal({ txn, onClose }) {
  const isEdit = !!txn;
  const [form, setForm] = useState({
    type:     txn?.type     || 'expense',
    amount:   txn?.amount   || '',
    category: txn?.category || CATEGORIES[0],
    date:     txn?.date?.slice(0, 10) || todayISO(),
    note:     txn?.note     || '',
  });

  const create = useCreateTransaction();
  const update = useUpdateTransaction();
  const loading = create.isPending || update.isPending;

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || +form.amount <= 0) return;
    const payload = { ...form, amount: +form.amount };
    if (isEdit) await update.mutateAsync({ id: txn.id, data: payload });
    else        await create.mutateAsync(payload);
    onClose();
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h3 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>
            {isEdit ? 'Edit Transaction' : 'New Transaction'}
          </h3>
          <button className="btn-icon" onClick={onClose} style={{ padding: 7 }}>
            <Icon name="x" size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Type toggle */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 18, background: 'var(--bg-card2)', borderRadius: 11, padding: 4 }}>
            {['expense', 'income'].map(t => (
              <button
                type="button"
                key={t}
                onClick={() => set('type', t)}
                style={{
                  flex: 1, padding: '9px 0', borderRadius: 9, fontSize: 13,
                  fontWeight: 500, border: 'none', cursor: 'pointer',
                  background: form.type === t
                    ? t === 'expense' ? 'var(--danger)' : 'var(--accent)'
                    : 'transparent',
                  color: form.type === t ? '#fff' : 'var(--muted)',
                  transition: 'all .2s',
                }}
              >
                {t === 'expense' ? '↓ Expense' : '↑ Income'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Amount */}
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>
                Amount (₹)
              </label>
              <input
                type="number"
                className="input-field"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={e => set('amount', e.target.value)}
                required
                autoFocus
              />
            </div>

            {/* Category */}
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>
                Category
              </label>
              <select className="select-field" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>
                Date
              </label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={e => set('date', e.target.value)}
                required
              />
            </div>

            {/* Note */}
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>
                Note <span style={{ fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                className="input-field"
                placeholder="What's this for?"
                value={form.note}
                onChange={e => set('note', e.target.value)}
                maxLength={255}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 2, justifyContent: 'center' }}>
                {loading ? <Spinner size={16} color="#fff" /> : isEdit ? 'Update' : 'Add Transaction'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
