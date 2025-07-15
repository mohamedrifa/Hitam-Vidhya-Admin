import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  BookOpenIcon,
  FunnelIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api'

function ManageCourses() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);


  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      await api.delete(`/courses/${id}`);
      setCourses(prev => prev.filter(course => course._id !== id)); // update list after deletion
    } catch (err) {
      console.error('Delete error:', err);
      alert('❌ Failed to delete course');
    }
  };


  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase());

    const courseCategory = course.category?.toLowerCase() || '';
    const selectedCategory = categoryFilter.toLowerCase();

    const matchesCategory = selectedCategory === 'all' || courseCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));


  // Move this OUTSIDE of useEffect
const fetchCourses = async (nextPage = 1) => {
  try {
    setLoading(true);
    const res = await api.get(`/courses?page=${nextPage}&limit=10`);
    const data = Array.isArray(res.data) ? res.data : res.data.data;

    if (nextPage === 1) {
      setCourses(data);
    } else {
      setCourses(prev => [...prev, ...data]);
    }

    setHasMore(data.length === 10); // if fewer than 10, no more pages
    setPage(nextPage);
  } catch (err) {
    console.error('Error fetching courses:', err);
  } finally {
    setLoading(false);
  }
};

// Then call it in a clean useEffect
useEffect(() => {
  fetchCourses(1);
}, []);


  if (loading) {
    return <div className="text-center py-12 text-slate-500 font-medium">Loading courses...</div>;
  }



  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            Manage Courses
          </h1>
          <p className="mt-2 text-slate-600 font-medium">Add, edit, and manage course offerings</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-slate-200/60">
            <BookOpenIcon className="w-5 h-5 text-slate-500" />
            <span className="text-sm font-medium text-slate-600">{filteredCourses.length} Courses</span>
          </div>
          <button
            onClick={() => navigate('/app/add-course')}
            className="group flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-lg shadow-blue-200/50 hover:shadow-xl hover:scale-105"
          >
            <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            <span>Add Course</span>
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
                  Category
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Course Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Course Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {filteredCourses.map((course) => (
                <tr key={course._id} className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full border ${
                      course.category === 'IT' 
                        ? 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-200' 
                        : 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border-purple-200'
                    }`}>
                      {course.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                        <SparklesIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">{course.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full border ${
                      course.type === 'Certification' 
                        ? 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 border-emerald-200' 
                        : 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-800 border-amber-200'
                    }`}>
                      {course.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                    {course.duration}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                    ₹{course.fees}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => navigate(`/app/edit-course/${course._id}`)}
                        className="group p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 transition-all duration-200 hover:scale-110"
                      >
                        <PencilIcon className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        className="group p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-all duration-200 hover:scale-110"
                      >
                        <TrashIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        

        {filteredCourses.length === 0 && (
          <div className="text-center py-16">
            <AcademicCapIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">No courses found</h3>
            <p className="mt-2 text-slate-500">No courses match your current filter criteria.</p>
          </div>
        )}
      </div>
      <div className="flex justify-end">
        <button
          onClick={() => fetchCourses(page + 1)}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 font-semibold shadow-lg shadow-emerald-200/50 hover:shadow-xl hover:scale-105"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
          <span>Load More Courses</span>
        </button>
      </div>
    </div>
  );
}

export default ManageCourses;