import { useState } from 'react';
import { MonthlyBarChart, SavingsLineChart, CategoryPieChart } from '../../components/charts/Charts';
import { Skeleton } from '../../components/ui/Skeleton';
import Icon from '../../components/ui/Icon';
import { useAnalyticsSummary, useMonthlyAnalytics, useCategoryAnalytics } from '../../hooks/useQueries';
import { fmtShort, currentMonth, CAT_COLORS } from '../../utils/helpers';

export default function Analytics() {
  const [months, setMonths] = useState(6);

  const { data: summary,    isLoading: ls } = useAnalyticsSummary();
  const { data: monthly,    isLoading: lm } = useMonthlyAnalytics(months);
  const { data: categories, isLoading: lc } = useCategoryAnalytics({ type: 'expense', month: currentMonth() });

  const cur     = summary?.currentMonth;
  const allTime = summary?.allTime;

  const chartData = monthly?.map(m => ({
    ...m,
    month: new Date(m.month + '-01').toLocaleDateString('en', { month: 'short' }),
  })) || [];

  const totalExp = categories?.reduce((s, c) => s + c.total, 0) || 0;

  return (
    <div style={{ paddingBottom: 32 }}>
      <div className="page-header">
        <h2 className="page-title">Analytics</h2>
        <p className="page-subtitle">Financial insights & spending patterns</p>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Income',    v: fmtShort(allTime?.total_income ?? 0),                              icon: 'arrow-up',    ic: 'var(--accent)', ib: 'var(--accent-bg)' },
          { label: 'Total Expenses',  v: fmtShort(allTime?.total_expense ?? 0),                             icon: 'arrow-down',  ic: 'var(--danger)', ib: 'var(--danger-bg)' },
          { label: 'Savings Rate',    v: cur?.savingsRate ? `${cur.savingsRate}%` : '—',                    icon: 'trending',    ic: 'var(--info)',   ib: 'var(--info-bg)' },
        ].map((x, i) => (
          ls
            ? <div key={i} className="card" style={{ padding: 20 }}><Skeleton height={60} /></div>
            : (
              <div key={i} className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', animation: `fadeIn .4s ease ${i * 60}ms both` }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6 }}>{x.label}</div>
                  <div style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>{x.v}</div>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: x.ib, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={x.icon} size={18} color={x.ic} />
                </div>
              </div>
            )
        ))}
      </div>

      {/* Month range selector */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginBottom: 16 }}>
        {[3, 6, 12].map(m => (
          <button
            key={m}
            onClick={() => setMonths(m)}
            style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              border: '1px solid var(--border)', cursor: 'pointer',
              background: months === m ? 'var(--accent)' : 'var(--bg-card)',
              color: months === m ? '#fff' : 'var(--muted)',
              transition: 'all .15s',
            }}
          >{m}M</button>
        ))}
      </div>

      {/* Monthly bar chart */}
      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 18 }}>
          Income vs Expenses — Last {months} Months
        </h4>
        {lm ? <Skeleton height={220} /> : <MonthlyBarChart data={chartData} />}
      </div>

      {/* Savings trend + Category bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card" style={{ padding: 22 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Savings Trend</h4>
          <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 14 }}>
            Avg: {fmtShort(Math.round((chartData.reduce((s, m) => s + (m.savings || 0), 0)) / Math.max(chartData.length, 1)))} / month
          </p>
          {lm ? <Skeleton height={160} /> : <SavingsLineChart data={chartData} />}
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>
            Category Breakdown
          </h4>
          {lc
            ? <Skeleton height={180} />
            : (categories || []).slice(0, 7).map((c, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text)' }}>{c.category}</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>
                    {fmtShort(c.total)} · {totalExp > 0 ? Math.round((c.total / totalExp) * 100) : 0}%
                  </span>
                </div>
                <div className="progress-bar" style={{ height: 6 }}>
                  <div className="progress-fill" style={{
                    width: `${totalExp > 0 ? Math.round((c.total / totalExp) * 100) : 0}%`,
                    background: CAT_COLORS[i % CAT_COLORS.length],
                  }} />
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Pie distribution */}
      <div className="card" style={{ padding: 22 }}>
        <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
          Expense Distribution This Month
        </h4>
        <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
          Total: {fmtShort(totalExp)}
        </p>
        {lc
          ? <Skeleton height={200} />
          : categories?.length
            ? (
              <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ width: 200, flexShrink: 0 }}>
                  <CategoryPieChart data={categories} />
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  {(categories || []).map((c, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '7px 0', borderBottom: i < categories.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: CAT_COLORS[i % CAT_COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: 'var(--text)' }}>{c.category}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                        <span style={{ color: 'var(--muted)' }}>{c.count} txns</span>
                        <span style={{ fontWeight: 600, color: 'var(--text)' }}>{fmtShort(c.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
            : <p style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: 24 }}>No expense data this month.</p>
        }
      </div>
    </div>
  );
}
