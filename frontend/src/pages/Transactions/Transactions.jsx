import { useState, useCallback } from 'react';
import Icon from '../../components/ui/Icon';
import { SkeletonRow } from '../../components/ui/Skeleton';
import TxnModal from '../../components/modals/TxnModal';
import { useTransactions, useDeleteTransaction } from '../../hooks/useQueries';
import { useDebounce } from '../../hooks/useDebounce';
import { fmt, fmtDate, fmtShort, CAT_ICONS, CATEGORIES, exportCSV } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Transactions() {
  const [page,        setPage]      = useState(1);
  const [search,      setSearch]    = useState('');
  const [filterType,  setFilterType]  = useState('');
  const [filterCat,   setFilterCat]   = useState('');
  const [sortBy,      setSortBy]     = useState('date');
  const [order,       setOrder]      = useState('DESC');
  const [editTxn,     setEditTxn]    = useState(null);
  const [showModal,   setShowModal]  = useState(false);
  const [selected,    setSelected]  = useState(new Set());

  const debouncedSearch = useDebounce(search, 400);
  const deleteMutation  = useDeleteTransaction();

  const params = {
    page,
    limit:    15,
    search:   debouncedSearch || undefined,
    type:     filterType || undefined,
    category: filterCat  || undefined,
    sortBy,
    order,
  };

  const { data, isLoading } = useTransactions(params);
  const transactions = data?.data || [];
  const pagination   = data?.pagination || {};

  const openEdit = (txn) => { setEditTxn(txn); setShowModal(true); };
  const openAdd  = ()    => { setEditTxn(null); setShowModal(true); };

  const handleDelete = useCallback(async (id) => {
    if (!confirm('Delete this transaction?')) return;
    await deleteMutation.mutateAsync(id);
  }, [deleteMutation]);

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleExport = () => {
    exportCSV(transactions, 'trackify-transactions');
    toast.success('CSV exported!');
  };

  const resetFilters = () => {
    setSearch(''); setFilterType(''); setFilterCat('');
    setSortBy('date'); setOrder('DESC'); setPage(1);
  };

  const hasFilters = search || filterType || filterCat;

  const inp = {
    padding: '9px 14px', borderRadius: 10, border: '1px solid var(--border)',
    background: 'var(--bg-input)', color: 'var(--text)', fontSize: 13,
    outline: 'none', transition: 'border .2s',
  };

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
        <div>
          <h2 className="page-title">Transactions</h2>
          <p className="page-subtitle">
            {pagination.total ?? 0} total records
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary" onClick={handleExport}>
            <Icon name="download" size={14} /> Export CSV
          </button>
          <button className="btn-primary" onClick={openAdd}>
            <Icon name="plus" size={14} color="#fff" /> Add
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <Icon name="search" size={14} color="var(--muted)" />
          </div>
          <input
            placeholder="Search category or note…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={{ ...inp, paddingLeft: 38, width: '100%' }}
          />
        </div>

        <select value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }} style={inp}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} style={inp}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
        </select>

        <select value={`${sortBy}_${order}`} onChange={e => {
          const [sb, ord] = e.target.value.split('_');
          setSortBy(sb); setOrder(ord); setPage(1);
        }} style={inp}>
          <option value="date_DESC">Newest First</option>
          <option value="date_ASC">Oldest First</option>
          <option value="amount_DESC">Highest Amount</option>
          <option value="amount_ASC">Lowest Amount</option>
        </select>

        {hasFilters && (
          <button onClick={resetFilters} className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
            <Icon name="x" size={13} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden', marginBottom: 18 }}>
        {/* Column headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '36px 1fr 100px 80px 110px 90px',
          gap: 8, padding: '10px 20px',
          borderBottom: '1px solid var(--border)',
          fontSize: 11, fontWeight: 600,
          color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>
          <div />
          <div>Transaction</div>
          <div>Category</div>
          <div>Type</div>
          <div style={{ textAlign: 'right' }}>Amount</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {isLoading
          ? [0,1,2,3,4,5].map(i => <SkeletonRow key={i} />)
          : transactions.length === 0
            ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--muted)' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
                <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)', marginBottom: 6 }}>No transactions found</p>
                <p style={{ fontSize: 13 }}>Try adjusting your filters or add a new transaction.</p>
              </div>
            )
            : transactions.map((txn, i) => (
              <div
                key={txn.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '36px 1fr 100px 80px 110px 90px',
                  gap: 8, padding: '13px 20px', alignItems: 'center',
                  borderBottom: i < transactions.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background .1s',
                  animation: `slideIn .3s ease ${i * 25}ms both`,
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--hover)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selected.has(txn.id)}
                  onChange={() => toggleSelect(txn.id)}
                  style={{ cursor: 'pointer', accentColor: 'var(--accent)', width: 15, height: 15 }}
                />

                {/* Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 11, flexShrink: 0,
                    background: txn.type === 'income' ? 'var(--accent-bg)' : 'var(--danger-bg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
                  }}>
                    {CAT_ICONS[txn.category] || '💳'}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}>
                      {txn.note || txn.category}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                      {fmtDate(txn.date)}
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {txn.category}
                </div>

                {/* Type badge */}
                <div>
                  <span className={`badge badge-${txn.type}`}>
                    {txn.type}
                  </span>
                </div>

                {/* Amount */}
                <div style={{
                  fontSize: 13, fontWeight: 700, textAlign: 'right',
                  color: txn.type === 'income' ? 'var(--accent)' : 'var(--danger)',
                }}>
                  {txn.type === 'income' ? '+' : '-'}{fmt(txn.amount)}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => openEdit(txn)}
                    style={{
                      padding: '6px 8px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: 'var(--info-bg)', color: 'var(--info)', display: 'flex',
                    }}
                    title="Edit"
                  >
                    <Icon name="edit" size={13} />
                  </button>
                  <button
                    onClick={() => handleDelete(txn.id)}
                    style={{
                      padding: '6px 8px', borderRadius: 8, border: 'none', cursor: 'pointer',
                      background: 'var(--danger-bg)', color: 'var(--danger)', display: 'flex',
                    }}
                    title="Delete"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))
        }
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <button
            className="btn-secondary"
            style={{ padding: '7px 14px', opacity: page === 1 ? 0.4 : 1 }}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >← Prev</button>
          {Array.from({ length: Math.min(7, pagination.totalPages) }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setPage(p)}
              style={{
                width: 34, height: 34, borderRadius: 9, fontSize: 13, cursor: 'pointer',
                border: '1px solid var(--border)',
                background: page === p ? 'var(--accent)' : 'var(--bg-card)',
                color: page === p ? '#fff' : 'var(--text)',
                fontWeight: page === p ? 600 : 400,
              }}
            >{p}</button>
          ))}
          <button
            className="btn-secondary"
            style={{ padding: '7px 14px', opacity: page === pagination.totalPages ? 0.4 : 1 }}
            onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
          >Next →</button>
        </div>
      )}

      {showModal && (
        <TxnModal txn={editTxn} onClose={() => { setShowModal(false); setEditTxn(null); }} />
      )}
    </div>
  );
}
