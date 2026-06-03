import { useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function ForecastChart({ historicalData, forecastData }) {
  const chartRef = useRef(null);

  const histLabels = historicalData.map(d => d.label || d.month);
  const foreLabels = forecastData.map(d => d.dateLabel);
  const labels = [...histLabels, ...foreLabels];

  const histPrices = historicalData.map(d => d.price);
  const forePrices = forecastData.map(d => d.predictedPrice);
  const upperBounds = forecastData.map(d => d.upperBound);
  const lowerBounds = forecastData.map(d => d.lowerBound);

  const data = {
    labels,
    datasets: [
      {
        label: 'Historical Price',
        data: [...histPrices, ...Array(foreLabels.length).fill(null)],
        borderColor: '#1a5d1a',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
          gradient.addColorStop(0, 'rgba(26, 93, 26, 0.2)');
          gradient.addColorStop(1, 'rgba(26, 93, 26, 0.01)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 0,
        pointHoverRadius: 5,
      },
      {
        label: 'Forecast',
        data: [...Array(histLabels.length).fill(null), ...forePrices],
        borderColor: '#d97706',
        borderDash: [8, 4],
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 3,
        pointBackgroundColor: '#d97706',
        fill: false,
      },
      {
        label: 'Upper Bound',
        data: [...Array(histLabels.length).fill(null), ...upperBounds],
        borderColor: 'transparent',
        backgroundColor: 'rgba(217, 119, 6, 0.1)',
        fill: '+1',
        tension: 0.4,
        pointRadius: 0,
      },
      {
        label: 'Lower Bound',
        data: [...Array(histLabels.length).fill(null), ...lowerBounds],
        borderColor: 'transparent',
        fill: false,
        tension: 0.4,
        pointRadius: 0,
      },
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        display: true,
        labels: {
          filter: (item) => !['Upper Bound', 'Lower Bound'].includes(item.text),
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: 'Inter', size: 12 },
        bodyFont: { family: 'Inter', size: 13, weight: '600' },
        callbacks: {
          label: (ctx) => {
            if (['Upper Bound', 'Lower Bound'].includes(ctx.dataset.label)) return null;
            const type = ctx.datasetIndex === 0 ? 'Actual' : 'Predicted';
            return `${type}: ₹${ctx.parsed.y?.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 10 }, color: '#94a3b8', maxRotation: 45 } },
      y: {
        grid: { color: 'rgba(0,0,0,0.04)' },
        ticks: {
          font: { family: 'Inter', size: 11 },
          color: '#94a3b8',
          callback: (v) => '₹' + v.toLocaleString('en-IN'),
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Line ref={chartRef} data={data} options={options} />
    </div>
  );
}
