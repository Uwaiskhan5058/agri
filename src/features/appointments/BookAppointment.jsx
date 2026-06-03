import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { appointmentService } from '../../services/appointmentService';

const CROPS = ['Wheat', 'Rice', 'Tomato', 'Onion', 'Potato', 'Soybean', 'Cotton', 'Maize'];

export default function BookAppointment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useAuth();
  const listing = location.state?.listing;

  const [partners, setPartners] = useState([]);
  const [partnerId, setPartnerId] = useState(listing?.user_id || '');
  const [cropName, setCropName] = useState(listing?.crop_name || '');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingPartners, setLoadingPartners] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (listing) return; // Locked to the listing seller
    async function loadPartners() {
      setLoadingPartners(true);
      try {
        const oppositeRole = profile?.role === 'farmer' ? 'trader' : 'farmer';
        const data = await appointmentService.getProfilesByRole(oppositeRole);
        setPartners(data);
      } catch (err) {
        console.error("Failed to load opposite role profiles:", err);
      } finally {
        setLoadingPartners(false);
      }
    }
    if (profile?.role) {
      loadPartners();
    }
  }, [profile?.role, listing]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const targetPartnerId = listing ? listing.user_id : partnerId;
    const targetCropName = listing ? listing.crop_name : cropName;

    if (!targetPartnerId) { 
      setError(`Please select a ${profile?.role === 'farmer' ? 'trader' : 'farmer'}`); 
      return; 
    }
    if (!targetCropName) { setError('Please select a crop'); return; }
    if (!date) { setError('Please select a date'); return; }
    if (!timeSlot) { setError('Please select a time slot'); return; }

    setSubmitting(true);
    try {
      const selectedPartner = partners.find(p => p.id === targetPartnerId) || (listing ? { name: listing.profiles?.name } : null);
      
      await appointmentService.createAppointment({
        partner_id: targetPartnerId,
        trader_name: selectedPartner?.name || 'Partner',
        crop_name: targetCropName,
        scheduled_date: date,
        scheduled_time: timeSlot,
        listing_id: listing?.id || null,
        notes: notes
      }, profile);
      
      navigate('/appointments');
    } catch (err) {
      console.error("Failed to book appointment:", err);
      setError(err.message || 'Failed to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const lockedPartnerName = listing?.profiles?.name || '';

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">📅 Book Appointment</h1>
      </div>

      <div className="step-form">
        <form onSubmit={handleSubmit} className="card card-solid">
          <div className="form-group">
            <label className="form-label">👤 {profile?.role === 'farmer' ? 'Select Trader' : 'Select Farmer'}</label>
            {listing ? (
              <input type="text" className="form-input" value={lockedPartnerName} readOnly style={{ background: 'var(--color-neutral-50)' }} />
            ) : (
              <select className="form-input" value={partnerId} onChange={e => setPartnerId(e.target.value)} disabled={loadingPartners}>
                {loadingPartners ? (
                  <option>Loading partners...</option>
                ) : (
                  <>
                    <option value="">Choose...</option>
                    {partners.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.location ? `(📍 ${p.location})` : ''}
                      </option>
                    ))}
                  </>
                )}
              </select>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">🌾 Crop</label>
            {listing ? (
              <input type="text" className="form-input" value={cropName} readOnly style={{ background: 'var(--color-neutral-50)' }} />
            ) : (
              <select className="form-input" value={cropName} onChange={e => setCropName(e.target.value)}>
                <option value="">Choose crop...</option>
                {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">📅 Date</label>
            <input type="date" className="form-input form-input-lg" value={date} onChange={e => setDate(e.target.value)} min={today} />
          </div>

          <div className="form-group">
            <label className="form-label">🕐 Time Slot</label>
            <div className="role-selector" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
              {[
                { value: '9:00 AM - 12:00 PM', label: 'Morning', icon: '🌅', sub: '9 AM - 12 PM' },
                { value: '12:00 PM - 3:00 PM', label: 'Afternoon', icon: '☀️', sub: '12 - 3 PM' },
                { value: '3:00 PM - 6:00 PM', label: 'Evening', icon: '🌇', sub: '3 - 6 PM' },
              ].map(slot => (
                <div
                  key={slot.value}
                  className={`card card-compact ${timeSlot === slot.value ? 'card-highlight' : ''}`}
                  onClick={() => setTimeSlot(slot.value)}
                  style={{ textAlign: 'center', cursor: 'pointer', padding: 'var(--space-3)' }}
                >
                  <div style={{ fontSize: '1.5rem' }}>{slot.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{slot.label}</div>
                  <div className="text-muted" style={{ fontSize: 'var(--font-size-xs)' }}>{slot.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">📝 Notes (optional)</label>
            <textarea className="form-input" placeholder="Any special requirements..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          {error && (
            <div className="form-error" style={{ padding: '0.75rem', background: 'var(--color-danger-bg)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-4)' }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
            {submitting ? '⏳ Booking...' : '📅 Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}
