export function Skeleton({ width = '100%', height = 20, className = '' }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: 8 }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton width={80} height={12} />
        <Skeleton width={34} height={34} className="rounded-lg" />
      </div>
      <Skeleton width={120} height={24} />
      <Skeleton width={90} height={11} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
      <Skeleton width={40} height={40} className="rounded-xl" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Skeleton width="40%" height={13} />
        <Skeleton width="60%" height={11} />
      </div>
      <Skeleton width={80} height={13} />
    </div>
  );
}

export function Spinner({ size = 20, color = 'var(--accent)' }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%',
        border: `2px solid color-mix(in srgb, ${color} 25%, transparent)`,
        borderTopColor: color,
        animation: 'spin 0.8s linear infinite',
        flexShrink: 0,
      }}
    />
  );
}

export function LoadingPage() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', flexDirection: 'column', gap: 16,
      background: 'var(--bg-primary)',
    }}>
      <div style={{ fontSize: 32 }}>💰</div>
      <Spinner size={28} />
      <p style={{ color: 'var(--muted)', fontSize: 13 }}>Loading Trackify…</p>
    </div>
  );
}
