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
import { useData } from '../../../context/DataContext';

function AddCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addCourse, updateCourse, getCourseById } = useData();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    category: '',
    courseName: '',
    courseType: '',
    courseLevel: '',
    duration: '',
    fees: '',
    offerDaysLeft: '',
    courseRating: '',
    coverimage: '',
    description: '',
    learnings: '',
    requirements: '• A laptop or desktop computer (Windows or Mac) with a Stable internet connection\n• Ability to use a browser, navigate folders, and install software\n• Motivation to build real-world projects through hands-on learning\n• Creativity and a willingness to explore new skills in tech, design, business, or content creation\n •No prior experience required (unless specified for advanced modules)'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && id) {
      const course = getCourseById(id);
      if (course) {
        setFormData({
          category: course.category,
          courseName: course.courseName,
          courseType: course.courseType,
          courseLevel: course.courseLevel,
          duration: course.duration,
          fees: course.fees,
          offerDaysLeft: course.offerDaysLeft,
          courseRating: course.courseRating,
          coverimage: course.coverImage,
          description: course.description,
          learnings: course.learnings,
          requirements: course.requirements
        });
      }
    }
  }, [isEditing, id, getCourseById]);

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
  const handleImageChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        coverImage: reader.result
      }));
    };
    reader.readAsDataURL(file);
  }
};


  const validateForm = () => {
    const newErrors = {};

    if (!formData.category) newErrors.category = 'Course category is required';
    if (!formData.courseName) newErrors.courseName = 'Course name is required';
    if (!formData.courseType) newErrors.courseType = 'Course type is required';
    if (!formData.courseLevel) newErrors.courseLevel = 'Course level is required';
    if (!formData.duration) newErrors.duration = 'Duration is required';
    if (!formData.fees) newErrors.fees = 'Fees is required';
    if (!formData.offerDaysLeft) newErrors.offerDaysLeft = 'Offer days left is required';
    if (!formData.courseRating) newErrors.courseRating = 'Course rating is required';
    if (!formData.coverimage) newErrors.coverImage = 'cover image is required'
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.learnings) newErrors.learnings = 'learnings is required'

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      if (isEditing) {
        updateCourse(id, formData);
        alert('Course updated successfully!');
      } else {
        addCourse(formData);
        alert('Course added successfully!');
      }
      navigate('/app/dashboard');
    }
  };

  const handleClear = () => {
    setFormData({
      category: '',
      courseName: '',
      courseType: '',
      courseLevel: '',
      duration: '',
      fees: '',
      offerDaysLeft: '',
      courseRating: '',
      description: '',
      learnings: '',
      requirements: '• A laptop or desktop computer (Windows or Mac) with a Stable internet connection\n• Ability to use a browser, navigate folders, and install software\n• Motivation to build real-world projects through hands-on learning\n• Creativity and a willingness to explore new skills in tech, design, business, or content creation\n •No prior experience required (unless specified for advanced modules)'
    });
    setErrors({});
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/app/dashboard')}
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
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.category ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Select Category</option>
                  <option value="IT">IT</option>
                  <option value="Non-IT">Non-IT</option>
                </select>
                <AcademicCapIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              </div>
              {errors.category && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.category}</span>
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
                min='0'
                max='25'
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

          {/* Cover Image Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Cover Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4
                file:rounded-2xl file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100 transition-all duration-200"
            />
            {formData.coverImage && (
              <div className="mt-3">
                <img
                  src={formData.coverImage}
                  alt="Cover Preview"
                  className="rounded-xl shadow-md max-h-64 object-contain border border-slate-200"
                />
              </div>
            )}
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