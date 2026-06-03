import { useState } from 'react';
import { getCurrentPrices, getHistoricalPrices, formatPrice } from '../../services/priceService';
import PriceChart from './PriceChart';

export default function PricesPage() {
  const [search, setSearch] = useState('');
  const [selectedCommodity, setSelectedCommodity] = useState(null);
  const prices = getCurrentPrices();

  const filtered = prices.filter(p =>
    p.commodity.toLowerCase().includes(search.toLowerCase())
  );

  const historicalData = selectedCommodity ? getHistoricalPrices(selectedCommodity) : null;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">📊 Market Prices</h1>
        <span className="text-muted text-sm">🔄 Updates every 5 min</span>
      </div>

      <div className="form-group" style={{ maxWidth: 400 }}>
        <input
          type="text"
          className="form-input"
          placeholder="🔍 Search commodity..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="card card-solid" style={{ overflow: 'auto' }}>
        <table className="price-table">
          <thead>
            <tr>
              <th>Commodity</th>
              <th>Market</th>
              <th>Price (₹/quintal)</th>
              <th>Change</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr
                key={p.commodity}
                onClick={() => setSelectedCommodity(selectedCommodity === p.commodity ? null : p.commodity)}
                style={{
                  cursor: 'pointer',
                  background: selectedCommodity === p.commodity ? 'var(--color-primary-50)' : undefined
                }}
              >
                <td>
                  <div className="price-table-commodity">
                    <span>{p.emoji}</span>
                    <span>{p.commodity}</span>
                  </div>
                </td>
                <td>{p.market}</td>
                <td style={{ fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                  {formatPrice(p.price)}
                </td>
                <td>
                  <div className={`price-table-change ${p.change.direction === 'up' ? 'price-up' : p.change.direction === 'down' ? 'price-down' : 'price-stable'}`}>
                    {p.change.direction === 'up' ? '▲' : p.change.direction === 'down' ? '▼' : '•'}
                    {' '}{p.change.percentage}%
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCommodity && historicalData && (
        <div className="card card-solid animate-slide-up" style={{ marginTop: 'var(--space-6)' }}>
          <h3 style={{ marginBottom: 'var(--space-4)', fontFamily: 'var(--font-heading)' }}>
            {prices.find(p => p.commodity === selectedCommodity)?.emoji} {selectedCommodity} — Price History
          </h3>
          <PriceChart commodity={selectedCommodity} historicalData={historicalData} />
        </div>
      )}

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">No Results</div>
          <div className="empty-state-text">No commodities match your search</div>
        </div>
      )}
    </div>
  );
}
