import React, { useEffect, useState } from 'react';
import {
  UserGroupIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function Dashboard() {
  const [stats, setStats] = useState({
    totalEnquiriesThisMonth: 0,
    weeklyEnquiries: 0,
    enrolledCount: 0,
    notInterestedCount: 0,
    currentMonthEnrolled: 0,
    lastMonthEnrolled: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/enquiries/stats");
        const data = await res.data
        
        console.log(data);
        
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
    labels: ['Last Month', 'This Month'],
    datasets: [
      {
        label: 'Enrolled Students',
        data: [stats.lastMonthEnrolled, stats.currentMonthEnrolled],
        backgroundColor: ['rgba(99, 102, 241, 0.8)', 'rgba(16, 185, 129, 0.8)'],
        borderColor: ['rgba(99, 102, 241, 1)', 'rgba(16, 185, 129, 1)'],
        borderWidth: 2,
        borderRadius: 6
      }
    ]
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: {
            size: 12
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-600 text-sm">Quick overview of current enquiry stats</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 rounded-2xl shadow p-5 flex items-center space-x-4"
          >
            <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.title}</p>
              <p className="text-2xl font-bold text-slate-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Enrolled Comparison Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Monthly Enrolled Comparison</h2>
        <div className="h-64">
          <Bar data={barChartData} options={barOptions} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
