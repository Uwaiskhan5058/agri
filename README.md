# 🌾 AgriBridge — Premium Farm-to-Trade Marketplace

> A state-of-the-art agricultural B2B platform connecting farmers directly with traders. Empowering farmers with real-time market prices (Mandi Bhav), AI-driven crop price forecasting, weather-impact assessments, and direct scheduling to eliminate intermediaries and maximize agricultural profits.

---

## 🚀 Welcome to AgriBridge

Traditional agricultural supply chains are heavily fragmented. Farmers often lose up to **30%–40%** of their crop value to multi-layered middlemen and brokers, while trading with limited information about true market demand and prices. 

**AgriBridge** bridges this gap. By offering direct trade routes, transparent price tracking, and predictive market intelligence, AgriBridge shifts the power balance back to the hands of farmers, turning farming into a highly data-driven, highly profitable enterprise.

---

## 🎯 How It Works

AgriBridge is designed as a dual-role platform supporting **Farmers** (producers/sellers) and **Traders** (buyers). It features five core pillars:

unlocking a customized dashboard tailored to their operations.
*   **Farmer Dashboard:** Tracks active crop listings, reveals the best mandi prices of the day, shows upcoming buyer appointments, counts monthly revenue, and displays AI crop recommendations alongside localized weather statuses.
*   **Trader Dashboard:** Highlights live market trends, lists total available produce in the area, active trader appointments, and details about average deal sizes.
*   **Hybrid Backend:** Seamlessly runs out-of-the-box in **Demo Mode** using a robust `localStorage` database, or scales instantly to a production-grade cloud database using **Supabase** (Authentication & Profiles).

### 2. Direct Marketplace & Live Listings 📦
*   **Eliminate Intermediaries:** Farmers create detailed, structured listings for their produce—specifying crop type, variety, exact quantity (in quintals), expected price per quintal, and pickup location.
*   **Smart Discovery:** Traders browse live listings across all nearby farms, filtering by commodity types, checking quantity thresholds, and inspecting exact quality/notes.
*   **Direct Inquiries:** Traders can inspect listing details and instantly proceed to book an appointment with the farmer, bypassing any third-party brokers.

### 3. Live Maharashtra Mandi Bhav (Market Prices) 🏪
*   **Real-time AGMARKNET API Sync:** Fetches actual market data from `data.gov.in` for Maharashtra APMC Mandis, with a robust local simulator fallback that generates highly realistic, location-based crop pricing updated daily.
*   **15+ Major APMCs Tracked:** Deep coverage of key trading hubs including **Mumbai (Vashi APMC), Pune Market Yard, Nashik (Pimpalgaon), Nagpur (Kalamna), Solapur, Sangli, and Jalgaon**.
*   **Cheapest vs. Highest Comparison:** A specialized **Crop-wise Comparison Engine** that automatically calculates the **cheapest mandi**, **highest mandi**, and the **price spread** (difference) for a selected crop.
*   **Language-Friendly:** Displays crop names in both Marathi and English (e.g., `कांदा (Onion)`, `सोयाबीन (Soybean)`, `गहू (Wheat)`).

### 4. AI-Powered Price Forecast & Insights 🔮
*   **Predictive Modeling:** Uses **Linear Regression** algorithms (powered by `simple-statistics`) to analyze historical market patterns and project crop prices 14 days into the future.
*   **Uncertainty & Risk Modeling:** Draws confidence ranges (upper and lower price bounds) around predictions to prevent farmers from falling victim to sudden market volatility.
*   **Real-time Weather Integration:** Pulls live meteorology forecasts directly from the **Open-Meteo API** (using GPS coordinates) to evaluate agricultural risk variables (e.g., *Flood Risk* from >30mm rain, *Extreme Heat* from >42°C, *Good Rain*, or *Heat Stress*).
*   **Composite Decision Engine:** Merges:
    1.  *Price Trends* (regression slope analysis)
    2.  *Seasonal Deviation* (current price vs. 90-day seasonal average)
    3.  *Weather Score* (meteorological crop risk factors)
*   **Actionable Output:** Delivers a clear agricultural directive—**SELL**, **WAIT**, or **HOLD**—complete with a percentag### 1. Unified Authentication & Personalized Dashboards 🧑‍🌾 🏪
*   **Role-Based Experience:** Users sign up as either a **Farmer** or a **Trader**, e **Confidence Rating** and an **Optimal Selling Window** (e.g., *5 Jun – 8 Jun*).

### 5. In-App Appointment Scheduler 📅
*   **Integrated Interactive Calendar:** A full mini-calendar marking exact dates where meetings are scheduled.
*   **Direct Booking:** Traders can schedule quality inspections, negotiation meets, or transport/pickup sessions with a farmer.
*   **Status Workflow:** Tracks appointments through a lifecycle of **Pending ⏳**, **Confirmed ✅**, **Completed 🎉**, and **Cancelled ❌**.
*   **Communication Hub:** Holds specific notes about deals (e.g., *"Quality inspection of Sharbati wheat"* or *"Deal closed at ₹1,350/q"*).

---

## 🌾 How AgriBridge Helps Farmers

AgriBridge solves the critical pain points that have plagued rural farming for generations:

| Farmer's Pain Point | AgriBridge Premium Solution | Financial/Operational Benefit |
| :--- | :--- | :--- |
| **Middlemen Exploitation** | Direct B2B connection between farmers and verified traders via live listings. | **+30% to +40% increase** in revenue by completely cutting broker commissions. |
| **Localized Price Monopoly** | Compare prices across **15+ Maharashtra Mandis** with real-time spread calculations. | Farmers can identify the most profitable market, load their trucks, and sell where prices are highest instead of accepting low local rates. |
| **Market Blindness (Panic Selling)** | 14-day mathematical price forecasting showing trends, bounds, and confidence levels. | Prevents panic selling. Farmers can hold crops in cold storage if the AI forecasts a price recovery within 10 days. |
| **Weather Spoilage & Loss** | Live Open-Meteo API integrations mapping flood, heat, and rain risks over a 7-day period. | Farmers can rush or delay harvesting based on weather threat ratings, saving crop quality before heavy rain or heat waves hit. |
| **Logistics & Trust Overhead** | Formalized scheduling calendar confirming trade inspection dates and trader availability. | Reduces crop spoilage at the farm gate by ensuring traders show up at the exact agreed-upon pickup times. |

---

## 🛠️ Technology Stack

AgriBridge uses a modern, highly optimized development stack designed for visual excellence, performance, and cross-device responsiveness:

*   **Core framework:** React (v19) with Vite (Ultra-fast hot module reloading)
*   **Routing:** React Router (v7) for seamless view transitions
*   **Styling & Design System:** Custom vanilla CSS built from scratch. Utilizes a tailored CSS variables system (`index.css`) featuring modern glassmorphism panels, harmonious nature-inspired greens (`#1a5d1a`, `#2e7d32`), smooth card micro-animations, and clean responsive layouts.
*   **Math & Analytics:** `simple-statistics` for performing on-the-fly linear regression, standard deviation, and seasonal means.
*   **Data Visualizations:** `chart.js` & `react-chartjs-2` for rendering dynamic historical-and-forecast overlapping charts.
*   **Cloud Database Sync (Optional):** `@supabase/supabase-js` for cloud-based user authentication and schema profiles.

---

## 💻 Getting Started & Installation

Follow these steps to run AgriBridge on your local development machine:

### Prerequisites
Make sure you have **Node.js** (v18 or higher) and **npm** installed.

### 1. Clone the repository
```bash
git clone <repository-url>
cd agri
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
The server will boot up instantly! Open your browser and navigate to:
👉 **[http://localhost:5173/](http://localhost:5173/)**

### 4. Configure Supabase (Optional)
By default, AgriBridge runs in **Demo Mode** with fully functioning mock databases in `localStorage` so you don't need any credentials to test the features! 

To connect the application to a live Supabase cloud database, follow these steps:
1. Copy the `.env.example` file and rename it to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open the `.env` file and replace the placeholder keys with your actual Supabase URL and Anonymous Key:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here
   ```
3. Restart your dev server. The application will automatically detect the credentials and switch from Demo Mode to **Live Cloud Mode**!

---

## 🌟 Visual Excellence & Design System

AgriBridge prioritizes premium UX aesthetics. The styling is anchored in:
*   **Custom Fonts:** Outfit (for elegant headings) and Inter (for clean, readable data tables).
*   **Vibrant Color Palette:** Curated agricultural greens, clay accents, soft warnings, and clean dark neutral borders.
*   **Premium Animations:** Custom CSS transitions, slide-up lists with stagger delays, scale-in widgets, and hover scale effects.
*   **Responsive Fluid Layouts:** Fully responsive grids that rearrange seamlessly from desktop monitors down to standard smartphone screens.
#   a g r i  
 