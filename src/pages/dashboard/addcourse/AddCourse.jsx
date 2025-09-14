import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  XCircleIcon,
  CurrencyRupeeIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api';
import { ClockIcon, StarIcon } from 'lucide-react';
import CourseEditSkeleton from '../../../components/Loader/CourseEditSkeleton';
import toast from 'react-hot-toast';

function AddCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    category: '',
    name: '',
    type: '',
    course_level: '',
    duration: '',
    fees: '',
    discount: '',
    days_left: '',
    ratings: '',
    description: '',
    template_image: '',
    emi_option: 'none', // ✅ NEW
  });

  const [loading, setLoading] = useState(isEditing); // only load when editing
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const descriptionRef = useRef(null);

  // Fetch existing course data for edit mode
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const res = await api.get(`/courses/${id}`);
        const course = res.data;
        setFormData({
          category: course.category || '',
          name: course.name || '',
          type: course.type || '',
          course_level: course.course_level || '',
          duration: course.duration || '',
          fees: course.fees || '',
          discount: course.discount || '',
          days_left: course.days_left || '',
          ratings: course.ratings || '',
          description: course.description || '',
          template_image: course.template_image || '',
          emi_option: course.emi_option || 'none', // ✅ NEW
        });
      } catch (err) {
        console.error('Fetch error:', err);
        alert('❌ Failed to load course data.');
      } finally {
        setLoading(false);
      }
    };

    if (isEditing) fetchInitialData();
  }, [id, isEditing]);

  useEffect(() => {
    if (descriptionRef.current) {
      descriptionRef.current.style.height = 'auto';
      descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
    }
  }, [formData.description]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'description') {
      const textarea = descriptionRef.current;
      if (textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);

    try {
      const res = await api.get("/imagekit/signature");
      const auth = await res.data;

      const form = new FormData();
      form.append('file', file);
      form.append('fileName', file.name);
      form.append('signature', auth.signature);
      form.append('expire', auth.expire);
      form.append('token', auth.token);
      form.append('publicKey', import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY);

      const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        body: form,
      });

      const result = await uploadRes.json();
      if (uploadRes.ok) {
        setFormData(prev => ({
          ...prev,
          template_image: result.url,
        }));
      } else {
        console.log('❌ Upload failed: ' + result.message);
      }
    } catch (err) {
      console.error('Image upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.category) newErrors.category = 'Category required';
    if (!formData.name) newErrors.name = 'Name required';
    if (!formData.type) newErrors.type = 'Type required';
    if (!formData.course_level) newErrors.course_level = 'Level required';
    if (!formData.duration) newErrors.duration = 'Duration required';
    if (!formData.fees) newErrors.fees = 'Fees required';
    if (formData.days_left <= 0) newErrors.days_left = 'Must be > 0';
    if (formData.discount < 0 || formData.discount > 100) newErrors.discount = '0-100% only';
    if (formData.ratings < 0 || formData.ratings > 5) newErrors.ratings = '0-5 only';
    if (!formData.description) newErrors.description = 'Description required';
    if (!formData.template_image) newErrors.template_image = 'Image required';
    if (!formData.days_left) newErrors.days_left = 'days_left required';
    if (!formData.discount) newErrors.discount = 'discout required';
    if (!formData.ratings) newErrors.ratings = 'rating required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (isEditing) {
        await api.put(`/courses/${id}`, formData);
        toast.success('Course updated successfully!');
      } else {
        await api.post('/courses', formData);
        toast.success('Course successfully added!');
      }
      navigate('/');
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Failed to save course.');
    }
  };

  const handleClear = () => {
    setFormData({
      category: '',
      name: '',
      type: '',
      course_level: '',
      duration: '',
      fees: '',
      discount: '',
      days_left: '',
      ratings: '',
      description: '',
      template_image: '',
      emi_option: 'none', // ✅ NEW
    });
    setErrors({});
  };

  if (loading) return <CourseEditSkeleton />;

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/course')}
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
        <div className="bg-gradient-to-r from-slate-100 to-slate-200 px-8 py-6 border-b border-slate-200/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-green-500 to-green-500 rounded-xl">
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
                  className={`w-full pl-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium  ${
                    errors.category ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Select Category</option>
                  <option value="IT">IT</option>
                  <option value="NON IT">Non-IT</option>
                </select>
                <AcademicCapIcon className="absolute right-7 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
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
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter course name"
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              />
              {errors.name && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            {/* Course Type */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.type ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Type</option>
                <option value="Fulltime">Full Time</option>
                <option value="Internship">Internship</option>
              </select>
              {errors.type && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.type}</span>
                </p>
              )}
            </div>

            {/* Course Level */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Course Level *
              </label>
              <select
                name="course_level"
                value={formData.course_level}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.course_level ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              >
                <option value="">Select Level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              {errors.course_level && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.course_level}</span>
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
                  placeholder="e.g., 6 weeks"
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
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
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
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

            {/* Discount */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Discount (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  placeholder="Enter discount percentage"
                  min="0"
                  max="100"
                  className="w-full px-4 py-3 pl-4 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 border-slate-200"
                />
              </div>
              {errors.discount && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.discount}</span>
                </p>
              )}
            </div>

            {/* ✅ EMI Option */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                EMI Option
              </label>
              <select
                name="emi_option"
                value={formData.emi_option}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 border-slate-200"
              >
                <option value="none">None</option>
                <option value="3 months">3 months</option>
                <option value="6 months">6 months</option>
              </select>
            </div>

            {/* Offer Days Left */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">
                Offer Days Left *
              </label>
              <input
                type="number"
                name="days_left"
                value={formData.days_left}
                onChange={handleChange}
                placeholder="Enter number of days"
                className={`w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                  errors.days_left ? 'border-red-300 bg-red-50' : 'border-slate-200'
                }`}
              />
              {errors.days_left && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.days_left}</span>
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
                  name="ratings"
                  value={formData.ratings}
                  onChange={handleChange}
                  placeholder="e.g., 4.5"
                  min="0"
                  max="5"
                  step="0.1"
                  className={`w-full px-4 py-3 pl-12 border rounded-2xl focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200 ${
                    errors.ratings ? 'border-red-300 bg-red-50' : 'border-slate-200'
                  }`}
                />
                <StarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
              {errors.ratings && (
                <p className="text-sm text-red-600 flex items-center space-x-1">
                  <XCircleIcon className="w-4 h-4" />
                  <span>{errors.ratings}</span>
                </p>
              )}
            </div>
          </div>

          {/* Cover Image Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Cover Image *</label>

            <div>
              <label
                htmlFor="coverImageInput"
                className="inline-block cursor-pointer px-6 py-3 bg-gradient-to-r from-green-600 to-green-600 text-white rounded-2xl hover:from-green-700 hover:to-green-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
              >
                Upload Cover Image
              </label>
              <input
                id="coverImageInput"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {uploading ? (
              <p className="text-sm text-green-600 mt-2">Uploading image...</p>
            ) : formData.template_image && (
              <div className="space-y-2">
                <img
                  src={formData.template_image}
                  alt="Cover Preview"
                  className="w-48 mt-2 rounded-xl border"
                />
                <p className="text-sm text-blue-600 break-all">
                  {formData.template_image}
                </p>
              </div>
            )}
            {errors.template_image && (
              <p className="text-sm text-red-600 flex items-center space-x-1">
                <XCircleIcon className="w-4 h-4" />
                <span>{errors.template_image}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Description *
            </label>
            <div className="relative">
              <textarea
                ref={descriptionRef}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter course description"
                className={`resize-none w-full overflow-hidden px-6 py-3 pl-12 border rounded-2xl text-justify focus:ring-2 focus:ring-green-500 focus:outline-none focus:border-transparent bg-white/80 backdrop-blur-sm font-medium transition-all duration-200${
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
              disabled={uploading}
              className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-600 to-green-600 text-white rounded-2xl hover:from-green-700 hover:to-green-700 transition-all duration-200 font-semibold shadow-lg shadow-green-200/50 hover:shadow-xl hover:scale-105"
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
