import React from 'react';
import {
  UserGroupIcon,
  CalendarDaysIcon,
  HeartIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  ArrowTrendingUpIcon as TrendingUpIcon,
} from '@heroicons/react/24/outline';
import { Line, Pie, Bar, Doughnut } from 'react-chartjs-2';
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
  BarElement,
} from 'chart.js';
import { useData } from '../../context/DataContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

function Dashboard() {
  const { getDashboardStats } = useData();
  const stats = getDashboardStats();

  // Stats Cards Data
  const statsCards = [
    {
      name: 'Total Enquiries',
      subtitle: 'This Month',
      value: stats.totalEnquiriesThisMonth.toString(),
      icon: UserGroupIcon,
      gradient: 'from-blue-500 to-cyan-500',
      change: stats.totalEnquiriesLastMonth > 0 
        ? `${Math.round(((stats.totalEnquiriesThisMonth - stats.totalEnquiriesLastMonth) / stats.totalEnquiriesLastMonth) * 100)}%`
        : '+100%',
      changeType: stats.totalEnquiriesThisMonth >= stats.totalEnquiriesLastMonth ? 'increase' : 'decrease',
      bgPattern: 'bg-blue-50'
    },
    {
      name: 'Weekly Enquiries',
      subtitle: 'This Week',
      value: stats.weeklyEnquiries.toString(),
      icon: CalendarDaysIcon,
      gradient: 'from-emerald-500 to-teal-500',
      change: '+8%',
      changeType: 'increase',
      bgPattern: 'bg-emerald-50'
    },
    {
      name: 'Interested Students',
      subtitle: 'Active Leads',
      value: stats.interestedStudents.toString(),
      icon: HeartIcon,
      gradient: 'from-pink-500 to-rose-500',
      change: '+15%',
      changeType: 'increase',
      bgPattern: 'bg-pink-50'
    },
    {
      name: 'Pending Enquiries',
      subtitle: 'Need Follow-up',
      value: stats.pendingEnquiries.toString(),
      icon: ClockIcon,
      gradient: 'from-amber-500 to-orange-500',
      change: '-5%',
      changeType: 'decrease',
      bgPattern: 'bg-amber-50'
    },
  ];

  // Chart 1: Bar Chart - Last Month vs This Month Enquiries
  const barChartData = {
    labels: ['Last Month', 'This Month'],
    datasets: [
      {
        label: 'Total Enquiries',
        data: [stats.totalEnquiriesLastMonth, stats.totalEnquiriesThisMonth],
        backgroundColor: [
          'rgba(147, 51, 234, 0.8)',
          'rgba(59, 130, 246, 0.8)',
        ],
        borderColor: [
          'rgba(147, 51, 234, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  // Chart 2: Pie Chart - Status Distribution
  const pieChartData = {
    labels: ['Not Enquiry', 'Interested', 'Not Interested'],
    datasets: [
      {
        data: [stats.pendingEnquiries, stats.interestedStudents, stats.notInterestedStudents],
        backgroundColor: [
          'rgba(148, 163, 184, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(148, 163, 184, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  // Chart 3: Line Chart - Last Month vs This Month Interested Students
  const lineChartData = {
    labels: ['Last Month', 'This Month'],
    datasets: [
      {
        label: 'Interested Students',
        data: [stats.lastMonthInterested, stats.currentMonthInterested],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 8,
        pointHoverRadius: 10,
      },
    ],
  };

  // Chart 4: Doughnut Chart - IT vs Non-IT Courses
  const doughnutChartData = {
    labels: ['IT Courses', 'Non-IT Courses'],
    datasets: [
      {
        data: [stats.itCourses, stats.nonItCourses],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(249, 115, 22, 0.8)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 2,
        hoverOffset: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
            weight: '500'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(148, 163, 184, 0.1)',
        },
        ticks: {
          font: {
            size: 11,
            weight: '500'
          }
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-600 font-medium">Welcome to Hitam Vidhya Admin Dashboard</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-200/60">
              <EyeIcon className="w-5 h-5 text-slate-500" />
              <span className="text-sm font-medium text-slate-600">Live View</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <div key={index} className="group relative">
            <div className={`absolute inset-0 ${stat.bgPattern} rounded-3xl transform rotate-1 group-hover:rotate-2 transition-transform duration-300`} />
            <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl p-6 border border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-center space-x-2">
                      {stat.changeType === 'increase' ? (
                        <ArrowUpIcon className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <ArrowDownIcon className="w-4 h-4 text-red-500" />
                      )}
                      <span className={`text-sm font-bold ${stat.changeType === 'increase' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-600">{stat.name}</p>
                    <p className="text-xs text-slate-500">{stat.subtitle}</p>
                    <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Bar Chart - Last Month vs This Month */}
        <div className="bg-white/90 rounded-3xl p-8 border border-slate-200 shadow-lg">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Monthly Enquiry Comparison</h3>
              <p className="text-sm text-slate-500 font-medium">Last Month vs This Month</p>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUpIcon className="w-5 h-5 text-purple-500" />
              <span className="text-sm font-semibold text-purple-600">Monthly Trend</span>
            </div>
          </div>
          <div className="h-64">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 2: Pie Chart - Status Distribution */}
        <div className="bg-white/90 rounded-3xl p-8 border border-slate-200 shadow-lg">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Status Distribution</h3>
              <p className="text-sm text-slate-500 font-medium">Current Status Overview</p>
            </div>
            <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse"></div>
          </div>
          <div className="h-64">
            <Pie data={pieChartData} options={pieChartOptions} />
          </div>
        </div>

        {/* Chart 3: Line Chart - Interested Students Trend */}
        <div className="bg-white/90 rounded-3xl p-8 border border-slate-200 shadow-lg">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Interested Students Trend</h3>
              <p className="text-sm text-slate-500 font-medium">Last Month vs This Month</p>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUpIcon className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-semibold text-blue-600">Interest Growth</span>
            </div>
          </div>
          <div className="h-64">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 4: Doughnut Chart - IT vs Non-IT */}
        <div className="bg-white/90 rounded-3xl p-8 border border-slate-200 shadow-lg">
          <div className="flex justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Course Categories</h3>
              <p className="text-sm text-slate-500 font-medium">IT vs Non-IT Distribution</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-xs font-medium text-slate-600">
                {Math.round((stats.itCourses / (stats.itCourses + stats.nonItCourses)) * 100)}% IT
              </span>
            </div>
          </div>
          <div className="h-64">
            <Doughnut data={doughnutChartData} options={pieChartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;