import { useState, useEffect } from 'react';
import { fetchMandiBhav, getMandiSummary, formatMandiPrice, MAHARASHTRA_MANDIS, MANDI_CROPS } from '../../services/mandiService';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function MandiBhavPage() {
  const [mandiData, setMandiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMandi, setSelectedMandi] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [view, setView] = useState('mandis'); // 'mandis' or 'crops'
  const [searchMandi, setSearchMandi] = useState('');

  useEffect(() => {
    loadData();
    /* Auto refresh every 15 minutes */
    const interval = setInterval(loadData, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  async function loadData() {
    setLoading(true);
    const data = await fetchMandiBhav();
    setMandiData(data);
    setLoading(false);
  }

  if (loading) return <LoadingSpinner size="lg" text="मंडी भाव लोड होत आहे... (Loading Mandi Bhav...)" />;
  if (!mandiData) return null;

  const summary = getMandiSummary(mandiData);
  const filteredMandis = summary.filter(m =>
    m.name.toLowerCase().includes(searchMandi.toLowerCase()) ||
    m.district.toLowerCase().includes(searchMandi.toLowerCase())
  );

  const selectedMandiData = selectedMandi ? mandiData[selectedMandi] : null;
  const selectedMandiCrops = selectedMandiData ? Object.values(selectedMandiData.crops) : [];
  const filteredCrops = selectedCrop === 'All'
    ? selectedMandiCrops
    : selectedMandiCrops.filter(c => c.cropNameEn === selectedCrop);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="section-title">🏪 महाराष्ट्र मंडी भाव</h1>
          <p className="text-muted text-sm" style={{ marginTop: 'var(--space-1)' }}>
            Maharashtra Mandi Bhav • {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={loadData}>
          🔄 Refresh
        </button>
      </div>

      {/* Stats Banner */}
      <div className="price-ticker" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', padding: 'var(--space-2) var(--space-4)', color: 'white', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>15</div>
            <div style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>Active Mandis</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>15</div>
            <div style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>Commodities</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
              {summary.reduce((s, m) => s + m.totalArrivals, 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>Total Arrivals (Qt)</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
              🕐 {mandiData[MAHARASHTRA_MANDIS[0].id]?.lastUpdated}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>Last Updated</div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="tabs" style={{ maxWidth: 400, marginBottom: 'var(--space-5)' }}>
        <button className={`tab ${view === 'mandis' ? 'active' : ''}`} onClick={() => { setView('mandis'); setSelectedMandi(null); }}>
          🏪 Mandi-wise
        </button>
        <button className={`tab ${view === 'crops' ? 'active' : ''}`} onClick={() => setView('crops')}>
          🌾 Crop-wise
        </button>
      </div>

      {view === 'mandis' && !selectedMandi && (
        <>
          {/* Search */}
          <div className="form-group" style={{ maxWidth: 400 }}>
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search mandi (e.g. Nashik, Pune...)"
              value={searchMandi}
              onChange={e => setSearchMandi(e.target.value)}
            />
          </div>

          {/* Mandi Cards */}
          <div className="dashboard-grid">
            {filteredMandis.map((mandi, i) => (
              <div
                key={mandi.id}
                className="card card-solid animate-scale-in"
                style={{ cursor: 'pointer', animationDelay: `${i * 40}ms` }}
                onClick={() => setSelectedMandi(mandi.id)}
              >
                <div className="flex items-center gap-3" style={{ marginBottom: 'var(--space-3)' }}>
                  <span style={{ fontSize: '1.75rem' }}>{mandi.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--font-size-base)' }}>{mandi.name}</div>
                    <div className="text-muted text-sm">{mandi.district} जिल्हा</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
                  {mandi.topCrops.map(crop => (
                    <div key={crop.cropNameEn} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', background: 'var(--color-neutral-50)', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontSize: 'var(--font-size-xs)' }}>
                      <span>{crop.emoji}</span>
                      <span style={{ fontWeight: 600 }}>{formatMandiPrice(crop.modal)}</span>
                      <span className={crop.direction === 'up' ? 'price-up' : crop.direction === 'down' ? 'price-down' : ''}>
                        {crop.direction === 'up' ? '▲' : crop.direction === 'down' ? '▼' : '•'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted text-sm">📦 {mandi.totalArrivals.toLocaleString('en-IN')} Qt arrivals</span>
                  <span style={{ color: 'var(--color-primary-500)', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>View All →</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Selected Mandi Detail */}
      {view === 'mandis' && selectedMandi && selectedMandiData && (
        <div className="animate-slide-up">
          <button
            className="btn btn-secondary btn-sm mb-4"
            onClick={() => setSelectedMandi(null)}
          >
            ← Back to All Mandis
          </button>

          <div className="card card-solid" style={{ marginBottom: 'var(--space-5)' }}>
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '2.5rem' }}>{selectedMandiData.icon}</span>
              <div>
                <h2 style={{ fontFamily: 'var(--font-heading)', marginBottom: 2 }}>{selectedMandiData.name}</h2>
                <div className="text-muted">{selectedMandiData.district} जिल्हा • 📦 {selectedMandiData.totalArrivals.toLocaleString('en-IN')} Qt • 🕐 {selectedMandiData.lastUpdated}</div>
              </div>
            </div>
          </div>

          {/* Crop Filter */}
          <div className="filters-bar">
            <button className={`filter-chip ${selectedCrop === 'All' ? 'active' : ''}`} onClick={() => setSelectedCrop('All')}>All</button>
            {MANDI_CROPS.slice(0, 10).map(c => (
              <button
                key={c.nameEn}
                className={`filter-chip ${selectedCrop === c.nameEn ? 'active' : ''}`}
                onClick={() => setSelectedCrop(c.nameEn)}
              >
                {c.emoji} {c.nameEn}
              </button>
            ))}
          </div>

          {/* Price Table */}
          <div className="card card-solid" style={{ overflow: 'auto' }}>
            <table className="price-table">
              <thead>
                <tr>
                  <th>पीक (Crop)</th>
                  <th>किमान ₹ (Min)</th>
                  <th>कमाल ₹ (Max)</th>
                  <th>सर्वसाधारण ₹ (Modal)</th>
                  <th>बदल (Change)</th>
                  <th>आवक (Arrivals)</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrops.map(crop => (
                  <tr key={crop.cropNameEn}>
                    <td>
                      <div className="price-table-commodity">
                        <span>{crop.emoji}</span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{crop.cropNameEn}</div>
                          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-400)' }}>{crop.cropName.split('(')[0].trim()}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-neutral-500)' }}>{formatMandiPrice(crop.min)}</td>
                    <td style={{ color: 'var(--color-neutral-500)' }}>{formatMandiPrice(crop.max)}</td>
                    <td style={{ fontWeight: 800, fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-base)' }}>
                      {formatMandiPrice(crop.modal)}
                      <span className="text-muted" style={{ fontSize: 'var(--font-size-xs)', fontWeight: 400 }}>/{crop.unit}</span>
                    </td>
                    <td>
                      <span className={`price-table-change ${crop.direction === 'up' ? 'price-up' : crop.direction === 'down' ? 'price-down' : 'price-stable'}`}>
                        {crop.direction === 'up' ? '▲' : crop.direction === 'down' ? '▼' : '•'} {crop.changePct}%
                      </span>
                    </td>
                    <td className="text-muted">{crop.arrivals.toLocaleString('en-IN')} Qt</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Crop-wise View */}
      {view === 'crops' && (
        <CropWiseView mandiData={mandiData} />
      )}
    </div>
  );
}

/* ── Crop-wise comparison across mandis ── */
function CropWiseView({ mandiData }) {
  const [selectedCrop, setSelectedCrop] = useState('Onion');

  const cropData = MAHARASHTRA_MANDIS.map(mandi => {
    const data = mandiData[mandi.id]?.crops?.[selectedCrop];
    return data ? { ...mandi, ...data } : null;
  }).filter(Boolean).sort((a, b) => a.modal - b.modal);

  const cheapest = cropData[0];
  const costliest = cropData[cropData.length - 1];

  return (
    <div className="animate-slide-up">
      {/* Crop Selector */}
      <div className="filters-bar">
        {MANDI_CROPS.map(c => (
          <button
            key={c.nameEn}
            className={`filter-chip ${selectedCrop === c.nameEn ? 'active' : ''}`}
            onClick={() => setSelectedCrop(c.nameEn)}
          >
            {c.emoji} {c.nameEn}
          </button>
        ))}
      </div>

      {/* Price Comparison Banner */}
      {cheapest && costliest && (
        <div className="flex gap-4 mb-6" style={{ flexWrap: 'wrap' }}>
          <div className="card card-compact" style={{ flex: 1, minWidth: 200, border: '2px solid var(--color-success)', background: 'var(--color-success-bg)' }}>
            <div className="text-sm font-bold" style={{ color: 'var(--color-success)' }}>💰 Cheapest</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-xl)', fontWeight: 800 }}>{formatMandiPrice(cheapest.modal)}</div>
            <div className="text-muted text-sm">{cheapest.name}</div>
          </div>
          <div className="card card-compact" style={{ flex: 1, minWidth: 200, border: '2px solid var(--color-danger)', background: 'var(--color-danger-bg)' }}>
            <div className="text-sm font-bold" style={{ color: 'var(--color-danger)' }}>📈 Highest</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-xl)', fontWeight: 800 }}>{formatMandiPrice(costliest.modal)}</div>
            <div className="text-muted text-sm">{costliest.name}</div>
          </div>
          <div className="card card-compact" style={{ flex: 1, minWidth: 200 }}>
            <div className="text-sm font-bold" style={{ color: 'var(--color-info)' }}>📊 Spread</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-size-xl)', fontWeight: 800 }}>{formatMandiPrice(costliest.modal - cheapest.modal)}</div>
            <div className="text-muted text-sm">Price difference</div>
          </div>
        </div>
      )}

      {/* All Mandis Table for this crop */}
      <div className="card card-solid" style={{ overflow: 'auto' }}>
        <h3 style={{ marginBottom: 'var(--space-4)', fontFamily: 'var(--font-heading)' }}>
          {MANDI_CROPS.find(c => c.nameEn === selectedCrop)?.emoji} {selectedCrop} — All Maharashtra Mandis
        </h3>
        <table className="price-table">
          <thead>
            <tr>
              <th>मंडी (Mandi)</th>
              <th>किमान ₹ (Min)</th>
              <th>कमाल ₹ (Max)</th>
              <th>सर्वसाधारण ₹ (Modal)</th>
              <th>बदल (Change)</th>
              <th>आवक (Arrivals)</th>
            </tr>
          </thead>
          <tbody>
            {cropData.map((row, i) => (
              <tr key={row.id} style={{ background: i === 0 ? 'var(--color-success-bg)' : i === cropData.length - 1 ? 'rgba(220,38,38,0.05)' : undefined }}>
                <td>
                  <div className="price-table-commodity">
                    <span>{row.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>{row.name}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-400)' }}>{row.district}</div>
                    </div>
                  </div>
                </td>
                <td style={{ color: 'var(--color-neutral-500)' }}>{formatMandiPrice(row.min)}</td>
                <td style={{ color: 'var(--color-neutral-500)' }}>{formatMandiPrice(row.max)}</td>
                <td style={{ fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                  {formatMandiPrice(row.modal)}
                  {i === 0 && <span className="badge badge-success" style={{ marginLeft: 6 }}>Best</span>}
                </td>
                <td>
                  <span className={`price-table-change ${row.direction === 'up' ? 'price-up' : row.direction === 'down' ? 'price-down' : 'price-stable'}`}>
                    {row.direction === 'up' ? '▲' : row.direction === 'down' ? '▼' : '•'} {row.changePct}%
                  </span>
                </td>
                <td className="text-muted">{row.arrivals.toLocaleString('en-IN')} Qt</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
