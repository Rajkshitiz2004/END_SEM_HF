import React from 'react';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = ({ issHistory, newsData }) => {
  // Speed Chart Data
  const speedChartData = {
    labels: issHistory.map(h => h.time),
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data: issHistory.map(h => h.speed),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.4,
        pointRadius: 2,
      },
    ],
  };

  // News Distribution Data
  const categories = {};
  newsData.forEach(article => {
    // For demo purposes, we'll categorize by source if category isn't available
    const cat = article.source.name || 'Other';
    categories[cat] = (categories[cat] || 0) + 1;
  });

  const newsChartData = {
    labels: Object.keys(categories),
    datasets: [
      {
        data: Object.values(categories),
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(147, 51, 234, 0.7)',
          'rgba(236, 72, 153, 0.7)',
          'rgba(249, 115, 22, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(234, 179, 8, 0.7)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          font: { size: 10 },
        }
      },
      x: {
        display: false,
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass rounded-3xl p-6 h-64 flex flex-col">
        <h3 className="font-bold mb-4 text-slate-700 dark:text-slate-300">ISS Speed Trend (Last 30)</h3>
        <div className="flex-1">
          <Line data={speedChartData} options={options} />
        </div>
      </div>
      
      <div className="glass rounded-3xl p-6 h-64 flex flex-col">
        <h3 className="font-bold mb-4 text-slate-700 dark:text-slate-300">News Source Distribution</h3>
        <div className="flex-1 flex justify-center">
          <div className="w-48 h-48">
            <Pie data={newsChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
