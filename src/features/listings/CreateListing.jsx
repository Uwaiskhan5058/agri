import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { CROP_EMOJI, formatPrice } from '../../services/priceService';
import { listingService } from '../../services/listingService';

const CROPS = Object.entries(CROP_EMOJI).map(([name, emoji]) => ({ name, emoji }));
const UNITS = ['quintal', 'kg', 'ton'];

export default function CreateListing() {
  const [step, setStep] = useState(1);
  const [cropName, setCropName] = useState('');
  const [variety, setVariety] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('quintal');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { profile } = useAuth();

  const steps = [1, 2, 3, 4];

  function nextStep() {
    setError('');
    if (step === 1 && !cropName) { setError('Please select a crop'); return; }
    if (step === 2) {
      if (!quantity || quantity <= 0) { setError('Please enter a valid quantity'); return; }
      if (!pricePerUnit || pricePerUnit <= 0) { setError('Please enter a valid price'); return; }
    }
    setStep(s => s + 1);
  }

  function prevStep() { setError(''); setStep(s => s - 1); }

  async function handleSubmit() {
    setSubmitting(true);
    setError('');
    try {
      const listingData = {
        crop_name: cropName,
        variety,
        quantity,
        unit,
        price_per_unit: pricePerUnit,
        description,
        location,
        harvest_date: harvestDate
      };
      await listingService.createListing(listingData, profile);
      navigate('/listings');
    } catch (err) {
      console.error('Failed to create listing:', err);
      setError(err.message || 'Failed to publish listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const selectedEmoji = CROP_EMOJI[cropName] || '🌿';

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">📦 New Listing</h1>
      </div>

      <div className="step-form">
        <div className="step-indicator">
          {steps.map((s, i) => (
            <span key={s} style={{ display: 'contents' }}>
              <div className={`step-dot ${step >= s ? (step > s ? 'completed' : 'active') : ''}`} />
              {i < steps.length - 1 && <div className={`step-line ${step > s ? 'completed' : ''}`} />}
            </span>
          ))}
        </div>

        <div className="card card-solid">
          {step === 1 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 'var(--space-4)' }}>What are you selling?</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--space-3)' }}>
                {CROPS.map(crop => (
                  <div
                    key={crop.name}
                    className={`card card-compact ${cropName === crop.name ? 'card-highlight' : ''}`}
                    onClick={() => setCropName(crop.name)}
                    style={{ textAlign: 'center', cursor: 'pointer', padding: 'var(--space-4)' }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: 'var(--space-1)' }}>{crop.emoji}</div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{crop.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 'var(--space-4)' }}>{selectedEmoji} {cropName} Details</h3>
              <div className="form-group">
                <label className="form-label">Variety (optional)</label>
                <input type="text" className="form-input" placeholder="e.g. Sharbati, Basmati" value={variety} onChange={e => setVariety(e.target.value)} />
              </div>
              <div className="flex gap-3">
                <div className="form-group" style={{ flex: 2 }}>
                  <label className="form-label">Quantity</label>
                  <input type="number" className="form-input" placeholder="e.g. 50" value={quantity} onChange={e => setQuantity(e.target.value)} min="1" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Unit</label>
                  <select className="form-input" value={unit} onChange={e => setUnit(e.target.value)}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Price per {unit} (₹)</label>
                <input type="number" className="form-input form-input-lg" placeholder="e.g. 2500" value={pricePerUnit} onChange={e => setPricePerUnit(e.target.value)} min="1" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 'var(--space-4)' }}>Additional Info</h3>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea className="form-input" placeholder="Tell buyers about quality, storage, etc." value={description} onChange={e => setDescription(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input type="text" className="form-input" placeholder="e.g. Pune, Maharashtra" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Harvest Date</label>
                <input type="date" className="form-input" value={harvestDate} onChange={e => setHarvestDate(e.target.value)} />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-slide-up">
              <h3 style={{ marginBottom: 'var(--space-4)' }}>📋 Review Your Listing</h3>
              <div className="detail-hero" style={{ height: 120, borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-4)' }}>
                {selectedEmoji}
              </div>
              <div className="detail-info-grid">
                <div className="detail-info-item card card-compact">
                  <div className="detail-info-value">{cropName}</div>
                  <div className="detail-info-label">{variety || 'No variety'}</div>
                </div>
                <div className="detail-info-item card card-compact">
                  <div className="detail-info-value">{formatPrice(pricePerUnit)}</div>
                  <div className="detail-info-label">per {unit}</div>
                </div>
                <div className="detail-info-item card card-compact">
                  <div className="detail-info-value">{quantity}</div>
                  <div className="detail-info-label">{unit}(s)</div>
                </div>
                <div className="detail-info-item card card-compact">
                  <div className="detail-info-value">📍</div>
                  <div className="detail-info-label">{location || 'Not set'}</div>
                </div>
              </div>
              {description && <p className="text-muted" style={{ marginTop: 'var(--space-3)' }}>{description}</p>}
            </div>
          )}

          {error && (
            <div className="form-error" style={{ marginTop: 'var(--space-4)', padding: '0.75rem', background: 'var(--color-danger-bg)', borderRadius: 'var(--radius-lg)' }}>
              ⚠️ {error}
            </div>
          )}

          <div className="flex gap-3" style={{ marginTop: 'var(--space-6)' }}>
            {step > 1 && <button className="btn btn-secondary" onClick={prevStep} style={{ flex: 1 }}>← Back</button>}
            {step < 4 ? (
              <button className="btn btn-primary btn-lg" onClick={nextStep} style={{ flex: 1 }}>Next →</button>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting} style={{ flex: 1 }}>
                {submitting ? '⏳ Publishing...' : '🚀 Publish Listing'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
