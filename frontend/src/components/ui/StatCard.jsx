import Icon from './Icon';

export default function StatCard({ label, value, sub, icon, iconColor, iconBg, trend, delay = 0 }) {
  const trendUp = trend > 0;
  return (
    <div className="stat-card" style={{ animationDelay: `${delay}ms` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: iconBg || 'var(--accent-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name={icon} size={16} color={iconColor || 'var(--accent)'} />
        </div>
      </div>
      <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>
        {value}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
        {trend !== undefined && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: 11, fontWeight: 600,
            color: trendUp ? 'var(--accent)' : 'var(--danger)',
          }}>
            <Icon name={trendUp ? 'arrow-up' : 'arrow-down'} size={12} color={trendUp ? 'var(--accent)' : 'var(--danger)'} />
            {Math.abs(trend)}%
          </span>
        )}
        {sub && <span style={{ fontSize: 11, color: 'var(--muted)' }}>{sub}</span>}
      </div>
    </div>
  );
}
