import { supabase, isDemoMode } from '../lib/supabase';

const DEMO_APPOINTMENTS_KEY = 'agribridge_demo_appointments';

const INITIAL_DEMO_APPOINTMENTS = [
  { id: '1', crop_name: 'Wheat', scheduled_date: '2026-06-02', scheduled_time: '9:00 AM - 12:00 PM', status: 'confirmed', farmer_name: 'Rajesh Kumar', trader_name: 'Amit Sharma', notes: 'Discuss bulk pricing for Sharbati wheat', farmer_id: 'demo-farmer-1', trader_id: 'demo-trader-1' },
  { id: '2', crop_name: 'Rice', scheduled_date: '2026-06-04', scheduled_time: '12:00 PM - 3:00 PM', status: 'pending', farmer_name: 'Sukhwinder Singh', trader_name: 'Priya Gupta', notes: 'Quality inspection', farmer_id: 'demo-farmer-2', trader_id: 'demo-trader-2' },
  { id: '3', crop_name: 'Tomato', scheduled_date: '2026-06-06', scheduled_time: '3:00 PM - 6:00 PM', status: 'pending', farmer_name: 'Pramod Patil', trader_name: 'Ravi Verma', notes: '', farmer_id: 'demo-farmer-3', trader_id: 'demo-trader-3' },
  { id: '4', crop_name: 'Onion', scheduled_date: '2026-05-28', scheduled_time: '9:00 AM - 12:00 PM', status: 'completed', farmer_name: 'Anita Deshmukh', trader_name: 'Deepak Joshi', notes: 'Deal closed at ₹1,350/q', farmer_id: 'demo-farmer-4', trader_id: 'demo-trader-4' },
  { id: '5', crop_name: 'Cotton', scheduled_date: '2026-05-25', scheduled_time: '12:00 PM - 3:00 PM', status: 'cancelled', farmer_name: 'Bhavesh Shah', trader_name: 'Sunita Agarwal', notes: 'Trader unavailable', farmer_id: 'demo-farmer-7', trader_id: 'demo-trader-4' },
];

const DEMO_TRADERS = [
  { id: 'demo-trader-1', name: 'Amit Sharma', role: 'trader', location: 'Mumbai' },
  { id: 'demo-trader-2', name: 'Priya Gupta', role: 'trader', location: 'Delhi' },
  { id: 'demo-trader-3', name: 'Ravi Verma', role: 'trader', location: 'Pune' },
  { id: 'demo-trader-4', name: 'Sunita Agarwal', role: 'trader', location: 'Nashik' },
  { id: 'demo-trader-5', name: 'Deepak Joshi', role: 'trader', location: 'Nagpur' },
];

const DEMO_FARMERS = [
  { id: 'demo-farmer-1', name: 'Rajesh Kumar', role: 'farmer', location: 'Indore' },
  { id: 'demo-farmer-2', name: 'Sukhwinder Singh', role: 'farmer', location: 'Karnal' },
  { id: 'demo-farmer-3', name: 'Pramod Patil', role: 'farmer', location: 'Nashik' },
  { id: 'demo-farmer-4', name: 'Anita Deshmukh', role: 'farmer', location: 'Nashik' },
];

function getDemoAppointments() {
  try {
    const local = localStorage.getItem(DEMO_APPOINTMENTS_KEY);
    if (!local) {
      localStorage.setItem(DEMO_APPOINTMENTS_KEY, JSON.stringify(INITIAL_DEMO_APPOINTMENTS));
      return INITIAL_DEMO_APPOINTMENTS;
    }
    return JSON.parse(local);
  } catch {
    return INITIAL_DEMO_APPOINTMENTS;
  }
}

function saveDemoAppointments(appointments) {
  localStorage.setItem(DEMO_APPOINTMENTS_KEY, JSON.stringify(appointments));
}

export const appointmentService = {
  async getAppointments(userId) {
    if (isDemoMode) {
      return getDemoAppointments();
    }

    const { data, error } = await supabase
      .from('appointments')
      .select('*, listings(crop_name), farmer:farmer_id(name), trader:trader_id(name)')
      .or(`farmer_id.eq.${userId},trader_id.eq.${userId}`)
      .order('scheduled_date', { ascending: true });

    if (error) {
      console.error('Error fetching appointments:', error);
      throw error;
    }

    // Map DB objects to the dynamic schema required by UI
    return data.map(record => ({
      id: record.id,
      crop_name: record.listings?.crop_name || 'Crop',
      scheduled_date: record.scheduled_date,
      scheduled_time: record.scheduled_time,
      status: record.status,
      farmer_name: record.farmer?.name || 'Farmer',
      trader_name: record.trader?.name || 'Trader',
      notes: record.notes || '',
      farmer_id: record.farmer_id,
      trader_id: record.trader_id,
      listing_id: record.listing_id
    }));
  },

  async createAppointment(appointmentData, currentUserProfile) {
    if (isDemoMode) {
      const appointments = getDemoAppointments();
      const newAppointment = {
        id: 'demo-appt-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now(),
        crop_name: appointmentData.crop_name,
        scheduled_date: appointmentData.scheduled_date,
        scheduled_time: appointmentData.scheduled_time,
        status: 'pending',
        farmer_name: currentUserProfile.role === 'farmer' ? currentUserProfile.name : appointmentData.trader_name,
        trader_name: currentUserProfile.role === 'trader' ? currentUserProfile.name : appointmentData.trader_name,
        notes: appointmentData.notes || '',
        farmer_id: currentUserProfile.role === 'farmer' ? currentUserProfile.id : appointmentData.trader_id,
        trader_id: currentUserProfile.role === 'trader' ? currentUserProfile.id : appointmentData.trader_id,
        listing_id: appointmentData.listing_id || null
      };
      appointments.unshift(newAppointment);
      saveDemoAppointments(appointments);
      return newAppointment;
    }

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        farmer_id: currentUserProfile.role === 'farmer' ? currentUserProfile.id : appointmentData.partner_id,
        trader_id: currentUserProfile.role === 'trader' ? currentUserProfile.id : appointmentData.partner_id,
        listing_id: appointmentData.listing_id || null,
        scheduled_date: appointmentData.scheduled_date,
        scheduled_time: appointmentData.scheduled_time,
        status: 'pending',
        notes: appointmentData.notes || ''
      })
      .select('*, listings(crop_name), farmer:farmer_id(name), trader:trader_id(name)')
      .single();

    if (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }

    return {
      id: data.id,
      crop_name: data.listings?.crop_name || 'Crop',
      scheduled_date: data.scheduled_date,
      scheduled_time: data.scheduled_time,
      status: data.status,
      farmer_name: data.farmer?.name || 'Farmer',
      trader_name: data.trader?.name || 'Trader',
      notes: data.notes || '',
      farmer_id: data.farmer_id,
      trader_id: data.trader_id,
      listing_id: data.listing_id
    };
  },

  async updateAppointmentStatus(id, status) {
    if (isDemoMode) {
      const appointments = getDemoAppointments();
      const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
      saveDemoAppointments(updated);
      return;
    }

    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Error updating appointment status:', error);
      throw error;
    }
  },

  async getProfilesByRole(role) {
    if (isDemoMode) {
      return role === 'farmer' ? DEMO_FARMERS : DEMO_TRADERS;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, role, location, phone')
      .eq('role', role);

    if (error) {
      console.error(`Error fetching profiles for role ${role}:`, error);
      throw error;
    }
    return data;
  }
};
