import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, PencilIcon, TrashIcon, ArrowDownTrayIcon,
  MagnifyingGlassIcon, AcademicCapIcon, BookOpenIcon, FunnelIcon, SparklesIcon
} from '@heroicons/react/24/outline';

function ManageCourses() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [courses, setCourses] = useState([
    { id: 1, category: 'IT', courseName: 'Full Stack Web Development', courseType: 'Certification', duration: '6 months', price: '₹45,000', createdAt: '2024-01-15' },
    { id: 2, category: 'IT', courseName: 'Data Science & Analytics', courseType: 'Diploma', duration: '12 months', price: '₹75,000', createdAt: '2024-01-14' },
    { id: 3, category: 'Non-IT', courseName: 'Digital Marketing', courseType: 'Certification', duration: '4 months', price: '₹25,000', createdAt: '2024-01-13' },
    { id: 4, category: 'IT', courseName: 'Mobile App Development', courseType: 'Certification', duration: '8 months', price: '₹55,000', createdAt: '2024-01-12' },
    { id: 5, category: 'Non-IT', courseName: 'Graphic Design', courseType: 'Diploma', duration: '10 months', price: '₹35,000', createdAt: '2024-01-11' }
  ]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      setCourses(courses.filter(course => course.id !== id));
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const exportToExcel = () => {
    const headers = ['Category', 'Course Name', 'Course Type', 'Duration', 'Price', 'Created Date'];
    const csvContent = [
      headers.join(','),
      ...filteredCourses.map(course => 
        [course.category, course.courseName, course.courseType, 
         course.duration, course.price, course.createdAt].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'courses.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-8 bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[#018002]">Manage Courses</h1>
          <p className="mt-2 text-gray-600 font-medium">Add, edit, and manage course offerings</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-white rounded-xl px-4 py-2 border border-gray-200">
            <BookOpenIcon className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-600">{filteredCourses.length} Courses</span>
          </div>
          <Link
            to="/add-course"
            className="group flex items-center space-x-2 px-6 py-3 bg-[#f5c600] hover:bg-[#018002] text-black hover:text-white rounded-xl transition duration-300 font-semibold shadow"
          >
            <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            <span>Add Course</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-6 border border-gray-200">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-[#018002] rounded-xl">
            <FunnelIcon className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-bold text-[#018002]">Filter & Search</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="relative md:col-span-2">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#f5c600] transition"
            />
          </div>

          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#f5c600] transition"
            >
              <option value="all">All Categories</option>
              <option value="IT">IT</option>
              <option value="Non-IT">Non-IT</option>
            </select>
            <AcademicCapIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          <button
            onClick={exportToExcel}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-[#f5c600] hover:bg-[#018002] text-black hover:text-white rounded-xl transition duration-300 font-semibold shadow"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['Category', 'Course Name', 'Course Type', 'Duration', 'Price', 'Actions'].map(header => (
                  <th key={header} className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredCourses.map((course) => (
                <tr key={course.id}>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      course.category === 'IT'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {course.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">{course.courseName}</td>
                  <td className="px-6 py-4">{course.courseType}</td>
                  <td className="px-6 py-4">{course.duration}</td>
                  <td className="px-6 py-4 font-bold">{course.price}</td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-3">
                      <Link to={`/edit-course/${course.id}`} className="p-2 rounded-full bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition">
                        <PencilIcon className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(course.id)} className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition">
                        <TrashIcon className="w-4 h-4" />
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
            <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">No courses found</h3>
            <p className="mt-2 text-gray-500">No courses match your current filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageCourses;
