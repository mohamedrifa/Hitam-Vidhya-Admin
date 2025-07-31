import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  BookOpenIcon,
  FunnelIcon,
  SparklesIcon,
  CurrencyRupeeIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api';

function ManageCourses() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchCourses = async (pageToFetch = 1) => {
    try {
      setLoading(true);
      const params = {
        page: pageToFetch,
        limit: 100,
        search: searchTerm,
        category: categoryFilter === 'all' ? undefined : categoryFilter,
      };

      const res = await api.get('/courses', { params });
      const data = Array.isArray(res.data) ? res.data : res.data.data;

      if (pageToFetch === 1) {
        setCourses(data);
      } else {
        setCourses(prev => [...prev, ...data]);
      }

      setHasMore(data.length >= 100); // assume more if 100 fetched
      setPage(pageToFetch);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(1);
  }, [searchTerm, categoryFilter]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(course => course._id !== id));
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const generateFormLink = (id) => {
    const url = `${window.location.origin}/enrol/${id}`;
    navigator.clipboard.writeText(url);
    alert('Form link copied to clipboard!\n\n' + url);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-sm text-center">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Are you sure?</h2>
            <p className="text-sm text-slate-600 mb-6">Do you want to delete this course?</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl hover:bg-slate-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r pb-2 from-green-800 via-green-700 to-green-600 bg-clip-text text-transparent">
            Manage Courses
          </h1>
          <p className="mt-2 text-slate-600 font-medium">Add, edit, and manage course offerings</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-200/60">
            <BookOpenIcon className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-medium text-slate-600">{courses.length} Courses</span>
          </div>
          <button
            onClick={() => navigate('/add-course')}
            className="group flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-lg hover:scale-105"
          >
            <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-slate-200/60">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
            <FunnelIcon className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Filter & Search</h3>
        </div>

        <div className="flex gap-4 mb-6">
          {['all', 'IT', 'NON IT'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-200 border ${
                categoryFilter === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {cat === 'all' ? 'All Courses' : cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 bg-white/80 backdrop-blur-sm font-medium placeholder-slate-400 transition-all duration-200"
          />
        </div>
      </div>

      {/* Course Table */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Category', 'Course Name', 'Course Type', 'Duration', 'Price', 'Actions'].map((header) => (
                  <th key={header} className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-blue-50 transition-all duration-200">
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full border ${
                      course.category === 'IT'
                        ? 'bg-blue-100 text-blue-800 border-blue-200'
                        : 'bg-pink-100 text-pink-800 border-pink-200'
                    }`}>{course.category}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                        <SparklesIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-3 font-bold text-sm text-slate-900">{course.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full border ${
                      course.type === 'Fulltime'
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : 'bg-orange-100 text-orange-800 border-orange-200'
                    }`}>{course.type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{course.duration}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">₹{course.fees}</td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-3">
                      <button onClick={() => navigate(`/edit-course/${course._id}`)} className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 transition-all hover:scale-110" title="Edit Course">
                        <PencilIcon className="w-5 h-5" />
                      </button>
                      <button onClick={() => setConfirmDeleteId(course._id)} className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-all hover:scale-110" title="Delete Course">
                        <TrashIcon className="w-5 h-5" />
                      </button>
                      <button onClick={() => generateFormLink(course._id)} className="p-2 rounded-xl bg-green-50 hover:bg-green-100 text-green-600 transition-all hover:scale-110 cursor-pointer" title="Generate Payment Link">
                        <CurrencyRupeeIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {courses.length === 0 && (
          <div className="text-center py-16">
            <AcademicCapIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">No courses found</h3>
            <p className="mt-2 text-slate-500">No courses match your filter criteria.</p>
          </div>
        )}
      </div>

      {hasMore && (
        <div className="flex justify-end">
          <button
            onClick={() => fetchCourses(page + 1)}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 font-semibold shadow-lg shadow-emerald-200/50 hover:shadow-xl hover:scale-105"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            <span>Load More Courses</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ManageCourses;
