import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

const navItems = [
  { path: '/dashboard', icon: '🏠', label: 'Home' },
  { path: '/mandi-bhav', icon: '🏪', label: 'Mandi' },
  { path: '/listings', icon: '📦', label: 'Listings' },
  { path: '/prices', icon: '📊', label: 'Prices' },
  { path: '/appointments', icon: '📅', label: 'Calendar' },
  { path: '/forecast', icon: '🔮', label: 'Forecast' },
];

export default function Navigation() {
  const { profile, signOut } = useAuth();
  const location = useLocation();

  function isActive(path) {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌾</div>
          <span className="sidebar-logo-text">AgriBridge</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {profile && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              <div className="header-avatar" style={{ width: 36, height: 36, fontSize: '0.875rem' }}>
                {profile.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <div style={{ color: 'white', fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{profile.name}</div>
                <span className={`badge ${profile.role === 'farmer' ? 'badge-farmer' : 'badge-trader'}`}>
                  {profile.role}
                </span>
              </div>
            </div>
            <button
              className="btn btn-secondary btn-sm btn-full"
              onClick={signOut}
              style={{ fontSize: 'var(--font-size-xs)' }}
            >
              🚪 Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <span className="bottom-nav-item-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
