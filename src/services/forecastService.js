import { linearRegression, linearRegressionLine, standardDeviation, mean } from 'simple-statistics';

/* ── Simple Moving Average ── */
export function calculateSMA(data, window = 3) {
  const result = [];
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(data[i]);
    } else {
      const slice = data.slice(i - window + 1, i + 1);
      result.push(mean(slice));
    }
  }
  return result;
}

/* ── Exponential Moving Average ── */
export function calculateEMA(data, alpha = 0.3) {
  const result = [data[0]];
  for (let i = 1; i < data.length; i++) {
    result.push(alpha * data[i] + (1 - alpha) * result[i - 1]);
  }
  return result;
}

/* ── Price Forecasting using Linear Regression ── */
export function forecastPrices(historicalPrices, daysAhead = 14) {
  const prices = historicalPrices.map(h => h.price);
  const dataPoints = prices.map((p, i) => [i, p]);

  const regression = linearRegression(dataPoints);
  const predict = linearRegressionLine(regression);
  const stdDev = standardDeviation(prices);
  const n = prices.length;

  const forecasts = [];
  const today = new Date();

  for (let d = 1; d <= daysAhead; d++) {
    const x = n + d - 1;
    const predicted = predict(x);
    const uncertainty = stdDev * Math.sqrt(1 + 1/n + Math.pow(x - mean(dataPoints.map(p => p[0])), 2) / dataPoints.reduce((s, p) => s + Math.pow(p[0] - mean(dataPoints.map(q => q[0])), 2), 0));
    const date = new Date(today);
    date.setDate(date.getDate() + d);

    forecasts.push({
      date: date.toISOString().split('T')[0],
      dateLabel: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      predictedPrice: Math.round(Math.max(0, predicted)),
      lowerBound: Math.round(Math.max(0, predicted - uncertainty * 0.8)),
      upperBound: Math.round(predicted + uncertainty * 0.8),
    });
  }

  return forecasts;
}

/* ── Seasonal Pattern Detection ── */
export function getSeasonalPattern(historicalPrices) {
  const prices = historicalPrices.map(h => h.price);
  const avg = mean(prices);
  return prices.map((p, i) => ({
    month: historicalPrices[i]?.month || `M${i + 1}`,
    deviation: ((p - avg) / avg * 100).toFixed(1),
    isAboveAverage: p > avg
  }));
}

/* ── Weather Impact from Open-Meteo ── */
const DEMO_WEATHER = [
  { date: 'Day 1', temp_max: 38, temp_min: 26, precipitation: 0, humidity: 45, impact_score: 0.1, impact_label: 'Neutral' },
  { date: 'Day 2', temp_max: 39, temp_min: 27, precipitation: 0, humidity: 42, impact_score: -0.1, impact_label: 'Slight Heat Stress' },
  { date: 'Day 3', temp_max: 36, temp_min: 25, precipitation: 8, humidity: 65, impact_score: 0.5, impact_label: 'Good Rain' },
  { date: 'Day 4', temp_max: 33, temp_min: 24, precipitation: 15, humidity: 75, impact_score: 0.3, impact_label: 'Moderate Rain' },
  { date: 'Day 5', temp_max: 34, temp_min: 24, precipitation: 2, humidity: 60, impact_score: 0.4, impact_label: 'Favorable' },
  { date: 'Day 6', temp_max: 37, temp_min: 26, precipitation: 0, humidity: 48, impact_score: 0, impact_label: 'Neutral' },
  { date: 'Day 7', temp_max: 40, temp_min: 28, precipitation: 0, humidity: 38, impact_score: -0.3, impact_label: 'Heat Risk' },
];

export async function getWeatherImpact(lat = 28.6139, lon = 77.2090) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_mean&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API error');
    const data = await res.json();

    const days = data.daily.time;
    return days.map((date, i) => {
      const temp_max = data.daily.temperature_2m_max[i];
      const temp_min = data.daily.temperature_2m_min[i];
      const precipitation = data.daily.precipitation_sum[i];
      const humidity = data.daily.relative_humidity_2m_mean?.[i] || 50;

      let impact_score = 0;
      let impact_label = 'Neutral';

      if (precipitation > 30) { impact_score = -0.5; impact_label = 'Flood Risk'; }
      else if (precipitation > 15) { impact_score = 0.3; impact_label = 'Good Rain'; }
      else if (precipitation > 5) { impact_score = 0.5; impact_label = 'Favorable'; }
      else if (temp_max > 42) { impact_score = -0.4; impact_label = 'Extreme Heat'; }
      else if (temp_max > 38) { impact_score = -0.1; impact_label = 'Heat Stress'; }
      else { impact_score = 0.1; impact_label = 'Normal'; }

      const dayName = new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

      return { date: dayName, temp_max, temp_min, precipitation, humidity, impact_score, impact_label };
    });
  } catch (e) {
    console.warn('Weather API failed, using demo data:', e.message);
    return DEMO_WEATHER;
  }
}

/* ── Composite Recommendation Engine ── */
export function getRecommendation(commodity, historicalPrices, weatherData) {
  const prices = historicalPrices.map(h => h.price);
  const n = prices.length;
  if (n < 3) return { action: 'HOLD', confidence: 30, reason: 'Not enough historical data to make a recommendation.', optimalWindow: 'N/A' };

  // 1. Price trend via regression
  const dataPoints = prices.map((p, i) => [i, p]);
  const regression = linearRegression(dataPoints);
  const slope = regression.m;
  const trendScore = slope > 0 ? 1 : slope < -10 ? -1 : 0;

  // 2. Current price vs 90-day average
  const recentPrices = prices.slice(-3);
  const avg = mean(prices);
  const currentPrice = prices[n - 1];
  const priceVsAvg = (currentPrice - avg) / avg;
  const priceScore = priceVsAvg > 0.05 ? 1 : priceVsAvg < -0.05 ? -1 : 0;

  // 3. Weather impact
  const weatherScores = weatherData?.map(w => w.impact_score) || [0];
  const avgWeatherImpact = mean(weatherScores);
  const weatherScore = avgWeatherImpact < -0.2 ? 1 : avgWeatherImpact > 0.3 ? -0.5 : 0;
  // Bad weather → supply decrease → prices might rise → sell later = HOLD

  // Composite
  const composite = trendScore * 0.4 + priceScore * 0.4 + weatherScore * 0.2;
  
  let action, reason, confidence;
  const today = new Date();

  if (composite > 0.3) {
    action = 'SELL';
    confidence = Math.min(85, Math.round(50 + composite * 40));
    reason = `${commodity} prices are ${priceVsAvg > 0 ? 'above' : 'near'} the seasonal average with ${slope > 0 ? 'an upward' : 'a stable'} trend. Current market conditions favor selling.`;
  } else if (composite < -0.3) {
    action = 'WAIT';
    confidence = Math.min(80, Math.round(50 + Math.abs(composite) * 35));
    reason = `${commodity} prices are below average and ${slope < 0 ? 'trending down' : 'unstable'}. Consider waiting for better conditions.`;
  } else {
    action = 'HOLD';
    confidence = Math.round(45 + Math.abs(composite) * 25);
    reason = `${commodity} prices are near average. Market conditions are mixed — hold and watch for a clearer trend.`;
  }

  // Optimal window
  const optStart = new Date(today);
  optStart.setDate(optStart.getDate() + (action === 'SELL' ? 1 : action === 'HOLD' ? 5 : 10));
  const optEnd = new Date(optStart);
  optEnd.setDate(optEnd.getDate() + 3);
  const optimalWindow = `${optStart.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${optEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;

  return { action, confidence, reason, optimalWindow };
}
