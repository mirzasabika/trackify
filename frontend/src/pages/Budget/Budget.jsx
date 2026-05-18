import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import BudgetModal from '../../components/modals/BudgetModal';
import { useBudget, useCategoryAnalytics } from '../../hooks/useQueries';
import { fmt, fmtShort, currentMonth, CAT_ICONS, CAT_COLORS } from '../../utils/helpers';

export default function Budget() {
  const [showModal, setShowModal] = useState(false);

  const { data: budget, isLoading: lb } = useBudget();
  const { data: cats,   isLoading: lc } = useCategoryAnalytics({ type: 'expense', month: currentMonth() });

  const budgetPct   = budget ? Math.min(100, Math.round((budget.spent / budget.monthly_limit) * 100)) : 0;
  const budgetColor = budgetPct >= 90 ? 'var(--danger)' : budgetPct >= 70 ? 'var(--warning)' : 'var(--accent)';

  return (
    <div style={{ paddingBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <h2 className="page-title">Budget Control</h2>
          <p className="page-subtitle">Track spending against your monthly limit</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Icon name="target" size={14} color="#fff" />
          {budget ? 'Update Budget' : 'Set Budget'}
        </button>
      </div>

      {lb ? (
        <div className="card" style={{ padding: 24 }}><Skeleton height={180} /></div>
      ) : !budget ? (
        <div style={{
          background: 'var(--bg-card)', border: '2px dashed var(--border)',
          borderRadius: 16, padding: 48, textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🎯</div>
          <h3 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>
            No Budget Set
          </h3>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 22, maxWidth: 320, margin: '0 auto 22px' }}>
            Set a monthly spending limit and Trackify will track your progress and alert you when you're running low.
          </p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            Set Monthly Budget
          </button>
        </div>
      ) : (
        <>
          {/* Main budget card */}
          <div className="card" style={{
            padding: 26, marginBottom: 20,
            borderColor: budgetPct >= 90 ? 'var(--danger)' : 'var(--border)',
            borderWidth: budgetPct >= 90 ? 2 : 1,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>Monthly Budget</div>
                <div style={{ fontFamily: 'Syne', fontSize: 30, fontWeight: 800, color: 'var(--text)', letterSpacing: '-1px' }}>
                  {fmt(budget.monthly_limit)}
                </div>
              </div>
              <span style={{
                padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                background: budgetPct >= 90 ? 'var(--danger-bg)' : budgetPct >= 70 ? 'var(--warning-bg)' : 'var(--accent-bg)',
                color:      budgetPct >= 90 ? 'var(--danger)'    : budgetPct >= 70 ? 'var(--warning)'    : 'var(--accent)',
              }}>
                {budgetPct >= 90 ? '⚠ Over Budget' : budgetPct >= 70 ? '⚡ Near Limit' : '✅ On Track'}
              </span>
            </div>

            {/* 3 stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 22 }}>
              {[
                { label: 'Spent',     v: fmt(budget.spent),                               color: budgetColor },
                { label: 'Remaining', v: fmt(Math.max(0, budget.monthly_limit - budget.spent)), color: 'var(--accent)' },
                { label: 'Used',      v: `${budgetPct}%`,                                 color: budgetColor },
              ].map((x, i) => (
                <div key={i} style={{
                  background: 'var(--bg-card2)', borderRadius: 12,
                  padding: '14px 16px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6 }}>{x.label}</div>
                  <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, color: x.color }}>{x.v}</div>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="progress-bar" style={{ height: 12 }}>
              <div className="progress-fill" style={{
                width: `${budgetPct}%`,
                background: `linear-gradient(90deg, var(--accent), ${budgetColor})`,
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
              <span>₹0</span>
              <span>{fmtShort(budget.monthly_limit / 2)}</span>
              <span>{fmt(budget.monthly_limit)}</span>
            </div>
          </div>

          {/* Category spend breakdown */}
          <div className="card" style={{ padding: 22 }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 18 }}>
              Spending by Category
            </h4>
            {lc ? (
              <Skeleton height={200} />
            ) : (cats || []).length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: 24 }}>
                No expenses recorded this month.
              </p>
            ) : (
              (cats || []).map((c, i) => {
                const pct = budget ? Math.min(100, Math.round((c.total / budget.monthly_limit) * 100)) : 0;
                return (
                  <div key={i} style={{ marginBottom: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 18 }}>{CAT_ICONS[c.category] || '💳'}</span>
                        <div>
                          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{c.category}</span>
                          <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 8 }}>{c.count} transactions</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{fmt(c.total)}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{pct}% of budget</div>
                      </div>
                    </div>
                    <div className="progress-bar" style={{ height: 7 }}>
                      <div className="progress-fill" style={{
                        width: `${pct}%`,
                        background: pct >= 30
                          ? CAT_COLORS[i % CAT_COLORS.length]
                          : 'var(--accent)',
                      }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Budget tips */}
          <div style={{
            marginTop: 20, padding: 18, borderRadius: 14,
            background: 'var(--info-bg)', border: '1px solid color-mix(in srgb, var(--info) 25%, transparent)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Icon name="info" size={15} color="var(--info)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--info)' }}>Budget Tips</span>
            </div>
            <ul style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.8, paddingLeft: 16 }}>
              <li>The 50/30/20 rule: 50% needs, 30% wants, 20% savings.</li>
              <li>Track daily to catch overspending early in the month.</li>
              <li>Review your top 3 categories — they drive 80% of spending.</li>
            </ul>
          </div>
        </>
      )}

      {showModal && <BudgetModal current={budget} onClose={() => setShowModal(false)} />}
    </div>
  );
}
