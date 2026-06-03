import { useAuth } from '../features/auth/AuthContext';

export default function Header() {
  const { profile } = useAuth();

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  const initial = profile?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <div className="header">
      <div className="header-left">
        <div>
          <div className="header-greeting">{getGreeting()} 👋</div>
          <div className="header-name">{profile?.name || 'User'}</div>
        </div>
      </div>
      <div className="header-avatar" title={profile?.name}>
        {initial}
      </div>
    </div>
  );
}
