import React, { useState, useEffect } from 'react';
import {
  FunnelIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  UserGroupIcon,
  ChartBarIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api.js';

function Enquiry() {
  const [enquiries, setEnquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 30;

  // Set default date range (last 30 days)
  useEffect(() => {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 30);
    setDateTo(today.toISOString().split('T')[0]);
    setDateFrom(past.toISOString().split('T')[0]);
  }, []);

  // Fetch Enquiries
  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const res = await api.get('/enquiries', {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          startDate: dateFrom,
          endDate: dateTo,
          page: currentPage,
          limit: itemsPerPage,
        }
      });

      console.log(res.data)

      setEnquiries(res.data.docs || []);
      setTotalPages(res.data.totalPages || 1);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter, dateFrom, dateTo, currentPage]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/enquiries/${id}`, { status: newStatus });
      fetchEnquiries();
    } catch (err) {
      console.error('Status update failed', err);
      alert('Failed to update status');
    }
  };

  const exportToExcel = async () => {
    try {
      const res = await api.get('/enquiries', {
        params: {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          startDate: dateFrom,
          endDate: dateTo,
          page: 1,
          limit: 10000
        }
      });

      const headers = ['Name', 'Email', 'Phone', 'Course Name', 'Contact Date', 'Contact Time', 'Status'];
      const csvContent = [
        headers.join(','),
        ...res.data.docs.map(e => [
          e.name, e.email, e.mobile, e.courseName, e.date, e.time, e.status
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CSV Export failed:', err);
      alert('Failed to export');
    }
  };

  const onDeleteData = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      await api.delete(`/enquiries/${id}`);
      fetchEnquiries();
    } catch (err) {
      console.error('Delete failed', err);
      alert('Could not delete enquiry');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'interested': return 'bg-green-100 text-green-800 border-green-200';
      case 'not_interested': return 'bg-red-100 text-red-800 border-red-200';
      case 'enrolled': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const SkeletonRow = () => (
    <tr className="animate-pulse bg-slate-50">
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-24"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-32"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-28"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
      <td className="p-3"><div className="h-4 bg-slate-200 rounded w-10"></div></td>
    </tr>
  );

  return (
    <div className="p-6 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-800">Enquiry Management</h1>
          <p className="text-slate-600 mt-2">Track and manage course enquiries.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center bg-slate-100 rounded-xl px-4 py-2">
            <UserGroupIcon className="w-5 h-5 text-slate-500 mr-2" />
            <span>{enquiries.length} Enquiries</span>
          </div>
          <div className="flex items-center bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-200">
            <ChartBarIcon className="w-5 h-5 text-emerald-600 mr-2" />
            <span className="font-semibold text-emerald-700">Active</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow border p-6 space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <AdjustmentsHorizontalIcon className="w-6 h-6 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-800">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg bg-white shadow-sm"
            >
              <option value="all">All Status</option>
              <option value="enquired">Enquired</option>
              <option value="interested">Interested</option>
              <option value="not_interested">Not Interested</option>
              <option value="enrolled">Enrolled</option>
            </select>
            <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg shadow-sm"
            />
            <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg shadow-sm"
            />
            <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="text-right">
          <button
            onClick={exportToExcel}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl shadow"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto bg-white rounded-2xl shadow border p-4">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Course</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
              : enquiries.map((e) => (
                <tr key={e._id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold">{e.name}</td>
                  <td className="p-3">{e.email}</td>
                  <td className="p-3">{e.mobile}</td>
                  <td className="p-3">{e.courseName}</td>
                  <td className="p-3">{new Date(e.date).toLocaleDateString()}</td>
                  <td className="p-3">
                    <select
                      value={e.status}
                      onChange={(ev) => handleStatusChange(e._id, ev.target.value)}
                      className={`px-3 py-1 text-sm border rounded-lg ${getStatusColor(e.status)}`}
                    >
                      <option value="enquired">Enquired</option>
                      <option value="interested">Interested</option>
                      <option value="not_interested">Not Interested</option>
                      <option value="enrolled">Enrolled</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <button onClick={() => onDeleteData(e._id)} className="text-red-600 text-sm hover:underline">Delete</button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>

        {!loading && enquiries.length === 0 && (
          <div className="text-center py-10 text-slate-500">No enquiries found.</div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex gap-2 justify-center pt-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Prev
        </button>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-4 py-2 border rounded ${currentPage === i + 1 ? 'bg-blue-600 text-white' : ''}`}
          >
            {i + 1}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Enquiry;
