import { getCurrentPrices, formatPrice } from '../../services/priceService';

export default function PriceTicker() {
  const prices = getCurrentPrices();

  return (
    <div className="price-ticker">
      <div className="price-ticker-track">
        {[...prices, ...prices].map((p, i) => (
          <div key={i} className="price-ticker-item">
            <span>{p.emoji}</span>
            <span className="price-ticker-name">{p.commodity}</span>
            <span className="price-ticker-value">{formatPrice(p.price)}</span>
            <span className={p.change.direction === 'up' ? 'price-up' : p.change.direction === 'down' ? 'price-down' : ''}>
              {p.change.direction === 'up' ? '▲' : p.change.direction === 'down' ? '▼' : '•'}
              {p.change.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
