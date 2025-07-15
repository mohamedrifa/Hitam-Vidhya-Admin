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
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const exportToExcel = () => {
    const headers = [
      'Name',
      'Fees',
      'Type',
      'Discount',
      'Course Level',
      'Category',
      'Duration',
      'Days Left',
      'Ratings',
      'Description',
      'Template Image',
      'Created At'
    ];

    const csvContent = [
      headers.join(','),

      ...courses.map(course =>
        [
          course.name,
          course.fees,
          course.type,
          course.discount || '0', 
          course.course_level,
          course.category,
          course.duration,
          course.days_left,
          course.ratings,
          `"${course.description?.replace(/\n/g, ' ').replace(/"/g, '""') || ''}"`,
          course.template_image,
          new Date(course.createdAt).toLocaleString()
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');

    // Format filename with date: dd-mm-yyyy
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    const formattedDate = `${dd}-${mm}-${yyyy}`;

    a.href = url;
    a.download = `CoursesData[${formattedDate}].csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };



  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        setCourses(Array.isArray(res.data) ? res.data : res.data.data);
      } catch (err) {
        console.error('Error fetching courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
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

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg shadow-slate-200/50 p-8 border border-slate-200/60">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
            <FunnelIcon className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Filter & Search</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Search */}
          <div className="relative md:col-span-2">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium placeholder-slate-400 transition-all duration-200"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium appearance-none cursor-pointer transition-all duration-200"
            >
              <option value="all">All Categories</option>
              <option value="IT">IT</option>
              <option value="Non-IT">Non-IT</option>
            </select>
            <AcademicCapIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
          </div>

          {/* Export Button */}
          <button
            onClick={exportToExcel}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 font-semibold shadow-lg shadow-emerald-200/50 hover:shadow-xl hover:scale-105"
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
    </div>
  );
}

export default ManageCourses;