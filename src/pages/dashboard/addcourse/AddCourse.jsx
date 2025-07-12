import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  AcademicCapIcon,
  ClockIcon,
  CurrencyRupeeIcon,
  StarIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

function AddCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    courseCategory: '',
    courseName: '',
    courseType: '',
    courseLevel: '',
    duration: '',
    fees: '',
    offerDaysLeft: '',
    courseRating: '',
    description: '',
    learnings: 'Key learning outcomes:\n• Comprehensive understanding of core concepts\n• Hands-on practical experience\n• Industry-relevant skills development\n• Project-based learning approach',
    requirements: 'Prerequisites:\n• Basic computer knowledge\n• Willingness to learn\n• Commitment to complete the course\n• Access to computer/laptop'
  });

  const [errors, setErrors] = useState({});

  // Sample course data for editing
  useEffect(() => {
    if (isEditing) {
      const sampleCourse = {
        courseCategory: 'IT',
        courseName: 'Full Stack Web Development',
        courseType: 'Certification',
        courseLevel: 'Intermediate',
        duration: '6 months',
        fees: '45000',
        offerDaysLeft: '15',
        courseRating: '4.5',
        description: 'Comprehensive full-stack web development course covering modern technologies and frameworks.',
        learnings: 'Key learning outcomes:\n• HTML, CSS, JavaScript fundamentals\n• React.js and Node.js development\n• Database design and management\n• API development and integration\n• Deployment and hosting',
        requirements: 'Prerequisites:\n• Basic programming knowledge\n• Understanding of web technologies\n• Computer with internet connection\n• Commitment to 20+ hours per week'
      };
      setFormData(sampleCourse);
    }
  }, [isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.courseCategory) newErrors.courseCategory = 'Course category is required';
    if (!formData.courseName) newErrors.courseName = 'Course name is required';
    if (!formData.courseType) newErrors.courseType = 'Course type is required';
    if (!formData.courseLevel) newErrors.courseLevel = 'Course level is required';
    if (!formData.duration) newErrors.duration = 'Duration is required';
    if (!formData.fees) newErrors.fees = 'Fees is required';
    if (!formData.offerDaysLeft) newErrors.offerDaysLeft = 'Offer days left is required';
    if (!formData.courseRating) newErrors.courseRating = 'Course rating is required';
    if (!formData.description) newErrors.description = 'Description is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      console.log('Course data:', formData);
      alert(isEditing ? 'Course updated successfully!' : 'Course added successfully!');
      navigate('/manage-courses');
    }
  };

  const handleClear = () => {
    setFormData({
      courseCategory: '',
      courseName: '',
      courseType: '',
      courseLevel: '',
      duration: '',
      fees: '',
      offerDaysLeft: '',
      courseRating: '',
      description: '',
      learnings: 'Key learning outcomes:\n• Comprehensive understanding of core concepts\n• Hands-on practical experience\n• Industry-relevant skills development\n• Project-based learning approach',
      requirements: 'Prerequisites:\n• Basic computer knowledge\n• Willingness to learn\n• Commitment to complete the course\n• Access to computer/laptop'
    });
    setErrors({});
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/manage-courses')}
          className="group p-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/60 hover:bg-slate-50 text-slate-600 hover:text-slate-800 transition-all duration-200 hover:scale-105 shadow-lg shadow-slate-200/50"
        >
          <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
        </button>
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            {isEditing ? 'Edit Course' : 'Add New Course'}
          </h1>
          <p className="mt-2 text-slate-600 font-medium">
            {isEditing ? 'Update course information' : 'Create a new course offering'}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-200/60 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-slate-200/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl">
              <AcademicCapIcon className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Course Information</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Course Category */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Category *
              </label>
              <div className="relative">
                <select
                  name="courseCategory"
                  value={formData.courseCategory}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.courseCategory ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Select Category</option>
                  <option value="IT">IT</option>
                  <option value="Non-IT">Non-IT</option>
                </select>
                <AcademicCapIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              </div>
              {errors.courseCategory && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.courseCategory}</span>
                </p>
              )}
            </div>

            {/* Course Name */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Name *
              </label>
              <input
                type="text"
                name="courseName"
                value={formData.courseName}
                onChange={handleChange}
                placeholder="Enter course name"
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.courseName ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              />
              {errors.courseName && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.courseName}</span>
                </p>
              )}
            </div>

            {/* Course Type */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Type *
              </label>
              <select
                name="courseType"
                value={formData.courseType}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.courseType ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Type</option>
                <option value="Certification">Certification</option>
                <option value="Diploma">Diploma</option>
              </select>
              {errors.courseType && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.courseType}</span>
                </p>
              )}
            </div>

            {/* Course Level */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Level *
              </label>
              <select
                name="courseLevel"
                value={formData.courseLevel}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.courseLevel ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              {errors.courseLevel && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.courseLevel}</span>
                </p>
              )}
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Duration *
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g., 6 months"
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.duration ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                />
                <ClockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
              {errors.duration && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.duration}</span>
                </p>
              )}
            </div>

            {/* Fees */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Fees (₹) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="fees"
                  value={formData.fees}
                  onChange={handleChange}
                  placeholder="Enter fees amount"
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.fees ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                />
                <CurrencyRupeeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
              {errors.fees && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.fees}</span>
                </p>
              )}
            </div>

            {/* Offer Days Left */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Offer Days Left *
              </label>
              <input
                type="number"
                name="offerDaysLeft"
                value={formData.offerDaysLeft}
                onChange={handleChange}
                placeholder="Enter number of days"
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.offerDaysLeft ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              />
              {errors.offerDaysLeft && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.offerDaysLeft}</span>
                </p>
              )}
            </div>

            {/* Course Rating */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Rating *
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="courseRating"
                  value={formData.courseRating}
                  onChange={handleChange}
                  placeholder="e.g., 4.5"
                  min="0"
                  max="5"
                  step="0.1"
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.courseRating ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                />
                <StarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
              {errors.courseRating && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.courseRating}</span>
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Description *
            </label>
            <div className="relative">
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Enter course description"
                className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 resize-none ${
                  errors.description ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              />
              <DocumentTextIcon className="absolute left-3 top-4 w-5 h-5 text-slate-400" />
            </div>
            {errors.description && (
              <p className="text-sm text-red-600 flex items-center space-x-1">
                <XCircleIcon className="w-4 h-4" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          {/* Learnings */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Learnings
            </label>
            <textarea
              name="learnings"
              value={formData.learnings}
              onChange={handleChange}
              rows={6}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 resize-none"
            />
          </div>

          {/* Requirements */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Requirements
            </label>
            <textarea
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows={6}
              className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-8 border-t border-slate-200">
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center space-x-2 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-2xl hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 font-semibold"
            >
              <XCircleIcon className="w-5 h-5" />
              <span>Clear</span>
            </button>
            <button
              type="submit"
              className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-lg shadow-blue-200/50 hover:shadow-xl hover:scale-105"
            >
              <CheckCircleIcon className="w-5 h-5" />
              <span>{isEditing ? 'Update Course' : 'Add Course'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCourse;