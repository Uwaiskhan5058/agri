import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from './AppointmentCard';
import { useAuth } from '../auth/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../../components/LoadingSpinner';

const TABS = ['All', 'Upcoming', 'Completed'];

export default function AppointmentsPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState('All');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    async function loadAppointments() {
      if (!profile?.id) return;
      try {
        const data = await appointmentService.getAppointments(profile.id);
        setAppointments(data);
      } catch (err) {
        console.error("Failed to load appointments:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAppointments();
  }, [profile?.id]);

  const filtered = appointments.filter(a => {
    if (tab === 'Upcoming') return ['pending', 'confirmed'].includes(a.status);
    if (tab === 'Completed') return ['completed', 'cancelled'].includes(a.status);
    return true;
  }).filter(a => {
    if (selectedDay) return new Date(a.scheduled_date).getDate() === selectedDay;
    return true;
  });

  async function handleAction(action, id) {
    const nextStatus = action === 'confirm' ? 'confirmed' : 'cancelled';
    try {
      await appointmentService.updateAppointmentStatus(id, nextStatus);
      setAppointments(prev => prev.map(a => {
        if (a.id === id) {
          return { ...a, status: nextStatus };
        }
        return a;
      }));
    } catch (err) {
      console.error("Failed to update appointment status:", err);
    }
  }

  // Build calendar
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = now.getDate();
  const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

  const apptDays = appointments.map(a => new Date(a.scheduled_date))
    .filter(d => d.getMonth() === month && d.getFullYear() === year)
    .map(d => d.getDate());

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading appointments..." />;
  }

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">📅 My Appointments</h1>
        <Link to="/appointments/new" className="btn btn-primary">+ Book New</Link>
      </div>

      {/* Mini Calendar */}
      <div className="card card-solid mb-6">
        <h4 style={{ marginBottom: 'var(--space-3)', textAlign: 'center' }}>{monthName}</h4>
        <div className="calendar">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="calendar-header">{d}</div>
          ))}
          {calendarDays.map((day, i) => (
            <div
              key={i}
              className={`calendar-day ${day === today ? 'today' : ''} ${apptDays.includes(day) ? 'has-appointment' : ''} ${selectedDay === day ? 'selected' : ''}`}
              onClick={() => day && setSelectedDay(selectedDay === day ? null : day)}
              style={{ cursor: day ? 'pointer' : 'default', color: day ? undefined : 'transparent' }}
            >
              {day || ''}
            </div>
          ))}
        </div>
        {selectedDay && (
          <button className="btn btn-sm btn-secondary mt-2" onClick={() => setSelectedDay(null)} style={{ width: '100%' }}>
            Clear filter
          </button>
        )}
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filtered.map(appt => (
            <AppointmentCard key={appt.id} appointment={appt} onAction={handleAction} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <div className="empty-state-title">No Appointments</div>
          <div className="empty-state-text">
            {tab === 'Upcoming' ? "You don't have any upcoming appointments" : "No appointments match this filter"}
          </div>
          <Link to="/appointments/new" className="btn btn-primary">📅 Book an Appointment</Link>
        </div>
      )}
    </div>
  );
}
