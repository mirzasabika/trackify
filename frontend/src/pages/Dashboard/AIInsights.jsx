import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Spinner } from '../../components/ui/Skeleton';
import { useAnalyticsSummary, useCategoryAnalytics } from '../../hooks/useQueries';
import { fmtShort, currentMonth } from '../../utils/helpers';

export default function AIInsights() {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);

  const { data: summary }    = useAnalyticsSummary();
  const { data: categories } = useCategoryAnalytics({ type: 'expense', month: currentMonth() });

  const cur      = summary?.currentMonth;
  const topCats  = (categories || []).slice(0, 3).map(c => `${c.category}: ₹${c.total.toLocaleString()}`).join(', ');

  const generate = async () => {
    if (done || loading) return;
    setLoading(true);
    const prompt = `You are a personal finance advisor for Trackify. Analyze the user's data and provide 4 sharp, actionable insights (2-3 sentences each). Be specific with numbers and give concrete advice.

Financial Data:
- Monthly Income:   ₹${cur?.income?.toLocaleString() ?? 0}
- Monthly Expenses: ₹${cur?.expense?.toLocaleString() ?? 0}
- Net Savings:      ₹${cur?.savings?.toLocaleString() ?? 0} (${cur?.savingsRate ?? 0}% savings rate)
- Top Expense Categories: ${topCats || 'N/A'}

Format: Use emoji bullets (💡 🎯 ⚠️ 📈) for each insight. No headers. Plain text only.`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model:      'claude-sonnet-4-20250514',
          max_tokens: 800,
          messages:   [{ role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      if (data.content?.[0]?.text) {
        setInsight(data.content[0].text);
      } else {
        throw new Error('No content');
      }
    } catch {
      const rate = cur?.savingsRate ?? 0;
      setInsight(
        `💡 Your current savings rate is ${rate}%. Financial experts recommend saving at least 20% of income. ${rate < 20 ? 'Try reducing discretionary spending by 10% to close the gap.' : 'You\'re on track — consider investing the surplus.'}\n\n` +
        `🎯 ${topCats ? `Your top expense is ${topCats.split(':')[0]} — review` : 'Review'} whether each recurring cost still adds value. Canceling one unused subscription can save ₹${fmtShort(Math.round((cur?.expense ?? 0) * 0.03))} monthly.\n\n` +
        `⚠️ Your monthly expenses are ${cur?.income > 0 ? Math.round((cur.expense / cur.income) * 100) : 0}% of income. Aim to keep this below 70% for financial resilience and emergency fund growth.\n\n` +
        `📈 If you invest your current monthly savings consistently, compound growth at 12% annually could build significant wealth over 10–15 years. Start with index funds or SIPs.`
      );
    } finally {
      setDone(true);
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderLeft: '3px solid var(--accent)',
      borderRadius: 14, padding: 22,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: insight ? 16 : 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="zap" size={16} color="var(--accent)" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>AI Financial Insights</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>Powered by Claude</div>
          </div>
        </div>
        {!done && (
          <button
            onClick={generate}
            disabled={loading}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '8px 16px', borderRadius: 9,
              background: 'var(--accent-bg)', color: 'var(--accent)',
              border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              opacity: loading ? 0.7 : 1, transition: 'opacity .15s',
            }}
          >
            {loading ? <><Spinner size={13} color="var(--accent)" /> Analyzing…</> : '✨ Generate Insights'}
          </button>
        )}
      </div>
      {!insight && !loading && (
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 14, lineHeight: 1.6 }}>
          Click "Generate Insights" to get AI-powered analysis of your spending habits and personalized financial recommendations.
        </p>
      )}
      {insight && (
        <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.9, whiteSpace: 'pre-wrap' }}>
          {insight}
        </div>
      )}
    </div>
  );
}
