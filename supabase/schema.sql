-- =============================================
-- AgriBridge Database Schema
-- PostgreSQL (Supabase)
-- =============================================

-- Profiles (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK(role IN ('farmer', 'trader')) NOT NULL,
    location TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Produce Listings
CREATE TABLE listings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    crop_name TEXT NOT NULL,
    variety TEXT,
    quantity NUMERIC NOT NULL,
    unit TEXT DEFAULT 'quintal',
    price_per_unit NUMERIC NOT NULL,
    description TEXT,
    image_url TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'sold', 'expired')),
    location TEXT,
    harvest_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Appointments
CREATE TABLE appointments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    farmer_id UUID REFERENCES profiles(id),
    trader_id UUID REFERENCES profiles(id),
    listing_id UUID REFERENCES listings(id),
    scheduled_date DATE NOT NULL,
    scheduled_time TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Price History (cached from API + seed data)
CREATE TABLE price_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    commodity TEXT NOT NULL,
    price NUMERIC NOT NULL,
    unit TEXT DEFAULT 'per_quintal',
    market TEXT,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions (for forecasting)
CREATE TABLE transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    listing_id UUID REFERENCES listings(id),
    buyer_id UUID REFERENCES profiles(id),
    seller_id UUID REFERENCES profiles(id),
    quantity NUMERIC,
    total_price NUMERIC,
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- Row Level Security Policies
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Profiles: viewable by everyone, editable by owner
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Listings: viewable by everyone, manageable by owner
CREATE POLICY "Listings are viewable by everyone" ON listings FOR SELECT USING (true);
CREATE POLICY "Users can create own listings" ON listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own listings" ON listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own listings" ON listings FOR DELETE USING (auth.uid() = user_id);

-- Appointments: viewable by participants, creatable by anyone authenticated
CREATE POLICY "Users can view own appointments" ON appointments FOR SELECT
    USING (auth.uid() = farmer_id OR auth.uid() = trader_id);
CREATE POLICY "Authenticated users can create appointments" ON appointments FOR INSERT
    WITH CHECK (auth.uid() = farmer_id OR auth.uid() = trader_id);
CREATE POLICY "Participants can update appointments" ON appointments FOR UPDATE
    USING (auth.uid() = farmer_id OR auth.uid() = trader_id);

-- Price history: readable by everyone
CREATE POLICY "Price history is viewable by everyone" ON price_history FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert prices" ON price_history FOR INSERT WITH CHECK (true);

-- Transactions: viewable by participants
CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT
    USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Authenticated users can create transactions" ON transactions FOR INSERT WITH CHECK (true);

-- =============================================
-- Indexes for Performance
-- =============================================

CREATE INDEX idx_listings_user_id ON listings(user_id);
CREATE INDEX idx_listings_crop_name ON listings(crop_name);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_appointments_farmer_id ON appointments(farmer_id);
CREATE INDEX idx_appointments_trader_id ON appointments(trader_id);
CREATE INDEX idx_price_history_commodity ON price_history(commodity);
CREATE INDEX idx_price_history_recorded_at ON price_history(recorded_at);

-- =============================================
-- Enable Realtime for key tables
-- =============================================

ALTER PUBLICATION supabase_realtime ADD TABLE listings;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE price_history;
