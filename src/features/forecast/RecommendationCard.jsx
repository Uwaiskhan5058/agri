export default function RecommendationCard({ recommendation }) {
  if (!recommendation) return null;

  const config = {
    SELL: { className: 'recommendation-sell', icon: '📈', label: 'Sell Now!', color: 'var(--color-sell)' },
    HOLD: { className: 'recommendation-hold', icon: '⏳', label: 'Hold', color: 'var(--color-hold)' },
    WAIT: { className: 'recommendation-wait', icon: '🛑', label: 'Wait', color: 'var(--color-wait)' },
  };

  const cfg = config[recommendation.action] || config.HOLD;

  return (
    <div className="card recommendation-card animate-scale-in">
      <div className={`recommendation-indicator ${cfg.className}`}>
        {cfg.icon}
      </div>
      <div className="recommendation-label" style={{ color: cfg.color }}>
        {cfg.label}
      </div>
      <div className="recommendation-reason">
        {recommendation.reason}
      </div>
      <div className="recommendation-confidence">
        <span>Confidence:</span>
        <div className="confidence-bar">
          <div
            className="confidence-fill"
            style={{ width: `${recommendation.confidence}%` }}
          />
        </div>
        <span style={{ fontWeight: 700 }}>{recommendation.confidence}%</span>
      </div>
      {recommendation.optimalWindow && (
        <div style={{ marginTop: 'var(--space-3)', fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-500)' }}>
          📅 Best window: <strong style={{ color: 'var(--color-neutral-700)' }}>{recommendation.optimalWindow}</strong>
        </div>
      )}
    </div>
  );
}
