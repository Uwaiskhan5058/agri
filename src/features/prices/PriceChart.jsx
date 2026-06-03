import { useRef, useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const RANGES = [
  { label: '6M', months: 6 },
  { label: '9M', months: 9 },
  { label: '1Y', months: 12 },
];

export default function PriceChart({ commodity, historicalData }) {
  const [range, setRange] = useState('1Y');
  const chartRef = useRef(null);

  const months = RANGES.find(r => r.label === range)?.months || 12;
  const sliced = historicalData.slice(-months);
  const labels = sliced.map(d => d.label || d.month);
  const prices = sliced.map(d => d.price);

  const data = {
    labels,
    datasets: [{
      label: `${commodity} Price (₹/quintal)`,
      data: prices,
      borderColor: '#1a5d1a',
      backgroundColor: (ctx) => {
        const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
        gradient.addColorStop(0, 'rgba(26, 93, 26, 0.3)');
        gradient.addColorStop(1, 'rgba(26, 93, 26, 0.02)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      borderWidth: 3,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointHoverBackgroundColor: '#1a5d1a',
      pointHoverBorderColor: '#fff',
      pointHoverBorderWidth: 3,
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        titleFont: { size: 13, family: 'Inter' },
        bodyFont: { size: 14, family: 'Inter', weight: '600' },
        callbacks: {
          label: (ctx) => `₹${ctx.parsed.y.toLocaleString('en-IN')} / quintal`,
        },
        cornerRadius: 8,
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, family: 'Inter' }, color: '#94a3b8' }
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.04)' },
        ticks: {
          font: { size: 11, family: 'Inter' },
          color: '#94a3b8',
          callback: (v) => '₹' + v.toLocaleString('en-IN'),
        }
      }
    }
  };

  return (
    <div>
      <div className="tabs" style={{ maxWidth: 300, marginBottom: 'var(--space-4)' }}>
        {RANGES.map(r => (
          <button
            key={r.label}
            className={`tab ${range === r.label ? 'active' : ''}`}
            onClick={() => setRange(r.label)}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div className="chart-container">
        <Line ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}
