import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getCropEmoji, formatPrice } from '../../services/priceService';
import { listingService } from '../../services/listingService';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadListing() {
      try {
        const data = await listingService.getListingById(id);
        setListing(data);
      } catch (err) {
        console.error("Failed to load listing details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadListing();
  }, [id]);

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading produce details..." />;
  }

  if (!listing) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🤷</div>
        <div className="empty-state-title">Listing Not Found</div>
        <div className="empty-state-text">This listing may have been removed</div>
        <Link to="/listings" className="btn btn-primary">← Back to Marketplace</Link>
      </div>
    );
  }

  const emoji = getCropEmoji(listing.crop_name);

  return (
    <div className="detail-page animate-fade-in">
      <Link to="/listings" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', fontWeight: 500 }}>
        ← Back to Marketplace
      </Link>

      <div className="detail-hero">{emoji}</div>

      <h1 style={{ marginBottom: 'var(--space-1)' }}>{listing.crop_name}</h1>
      {listing.variety && <p className="text-muted" style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-4)' }}>{listing.variety}</p>}

      <div className="detail-info-grid">
        <div className="detail-info-item card card-compact">
          <div className="detail-info-value">{formatPrice(listing.price_per_unit)}</div>
          <div className="detail-info-label">per {listing.unit}</div>
        </div>
        <div className="detail-info-item card card-compact">
          <div className="detail-info-value">{listing.quantity}</div>
          <div className="detail-info-label">{listing.unit}(s) available</div>
        </div>
        <div className="detail-info-item card card-compact">
          <div className="detail-info-value">📅</div>
          <div className="detail-info-label">{listing.harvest_date || 'Not set'}</div>
        </div>
        <div className="detail-info-item card card-compact">
          <div className="detail-info-value">📍</div>
          <div className="detail-info-label">{listing.location}</div>
        </div>
      </div>

      {listing.description && (
        <div className="card card-solid" style={{ marginTop: 'var(--space-4)' }}>
          <h4 style={{ marginBottom: 'var(--space-2)' }}>📝 Description</h4>
          <p style={{ color: 'var(--color-neutral-600)', lineHeight: 1.7 }}>{listing.description}</p>
        </div>
      )}

      {listing.profiles && (
        <div className="card card-solid" style={{ marginTop: 'var(--space-4)' }}>
          <h4 style={{ marginBottom: 'var(--space-3)' }}>👤 Seller</h4>
          <div className="flex items-center gap-3">
            <div className="header-avatar" style={{ width: 48, height: 48 }}>
              {listing.profiles.name?.charAt(0) || 'S'}
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{listing.profiles.name || 'Seller'}</div>
              <span className={`badge ${listing.profiles.role === 'farmer' ? 'badge-farmer' : 'badge-trader'}`}>
                {listing.profiles.role || 'farmer'}
              </span>
            </div>
            <div style={{ marginLeft: 'auto', color: 'var(--color-neutral-500)', fontSize: 'var(--font-size-sm)' }}>
              📍 {listing.location}
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: 'var(--space-6)', display: 'flex', gap: 'var(--space-3)' }}>
        <button
          className="btn btn-primary btn-lg btn-full"
          onClick={() => navigate('/appointments/new', { state: { listing } })}
        >
          📅 Book Appointment
        </button>
      </div>
    </div>
  );
}
