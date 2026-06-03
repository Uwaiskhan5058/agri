export default function WeatherImpact({ weatherData }) {
  if (!weatherData || weatherData.length === 0) return null;

  function getWeatherEmoji(precipitation) {
    if (precipitation > 30) return '⛈️';
    if (precipitation > 15) return '🌧️';
    if (precipitation > 5) return '⛅';
    if (precipitation > 1) return '🌤️';
    return '☀️';
  }

  return (
    <div>
      <h3 style={{ marginBottom: 'var(--space-4)', fontFamily: 'var(--font-heading)' }}>
        🌤️ Weather Impact on Crops
      </h3>
      <div className="weather-grid">
        {weatherData.map((day, i) => (
          <div key={i} className="card weather-card animate-scale-in" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="weather-icon">{getWeatherEmoji(day.precipitation)}</div>
            <div className="weather-temp">{Math.round(day.temp_max)}°</div>
            <div className="weather-day">{day.date}</div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-400)', margin: '2px 0' }}>
              💧 {day.precipitation}mm
            </div>
            <div className={`weather-impact ${day.impact_score > 0 ? 'weather-impact-positive' : day.impact_score < 0 ? 'weather-impact-negative' : ''}`}>
              {day.impact_label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
