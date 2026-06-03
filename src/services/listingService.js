import { supabase, isDemoMode } from '../lib/supabase';

const DEMO_LISTINGS_KEY = 'agribridge_demo_listings';

const INITIAL_DEMO_LISTINGS = [
  { id: '1', crop_name: 'Wheat', variety: 'Sharbati', quantity: 50, unit: 'quintal', price_per_unit: 2550, status: 'active', location: 'Indore, MP', harvest_date: '2026-04-15', description: 'Premium quality Sharbati wheat, organically grown. No pesticides used. Stored in climate-controlled facility.', profiles: { name: 'Rajesh Kumar', role: 'farmer' }, user_id: 'demo-farmer-1' },
  { id: '2', crop_name: 'Rice', variety: 'Basmati 1121', quantity: 30, unit: 'quintal', price_per_unit: 3400, status: 'active', location: 'Karnal, Haryana', harvest_date: '2026-03-20', description: 'Long grain Basmati rice, aged 1 year. Perfect aroma and length.', profiles: { name: 'Sukhwinder Singh', role: 'farmer' }, user_id: 'demo-farmer-2' },
  { id: '3', crop_name: 'Tomato', variety: 'Hybrid', quantity: 20, unit: 'quintal', price_per_unit: 2900, status: 'active', location: 'Nashik, Maharashtra', harvest_date: '2026-05-25', description: 'Fresh hybrid tomatoes, firm and red. Ready for market.', profiles: { name: 'Pramod Patil', role: 'farmer' }, user_id: 'demo-farmer-3' },
  { id: '4', crop_name: 'Onion', variety: 'Nasik Red', quantity: 100, unit: 'quintal', price_per_unit: 1300, status: 'active', location: 'Nashik, Maharashtra', harvest_date: '2026-05-10', description: 'Fresh Nasik red onions, well-cured and properly dried.', profiles: { name: 'Anita Deshmukh', role: 'farmer' }, user_id: 'demo-farmer-4' },
  { id: '5', crop_name: 'Potato', variety: 'Kufri Jyoti', quantity: 80, unit: 'quintal', price_per_unit: 1200, status: 'active', location: 'Agra, UP', harvest_date: '2026-02-28', description: 'Cold storage potatoes, suitable for chips and processing.', profiles: { name: 'Ram Prasad', role: 'farmer' }, user_id: 'demo-farmer-5' },
  { id: '6', crop_name: 'Soybean', variety: 'JS-335', quantity: 40, unit: 'quintal', price_per_unit: 4350, status: 'active', location: 'Dewas, MP', harvest_date: '2026-01-15', description: 'High protein soybean, grade A quality.', profiles: { name: 'Mohan Patel', role: 'farmer' }, user_id: 'demo-farmer-6' },
  { id: '7', crop_name: 'Cotton', variety: 'Shankar-6', quantity: 25, unit: 'quintal', price_per_unit: 6400, status: 'active', location: 'Rajkot, Gujarat', harvest_date: '2026-03-05', description: 'Premium long staple cotton, well-ginned.', profiles: { name: 'Bhavesh Shah', role: 'farmer' }, user_id: 'demo-farmer-7' },
  { id: '8', crop_name: 'Maize', variety: 'Yellow', quantity: 60, unit: 'quintal', price_per_unit: 2000, status: 'active', location: 'Davangere, Karnataka', harvest_date: '2026-04-20', description: 'Feed grade yellow maize, dried to optimal moisture.', profiles: { name: 'Lakshmi Devi', role: 'farmer' }, user_id: 'demo-farmer-8' },
  { id: '9', crop_name: 'Wheat', variety: 'Lokwan', quantity: 35, unit: 'quintal', price_per_unit: 2480, status: 'sold', location: 'Pune, Maharashtra', harvest_date: '2026-04-10', description: 'Good quality Lokwan wheat.', profiles: { name: 'Vikram Jadhav', role: 'farmer' }, user_id: 'demo-farmer-9' },
  { id: '10', crop_name: 'Rice', variety: 'Sona Masoori', quantity: 45, unit: 'quintal', price_per_unit: 3100, status: 'active', location: 'Guntur, AP', harvest_date: '2026-05-01', description: 'Fresh Sona Masoori rice, lightweight grain.', profiles: { name: 'Venkat Rao', role: 'farmer' }, user_id: 'demo-farmer-10' },
];

function getDemoListings() {
  try {
    const local = localStorage.getItem(DEMO_LISTINGS_KEY);
    if (!local) {
      localStorage.setItem(DEMO_LISTINGS_KEY, JSON.stringify(INITIAL_DEMO_LISTINGS));
      return INITIAL_DEMO_LISTINGS;
    }
    return JSON.parse(local);
  } catch {
    return INITIAL_DEMO_LISTINGS;
  }
}

function saveDemoListings(listings) {
  localStorage.setItem(DEMO_LISTINGS_KEY, JSON.stringify(listings));
}

export const listingService = {
  async getListings() {
    if (isDemoMode) {
      return getDemoListings();
    }

    const { data, error } = await supabase
      .from('listings')
      .select('*, profiles(name, role)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching listings:', error);
      throw error;
    }
    return data;
  },

  async getListingById(id) {
    if (isDemoMode) {
      const listings = getDemoListings();
      return listings.find(l => l.id === id) || null;
    }

    const { data, error } = await supabase
      .from('listings')
      .select('*, profiles(name, role)')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching listing detail:', error);
      throw error;
    }
    return data;
  },

  async createListing(listingData, userProfile) {
    if (isDemoMode) {
      const listings = getDemoListings();
      const newListing = {
        id: 'demo-listing-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now(),
        crop_name: listingData.crop_name,
        variety: listingData.variety || '',
        quantity: Number(listingData.quantity),
        unit: listingData.unit || 'quintal',
        price_per_unit: Number(listingData.price_per_unit),
        description: listingData.description || '',
        location: listingData.location || userProfile?.location || 'Unknown',
        harvest_date: listingData.harvest_date || new Date().toISOString().split('T')[0],
        status: 'active',
        created_at: new Date().toISOString(),
        user_id: userProfile?.id || 'demo-current-user',
        profiles: {
          name: userProfile?.name || 'Demo Farmer',
          role: userProfile?.role || 'farmer'
        }
      };
      listings.unshift(newListing);
      saveDemoListings(listings);
      return newListing;
    }

    const { data, error } = await supabase
      .from('listings')
      .insert({
        crop_name: listingData.crop_name,
        variety: listingData.variety || '',
        quantity: Number(listingData.quantity),
        unit: listingData.unit || 'quintal',
        price_per_unit: Number(listingData.price_per_unit),
        description: listingData.description || '',
        location: listingData.location || userProfile?.location || 'Unknown',
        harvest_date: listingData.harvest_date || null,
        status: 'active',
        user_id: userProfile.id
      })
      .select('*, profiles(name, role)')
      .single();

    if (error) {
      console.error('Error creating listing:', error);
      throw error;
    }
    return data;
  }
};
