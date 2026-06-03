import { useNavigate } from 'react-router-dom';
import { getCropEmoji, formatPrice } from '../../services/priceService';

export default function ListingCard({ listing }) {
  const navigate = useNavigate();
  const emoji = getCropEmoji(listing.crop_name);

  const statusConfig = {
    active: { className: 'badge-success', label: 'Active' },
    sold: { className: 'badge-danger', label: 'Sold' },
    expired: { className: 'badge-warning', label: 'Expired' },
  };
  const status = statusConfig[listing.status] || statusConfig.active;

  return (
    <div
      className="card listing-card animate-scale-in"
      onClick={() => navigate(`/listings/${listing.id}`)}
    >
      <div className="listing-card-image">
        {emoji}
        <div className="listing-card-badge">
          <span className={`badge ${status.className}`}>{status.label}</span>
        </div>
      </div>
      <div className="listing-card-body">
        <div className="listing-card-crop">{listing.crop_name}</div>
        {listing.variety && <div className="listing-card-variety">{listing.variety}</div>}
        <div className="listing-card-details">
          <div className="listing-card-price">{formatPrice(listing.price_per_unit)}<span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 400 }}>/{listing.unit}</span></div>
          <div className="listing-card-quantity">{listing.quantity} {listing.unit}</div>
        </div>
        <div className="listing-card-footer">
          <span style={{ fontSize: '1rem' }}>{listing.profiles?.role === 'farmer' ? '🧑‍🌾' : '🏪'}</span>
          <span className="listing-card-farmer">{listing.profiles?.name || 'Unknown'}</span>
          <span className="listing-card-location">📍 {listing.location}</span>
        </div>
      </div>
    </div>
  );
}
