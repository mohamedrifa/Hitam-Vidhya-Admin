import React, { useState, useEffect } from 'react';
import {
  FunnelIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  UserGroupIcon,
  ChartBarIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api.js';

function Enquiry() {
  const [enquiries, setEnquiries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  // Fetch enquiries
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const response = await api.get('/enquiries');
      const data = response.data.docs;
      setEnquiries(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  // Set default date range
  useEffect(() => {
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    setDateTo(today.toISOString().split('T')[0]);
    setDateFrom(oneMonthAgo.toISOString().split('T')[0]);
  }, []);

  // Update status
  const handleStatusChange = async (_id, newStatus) => {
    try {
      await api.put(`/enquiries/${_id}`, { status: newStatus });
      fetchEnquiries();
    } catch (error) {
      console.error('Error updating enquiry status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  // Status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'interested':
        return 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 border-emerald-200';
      case 'not_interested':
        return 'bg-gradient-to-r from-red-100 to-rose-100 text-red-800 border-red-200';
      case 'enrolled':
        return 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gradient-to-r from-slate-100 to-gray-100 text-slate-800 border-slate-200';
    }
  };

  // Sort and filter
  const statusPriority = {
    enquired: 1,
    interested: 2,
    enrolled: 3,
    not_interested: 4,
  };

  const sortedAndFiltered = enquiries
    .filter((enquiry) => {
      const matchesSearch =
        enquiry.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.courseName?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || enquiry.status === statusFilter;

      const createdAt = enquiry.createdAt?.split('T')[0];
      const matchesDateFrom = !dateFrom || createdAt >= dateFrom;
      const matchesDateTo = !dateTo || createdAt <= dateTo;

      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
    })
    .sort(
      (a, b) =>
        statusPriority[a.status] - statusPriority[b.status] ||
        new Date(b.date) - new Date(a.date)
    );


  // Pagination logic
  const totalPages = Math.ceil(sortedAndFiltered.length / itemsPerPage);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages]);

  const paginatedEnquiries = sortedAndFiltered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Export CSV
  const exportToExcel = () => {
    const headers = ['Name', 'Email', 'Phone', 'Course Name', 'Contact Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...sortedAndFiltered.map((enquiry) =>
        [
          enquiry.name,
          enquiry.email,
          enquiry.mobile,
          enquiry.courseName,
          enquiry.date,
          enquiry.status
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enquiries.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return <h1>Loading...</h1>;
  }

  const filteredEnquiries = sortedAndFiltered;

  // START UI
  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            Enquiry Management
          </h1>
          <p className="mt-2 text-slate-600 font-medium">Manage and track student enquiries</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-200/60">
            <UserGroupIcon className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-medium text-slate-600">{filteredEnquiries.length} Enquiries</span>
          </div>
          <div className="flex items-center space-x-2 bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-200">
            <ChartBarIcon className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-semibold text-emerald-700">Active</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg shadow-slate-200/50 p-8 border border-slate-200/60">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl">
            <AdjustmentsHorizontalIcon className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Filter & Search</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search enquiries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium placeholder-slate-400 transition-all duration-200"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium appearance-none cursor-pointer transition-all duration-200"
            >
              <option value="all">All Status</option>
              <option value="enquired">Enquired</option>
              <option value="interested">Interested</option>
              <option value="not_interested">Not Interested</option>
              <option value="enrolled">Enrolled</option>


            </select>
            <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>

          {/* Date From */}
          <div className="relative">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200"
            />
            <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>

          {/* Date To */}
          <div className="relative">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200"
            />
            <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Export Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={exportToExcel}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 font-semibold shadow-lg shadow-emerald-200/50 hover:shadow-xl hover:scale-105"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Course
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Contact Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {paginatedEnquiries.map((enquiry) => (
                <tr key={enquiry._id} className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {enquiry.name.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">{enquiry.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {enquiry.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {enquiry.mobile}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {enquiry.courseName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {new Date(enquiry.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={enquiry.status}
                      onChange={(e) => handleStatusChange(enquiry._id, e.target.value)}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border-2 focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all duration-200 ${getStatusColor(enquiry.status)}`}
                    >
                      <option value="enquired">Enquired</option>
                      <option value="interested">Interested</option>
                      <option value="not_interested">Not Interested</option>
                      <option value="enrolled">Enrolled</option>

                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-wrap justify-center items-center space-x-2 mt-6 px-4 pb-6">
              {/* Prev Button */}
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  currentPage === 1
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Prev
              </button>

              {/* Page Numbers */}
              {[...Array(totalPages)].map((_, index) => {
                const page = index + 1;
                return (
                  <button
                    key={index}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                      currentPage === page
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              {/* Next Button */}
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  currentPage === totalPages
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Next
              </button>
            </div>
          )}

        </div>

        {filteredEnquiries.length === 0 && (
          <div className="text-center py-16">
            <UserGroupIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">No enquiries found</h3>
            <p className="mt-2 text-slate-500">No enquiries match your current filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Enquiry;