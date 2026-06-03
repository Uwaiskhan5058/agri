import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ListingCard from './ListingCard';
import { listingService } from '../../services/listingService';
import LoadingSpinner from '../../components/LoadingSpinner';

const CROP_FILTERS = ['All', 'Wheat', 'Rice', 'Tomato', 'Onion', 'Potato', 'Soybean', 'Cotton', 'Maize'];

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All');

  useEffect(() => {
    async function loadListings() {
      try {
        const data = await listingService.getListings();
        setListings(data);
      } catch (err) {
        console.error("Failed to load listings:", err);
      } finally {
        setLoading(false);
      }
    }
    loadListings();
  }, []);

  const filtered = listings.filter(l => {
    const matchesSearch = l.crop_name.toLowerCase().includes(search.toLowerCase()) ||
      l.variety?.toLowerCase().includes(search.toLowerCase()) ||
      l.location.toLowerCase().includes(search.toLowerCase());
    const matchesCrop = cropFilter === 'All' || l.crop_name === cropFilter;
    return matchesSearch && matchesCrop;
  });

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">📦 Marketplace</h1>
        <Link to="/listings/new" className="btn btn-primary">+ New Listing</Link>
      </div>

      <div className="form-group" style={{ maxWidth: 400 }}>
        <input
          type="text"
          className="form-input"
          placeholder="🔍 Search crops, varieties, locations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="filters-bar">
        {CROP_FILTERS.map(crop => (
          <button
            key={crop}
            className={`filter-chip ${cropFilter === crop ? 'active' : ''}`}
            onClick={() => setCropFilter(crop)}
          >
            {crop}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" text="Loading marketplace produce..." />
      ) : filtered.length > 0 ? (
        <div className="listings-grid">
          {filtered.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <div className="empty-state-title">No Listings Found</div>
          <div className="empty-state-text">Try adjusting your search or filters</div>
        </div>
      )}
    </div>
  );
}
