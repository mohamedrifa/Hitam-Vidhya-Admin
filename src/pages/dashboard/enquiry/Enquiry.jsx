import React, { useState, useEffect } from 'react';
import {
  ArrowDownTrayIcon,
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
  const [modalOpen, setModalOpen] = useState(false);
  const [formLink, setFormLink] = useState('');


  const itemsPerPage = 30;

  useEffect(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setDateFrom(startOfMonth.toISOString().split('T')[0]);
    setDateTo(endOfMonth.toISOString().split('T')[0]);
  }, []);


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
        },
      });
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
      setEnquiries((prev) =>
        prev.map((enquiry) =>
          enquiry._id === id ? { ...enquiry, status: newStatus } : enquiry
        )
      );

    } catch (err) {
      console.error('Status update failed', err);
      alert('Failed to update status');
    }
  };

  const exportToExcel = () => {
    if (enquiries.length === 0) {
      alert('No enquiries available to export.');
      return;
    }

    const headers = ['Name', 'Email', 'Phone', 'Course Name', 'Contact Date', 'Contact Time', 'Status'];

    const csvContent = [
      headers.join(','),
      ...enquiries.map((e) =>
        [
          e.name,
          e.email,
          e.mobile,
          e.courseName,
          e.date,
          e.time,
          e.status,
        ].map((field) => `"${field || ''}"`).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enquiries-page-${currentPage}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

  const generateFormLink = async (id, courseName, fees) => {
    const url = `${window.location.origin}/enrol?id=${id}&courseName=${courseName}&fees=${fees}`;
    navigator.clipboard.writeText(url);
    setFormLink(url);
    setModalOpen(true);
  };


  const getStatusColor = (status) => {
    switch (status) {
      case 'interested':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'not_interested':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'enrolled':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const SkeletonRow = () => (
    <tr className="animate-pulse bg-slate-50">
      {Array(7)
        .fill()
        .map((_, i) => (
          <td key={i} className="p-3">
            <div className="h-4 bg-slate-200 rounded w-full"></div>
          </td>
        ))}
    </tr>
  );

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-green-600">Enquiry Management</h1>
          <p className="text-slate-600 mt-1 text-sm md:text-base">Track and manage course enquiries.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center bg-slate-100 rounded-xl px-3 py-1.5 text-sm">
            <UserGroupIcon className="w-4 h-4 text-slate-500 mr-2" />
            {enquiries.length} Enquiries
          </div>
          <div className="flex items-center bg-emerald-50 rounded-xl px-3 py-1.5 text-sm border border-emerald-200">
            <ChartBarIcon className="w-4 h-4 text-emerald-600 mr-2" />
            <span className="font-semibold text-emerald-700">Active</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow border p-4 sm:p-6 space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <AdjustmentsHorizontalIcon className="w-5 h-5 text-green-500" />
          <h2 className="text-base sm:text-lg font-bold text-slate-800">Filters</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg bg-white shadow-sm"
            >
              <option value="all">All Status</option>
              <option value="enquired">Enquired</option>
              <option value="interested">Interested</option>
              <option value="not_interested">Not Interested</option>
              <option value="enrolled">Enrolled</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-700 mb-1">Contact Date From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-4 py-2 border rounded-lg shadow-sm"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-700 mb-1">Contact Date To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-4 py-2 border rounded-lg shadow-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={exportToExcel}
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl shadow w-full"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              Export Excel
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-auto bg-white rounded-2xl shadow border p-4">
        <table className="w-full min-w-[800px] text-sm">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Course</th>
              <th className="p-3">Contact Date</th>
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
                    <td className="p-3 space-x-2">
                      <button
                        onClick={() => onDeleteData(e._id)}
                        className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition"
                      >
                        Delete
                      </button>
                      {e.status === 'interested' && (
                        <button
                          onClick={() => generateFormLink(e._id, e.courseName, e.courseID?.fees)}
                          className="px-3 py-1 text-sm font-medium text-white bg-green-500 rounded-lg hover:bg-green-600 transition"
                        >
                          Generate Form
                        </button>
                      )}
                    </td>

                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && enquiries.length === 0 && (
          <div className="text-center py-10 text-slate-500">No data available.</div>
        )}
      </div>
      

      <div className="flex flex-wrap gap-2 justify-center pt-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Prev
        </button>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-4 py-2 border rounded ${currentPage === i + 1 ? 'bg-green-600 text-white' : ''}`}
          >
            {i + 1}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Next
        </button>
      </div>
        {modalOpen && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm bg-white/30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold text-slate-800">Form Link Generated</h2>
            <p className="text-sm text-slate-600">
              Link has been copied to clipboard. You can also manually copy it below:
            </p>
            <div className="bg-slate-100 px-4 py-2 rounded text-slate-700 text-sm break-all border border-slate-200">
              {formLink}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Enquiry;