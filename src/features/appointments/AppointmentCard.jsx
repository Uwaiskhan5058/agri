export default function AppointmentCard({ appointment, onAction }) {
  const statusConfig = {
    pending: { className: 'badge-warning', label: '🟡 Pending', icon: '🟡' },
    confirmed: { className: 'badge-success', label: '🟢 Confirmed', icon: '🟢' },
    completed: { className: 'badge-info', label: '✅ Completed', icon: '✅' },
    cancelled: { className: 'badge-danger', label: '🔴 Cancelled', icon: '🔴' },
  };
  const status = statusConfig[appointment.status] || statusConfig.pending;
  const date = new Date(appointment.scheduled_date);
  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'short' });

  return (
    <div className="card appointment-card animate-slide-up">
      <div className="appointment-date">
        <div className="appointment-date-day">{day}</div>
        <div className="appointment-date-month">{month}</div>
      </div>

      <div className="appointment-info">
        <div className="appointment-title">
          {appointment.crop_name} Meeting
        </div>
        <div className="appointment-meta">
          🕐 {appointment.scheduled_time} • 👤 {appointment.trader_name || appointment.farmer_name}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
        <span className={`badge ${status.className}`}>{status.label}</span>
        {appointment.status === 'pending' && onAction && (
          <div className="flex gap-2">
            <button className="btn btn-sm btn-primary" onClick={() => onAction('confirm', appointment.id)}>✓</button>
            <button className="btn btn-sm btn-danger" onClick={() => onAction('cancel', appointment.id)}>✕</button>
          </div>
        )}
      </div>
    </div>
  );
}
