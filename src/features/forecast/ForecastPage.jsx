import { useState, useEffect } from 'react';
import { getHistoricalPrices, CROP_EMOJI } from '../../services/priceService';
import { forecastPrices, getWeatherImpact, getRecommendation } from '../../services/forecastService';
import ForecastChart from './ForecastChart';
import RecommendationCard from './RecommendationCard';
import WeatherImpact from './WeatherImpact';
import LoadingSpinner from '../../components/LoadingSpinner';

const COMMODITIES = Object.entries(CROP_EMOJI).map(([name, emoji]) => ({ name, emoji }));

export default function ForecastPage() {
  const [commodity, setCommodity] = useState('Wheat');
  const [loading, setLoading] = useState(true);
  const [historicalData, setHistoricalData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    analyze(commodity);
  }, [commodity]);

  async function analyze(crop) {
    setLoading(true);
    try {
      const historical = getHistoricalPrices(crop);
      setHistoricalData(historical);

      const forecast = forecastPrices(historical, 14);
      setForecastData(forecast);

      const weather = await getWeatherImpact();
      setWeatherData(weather);

      const rec = getRecommendation(crop, historical, weather);
      setRecommendation(rec);
    } catch (e) {
      console.error('Forecast error:', e);
    }
    setLoading(false);
  }

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">🔮 Price Forecast & AI Insights</h1>
      </div>

      {/* Commodity Selector */}
      <div className="filters-bar">
        {COMMODITIES.map(c => (
          <button
            key={c.name}
            className={`filter-chip ${commodity === c.name ? 'active' : ''}`}
            onClick={() => setCommodity(c.name)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" text={`Analyzing ${commodity} market data...`} />
      ) : (
        <>
          {/* Recommendation */}
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <RecommendationCard recommendation={recommendation} />
          </div>

          {/* Forecast Chart */}
          <div className="card card-solid" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', fontFamily: 'var(--font-heading)' }}>
              {CROP_EMOJI[commodity]} {commodity} — Price Forecast (14 Days)
            </h3>
            <ForecastChart historicalData={historicalData} forecastData={forecastData} />
            <div className="text-muted text-sm mt-4" style={{ textAlign: 'center' }}>
              Solid line = historical prices • Dashed line = AI forecast • Shaded area = confidence range
            </div>
          </div>

          {/* Weather Impact */}
          <div className="card card-solid">
            <WeatherImpact weatherData={weatherData} />
          </div>
        </>
      )}
    </div>
  );
}
