import { useState, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/ui/StatCard';
import { SkeletonCard, SkeletonRow, Skeleton } from '../../components/ui/Skeleton';
import TxnModal from '../../components/modals/TxnModal';
import Icon from '../../components/ui/Icon';
import { MonthlyAreaChart, CategoryPieChart } from '../../components/charts/Charts';
import {
  useAnalyticsSummary, useMonthlyAnalytics,
  useCategoryAnalytics, useTransactions, useBudget,
} from '../../hooks/useQueries';
import { fmt, fmtShort, fmtDate, CAT_ICONS, currentMonth } from '../../utils/helpers';

// Lazy-load AI insights
const AIInsights = lazy(() => import('./AIInsights'));

export default function Dashboard() {
  const [showModal, setShowModal] = useState(false);

  const { data: summary,    isLoading: loadSum  } = useAnalyticsSummary();
  const { data: monthly,    isLoading: loadMon  } = useMonthlyAnalytics(6);
  const { data: categories, isLoading: loadCat  } = useCategoryAnalytics({ type: 'expense', month: currentMonth() });
  const { data: txnData,    isLoading: loadTxn  } = useTransactions({ limit: 6, sortBy: 'date', order: 'DESC' });
  const { data: budget,     isLoading: loadBudg } = useBudget();

  const cur       = summary?.currentMonth;
  const changes   = summary?.changes;
  const recentTxn = txnData?.data || [];

  const budgetPct  = budget ? Math.min(100, Math.round((budget.spent / budget.monthly_limit) * 100)) : 0;
  const budgetColor = budgetPct >= 90 ? 'var(--danger)' : budgetPct >= 70 ? 'var(--warning)' : 'var(--accent)';

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} overview
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Icon name="plus" size={14} color="#fff" />
          Add Transaction
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 24 }}>
        {loadSum ? (
          [0,1,2,3].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard label="Monthly Income"   value={fmtShort(cur?.income ?? 0)}   sub="This month" icon="arrow-up"    iconColor="var(--accent)"  iconBg="var(--accent-bg)"  trend={+changes?.income}  delay={0}   />
            <StatCard label="Monthly Expenses"  value={fmtShort(cur?.expense ?? 0)}  sub="This month" icon="arrow-down"  iconColor="var(--danger)"  iconBg="var(--danger-bg)"  trend={+changes?.expense} delay={60}  />
            <StatCard label="Net Savings"       value={fmtShort(cur?.savings ?? 0)}  sub={cur?.savingsRate ? `${cur.savingsRate}% rate` : ''} icon="trending" iconColor="var(--info)"   iconBg="var(--info-bg)"  delay={120} />
            <StatCard label="All-Time Balance"  value={fmtShort((summary?.allTime?.total_income ?? 0) - (summary?.allTime?.total_expense ?? 0))} sub={`${summary?.allTime?.total_txns ?? 0} transactions`} icon="dollar" iconColor="var(--warning)" iconBg="var(--warning-bg)" delay={180} />
          </>
        )}
      </div>

      {/* Budget bar */}
      {!loadBudg && budget && (
        <div style={{
          background: 'var(--bg-card)', border: `1px solid ${budgetPct >= 90 ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 14, padding: 18, marginBottom: 24,
          animation: 'fadeIn .4s ease',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="target" size={15} color={budgetColor} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Monthly Budget</span>
              {budgetPct >= 90 && <span className="badge badge-expense">⚠ Over limit</span>}
              {budgetPct >= 70 && budgetPct < 90 && <span className="badge badge-warning">⚡ Near limit</span>}
            </div>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              {fmtShort(budget.spent)} / {fmtShort(budget.monthly_limit)}
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${budgetPct}%`, background: budgetColor }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 7, fontSize: 11, color: 'var(--muted)' }}>
            <span>{budgetPct}% used</span>
            <span>{fmtShort(Math.max(0, budget.monthly_limit - budget.spent))} remaining</span>
          </div>
        </div>
      )}

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>
            6-Month Trend
          </h4>
          {loadMon ? <Skeleton height={200} /> : <MonthlyAreaChart data={monthly?.map(m => ({ ...m, month: m.month?.slice(5) }))} />}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 16 }}>
            Expenses This Month
          </h4>
          {loadCat
            ? <Skeleton height={160} />
            : categories?.length
              ? <CategoryPieChart data={categories} />
              : <p style={{ color: 'var(--muted)', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>No expenses yet</p>
          }
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Recent Transactions</h4>
          <Link to="/transactions" style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 500 }}>View all →</Link>
        </div>
        {loadTxn
          ? [0,1,2,3].map(i => <SkeletonRow key={i} />)
          : recentTxn.length === 0
            ? <p style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: 24 }}>No transactions yet. Add your first!</p>
            : recentTxn.map((txn, i) => (
                <div
                  key={txn.id}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 0',
                    borderBottom: i < recentTxn.length - 1 ? '1px solid var(--border)' : 'none',
                    animation: `slideIn .3s ease ${i * 40}ms both`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: 11, fontSize: 17, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: txn.type === 'income' ? 'var(--accent-bg)' : 'var(--danger-bg)',
                    }}>
                      {CAT_ICONS[txn.category] || '💳'}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>{txn.category}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                        {txn.note || fmtDate(txn.date)}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize: 13, fontWeight: 700,
                      color: txn.type === 'income' ? 'var(--accent)' : 'var(--danger)',
                    }}>
                      {txn.type === 'income' ? '+' : '-'}{fmtShort(txn.amount)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtDate(txn.date)}</div>
                  </div>
                </div>
              ))
        }
      </div>

      {/* AI Insights (lazy) */}
      <Suspense fallback={
        <div className="card" style={{ padding: 22 }}>
          <Skeleton height={14} width={160} style={{ marginBottom: 12 }} />
          <Skeleton height={12} />
          <Skeleton height={12} style={{ marginTop: 8 }} />
          <Skeleton height={12} width="70%" style={{ marginTop: 8 }} />
        </div>
      }>
        <AIInsights />
      </Suspense>

      {showModal && <TxnModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
