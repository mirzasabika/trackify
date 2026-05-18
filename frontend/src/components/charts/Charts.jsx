import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { fmtShort, getCatColor, CAT_COLORS } from '../../utils/helpers';

// ─── Shared Tooltip ──────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '10px 14px', fontSize: 12,
    }}>
      {label && <p style={{ color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill, margin: '2px 0' }}>
          {p.name}: {fmtShort(p.value)}
        </p>
      ))}
    </div>
  );
};

// ─── 6-Month Area Chart ──────────────────────────────────────
export function MonthlyAreaChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0}    />
          </linearGradient>
          <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}    />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => fmtShort(v).replace('₹', '')} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="income"  stroke="#10b981" strokeWidth={2} fill="url(#gInc)" name="Income"  />
        <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#gExp)" name="Expense" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Bar Chart ───────────────────────────────────────────────
export function MonthlyBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => fmtShort(v).replace('₹', '')} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="income"  fill="#10b981" radius={[4, 4, 0, 0]} name="Income"  maxBarSize={36} />
        <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expense" maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Savings Line Chart ──────────────────────────────────────
export function SavingsLineChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted)' }} axisLine={false} tickLine={false} tickFormatter={v => fmtShort(v).replace('₹', '')} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="savings" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', r: 3 }} name="Savings" />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Donut/Pie Chart ─────────────────────────────────────────
export function CategoryPieChart({ data = [], size = 'md' }) {
  const h   = size === 'sm' ? 120 : 160;
  const or  = size === 'sm' ? 45  : 60;
  const ir  = size === 'sm' ? 28  : 38;
  const colored = data.map((d, i) => ({ ...d, color: CAT_COLORS[i % CAT_COLORS.length] }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={h}>
        <PieChart>
          <Pie data={colored} cx="50%" cy="50%" innerRadius={ir} outerRadius={or} paddingAngle={2} dataKey="total">
            {colored.map((e, i) => <Cell key={i} fill={e.color} />)}
          </Pie>
          <Tooltip formatter={(v) => fmtShort(v)} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 12px', marginTop: 8 }}>
        {colored.slice(0, 8).map((c, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--muted)' }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: c.color }} />
            {c.category.split(' ')[0]}
          </div>
        ))}
      </div>
    </div>
  );
}
