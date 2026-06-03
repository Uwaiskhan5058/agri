import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import PriceTicker from '../prices/PriceTicker';

export default function Dashboard() {
  const { profile } = useAuth();
  const isFarmer = profile?.role === 'farmer';

  return (
    <div className="animate-fade-in">
      <PriceTicker />

      <div className="section-header">
        <h1 className="section-title">{isFarmer ? '🧑‍🌾 Farmer Dashboard' : '🏪 Trader Dashboard'}</h1>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-6" style={{ flexWrap: 'wrap' }}>
        {isFarmer ? (
          <>
            <Link to="/listings/new" className="btn btn-primary">📦 + New Listing</Link>
            <Link to="/prices" className="btn btn-secondary">📊 View Prices</Link>
            <Link to="/forecast" className="btn btn-accent">🔮 AI Forecast</Link>
          </>
        ) : (
          <>
            <Link to="/listings" className="btn btn-primary">📦 Browse Listings</Link>
            <Link to="/prices" className="btn btn-secondary">📊 View Prices</Link>
            <Link to="/appointments/new" className="btn btn-accent">📅 Book Meeting</Link>
          </>
        )}
      </div>

      {/* Widget Grid */}
      <div className="dashboard-grid">
        {isFarmer ? (
          <>
            <WidgetCard icon="📦" title="My Listings" value="5" subtitle="Active listings" color="var(--color-primary-500)" />
            <WidgetCard icon="💰" title="Best Price Today" value="₹2,520/q" subtitle="Wheat • Delhi Mandi" color="var(--color-accent-500)" />
            <WidgetCard icon="📅" title="Appointments" value="3" subtitle="Upcoming meetings" color="var(--color-info)" />
            <WidgetCard icon="🔮" title="AI Recommendation" value="Sell Wheat" subtitle="Confidence: 78%" color="var(--color-success)" />
            <WidgetCard icon="📈" title="Revenue This Month" value="₹1,24,500" subtitle="12 transactions" color="var(--color-primary-600)" />
            <WidgetCard icon="🌤️" title="Weather Impact" value="Favorable" subtitle="Good for harvest" color="var(--color-warning)" />
          </>
        ) : (
          <>
            <WidgetCard icon="📦" title="Available Listings" value="24" subtitle="From 18 farmers" color="var(--color-primary-500)" />
            <WidgetCard icon="📊" title="Price Trends" value="3 ↑ 2 ↓" subtitle="Commodities moving" color="var(--color-accent-500)" />
            <WidgetCard icon="📅" title="My Appointments" value="2" subtitle="This week" color="var(--color-info)" />
            <WidgetCard icon="🌾" title="Top Crops" value="Wheat, Rice" subtitle="Most traded today" color="var(--color-success)" />
            <WidgetCard icon="🤝" title="Active Farmers" value="47" subtitle="In your area" color="var(--color-primary-600)" />
            <WidgetCard icon="💹" title="Avg. Deal Size" value="₹85,000" subtitle="Last 30 days" color="var(--color-warning)" />
          </>
        )}
      </div>

      {/* Recent Activity */}
      <div style={{ marginTop: 'var(--space-8)' }}>
        <div className="section-header">
          <h3 className="section-title">📋 Recent Activity</h3>
        </div>
        <div className="card card-solid">
          {RECENT_ACTIVITY.map((activity, i) => (
            <div
              key={i}
              className={`animate-slide-up stagger-${i + 1}`}
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderBottom: i < RECENT_ACTIVITY.length - 1 ? '1px solid var(--color-neutral-100)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)'
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>{activity.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)' }}>{activity.text}</div>
                <div className="text-muted text-sm">{activity.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WidgetCard({ icon, title, value, subtitle, color }) {
  return (
    <div className="card widget animate-scale-in">
      <div className="widget-header">
        <span className="widget-title">{title}</span>
        <span className="widget-icon">{icon}</span>
      </div>
      <div className="widget-value" style={{ color }}>{value}</div>
      <div className="widget-subtitle">{subtitle}</div>
    </div>
  );
}

const RECENT_ACTIVITY = [
  { icon: '📦', text: 'New listing: 50 quintals of Wheat added by Rajesh Kumar', time: '2 hours ago' },
  { icon: '💰', text: 'Tomato prices increased by 16.7% in Delhi market', time: '4 hours ago' },
  { icon: '📅', text: 'Appointment confirmed with Suresh Trader for June 2', time: '6 hours ago' },
  { icon: '🔮', text: 'AI recommends selling Onion in the next 3 days', time: '1 day ago' },
];
