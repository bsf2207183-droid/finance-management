import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BalanceTrendChart = ({ data }) => {
  if (!data || (!data.dailyData && !data.monthlyData) || (data.dailyData && data.dailyData.length === 0 && data.monthlyData && data.monthlyData.length === 0)) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        <p>No data available for chart</p>
      </div>
    );
  }

  const displayData = data.dailyData || data.monthlyData || [];
  const labels = displayData.map(item => {
    if (item.day) return `Day ${item.day}`;
    if (item.monthName) return item.monthName;
    if (item.month) return `Month ${item.month}`;
    return 'Unknown';
  });

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: displayData.map(item => item.income || 0),
        backgroundColor: '#10b98180',
        borderColor: '#10b981',
        borderWidth: 2,
        borderRadius: 4
      },
      {
        label: 'Expenses',
        data: displayData.map(item => item.expenses || 0),
        backgroundColor: '#ef444480',
        borderColor: '#ef4444',
        borderWidth: 2,
        borderRadius: 4
      },
      {
        label: 'Balance',
        data: displayData.map(item => item.balance || 0),
        backgroundColor: '#3b82f680',
        borderColor: '#3b82f6',
        borderWidth: 2,
        borderRadius: 4
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {
            size: 13,
            weight: 500
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
          drawBorder: false
        },
        ticks: {
          font: { size: 12 },
          color: '#6B7280'
        }
      },
      x: {
        grid: {
          display: false,
          drawBorder: false
        },
        ticks: {
          font: { size: 12 },
          color: '#6B7280'
        }
      }
    }
  };

  return <Bar data={chartData} options={options} />;
};

export default BalanceTrendChart;
