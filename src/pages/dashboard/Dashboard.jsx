import React, { useEffect, useState } from 'react';
import {
  UserGroupIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import api from '../../services/api';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const [stats, setStats] = useState({
    totalEnquiriesThisMonth: 0,
    weeklyEnquiries: 0,
    enrolledCount: 0,
    notInterestedCount: 0,
    currentMonthEnrolled: 0,
    lastMonthEnrolled: 0,
    weeklyEnquiriesBreakdown: [],
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/enquiries/stats");
        const data = await res.data;
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch enquiry stats', err);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Enquiries This Month',
      value: stats.totalEnquiriesThisMonth,
      icon: UserGroupIcon,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Weekly Enquiries',
      value: stats.weeklyEnquiries,
      icon: CalendarDaysIcon,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Enrolled Students',
      value: stats.enrolledCount,
      icon: CheckCircleIcon,
      color: 'from-purple-500 to-indigo-500',
    },
    {
      title: 'Not Interested',
      value: stats.notInterestedCount,
      icon: XCircleIcon,
      color: 'from-red-500 to-pink-500',
    },
  ];

  const barChartData = {
    labels: ['Enrolled Students'],
    datasets: [
      {
        label: 'Last Month',
        data: [stats.lastMonthEnrolled],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 6,
      },
      {
        label: 'This Month',
        data: [stats.currentMonthEnrolled],
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 12 }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      }
    }
  };

  const interestedCount = Math.max(
    stats.totalEnquiriesThisMonth - stats.enrolledCount - stats.notInterestedCount,
    0
  );

  const pieChartData = {
    labels: ['Total Enquiries', 'Interested (Not Enrolled)', 'Enrolled'],
    datasets: [
      {
        data: [
          stats.totalEnquiriesThisMonth,
          interestedCount,
          stats.enrolledCount
        ],
        backgroundColor: ['#3B82F6', '#FBBF24', '#10B981'],
        hoverOffset: 6,
        borderRadius: 6,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 12 },
        },
      },
    },
    cutout: '0%', // full pie (set to '60%' for donut)
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl  font-bold text-green-600">Dashboard</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          Quick overview of current enquiry stats
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 flex items-center space-x-4 hover:shadow-md transition-shadow"
          >
            <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.title}</p>
              <p className="text-xl font-semibold text-slate-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid: Bar and Pie side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Enrolled Comparison */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-800 mb-4">
            Monthly Enrolled Comparison
          </h2>
          <div className="w-full h-72 sm:h-80 md:h-96">
            <Bar data={barChartData} options={barOptions} />
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-800 mb-4 text-center">
            Enquiry Breakdown (This Month)
          </h2>
          <div className="w-full h-72 sm:h-80 md:h-96">
            <Pie data={pieChartData} options={pieOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
