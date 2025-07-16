import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import loadRazorpay from '../utils/loadRazorpay';

function EnrolForm() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const courseName = searchParams.get('courseName');
  const fees = searchParams.get('fees');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    mobile: '',
    dob: '',
    address: '',
    education: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name) newErrors.name = 'Full name is required';
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Invalid email format';

    if (!form.password) newErrors.password = 'Password is required';
    if (!form.mobile) newErrors.mobile = 'Mobile number is required';
    else if (!/^\d{10}$/.test(form.mobile)) newErrors.mobile = 'Enter a valid 10-digit mobile';

    if (!form.dob) newErrors.dob = 'Date of Birth is required';
    if (!form.address) newErrors.address = 'Address is required';
    if (!form.education) newErrors.education = 'Education is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' }); // Clear error on change
  };

  const handlePayment = async () => {
    if (!validate()) return;

    const isLoaded = await loadRazorpay();
    if (!isLoaded) {
      alert('❌ Razorpay failed to load.');
      return;
    }

    setLoading(true);
    try {
      const order = await api.post('/create-order', { amount: fees });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.data.amount,
        currency: 'INR',
        name: 'Hitam EdTech',
        description: `Enrolment for ${courseName}`,
        order_id: order.data.id,
        handler: async (response) => {
          await api.post('/enrol', {
            enquiryId: id,
            ...form,
            paymentId: response.razorpay_payment_id
          });
          alert('✅ Enrolled successfully!');
          window.location.href = '/thank-you';
        },
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.mobile
        },
        theme: {
          color: '#2563eb'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert('❌ Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto bg-white shadow-md rounded-2xl mt-10">
      <h1 className="text-3xl font-bold text-center text-slate-800 mb-6">
        Enroll in <span className="text-blue-600">{courseName}</span>
      </h1>

      <div className="space-y-4">
        <div>
          <label className="block font-semibold">Full Name</label>
          <input
            name="name"
            onChange={handleChange}
            className="input-field"
            value={form.name}
          />
          {errors.name && <p className="error-text">{errors.name}</p>}
        </div>

        <div>
          <label className="block font-semibold">Email</label>
          <input
            name="email"
            type="email"
            onChange={handleChange}
            className="input-field"
            value={form.email}
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>

        <div>
          <label className="block font-semibold">Password</label>
          <input
            type="password"
            name="password"
            onChange={handleChange}
            className="input-field"
            value={form.password}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}
        </div>

        <div>
          <label className="block font-semibold">Mobile Number</label>
          <input
            name="mobile"
            onChange={handleChange}
            className="input-field"
            value={form.mobile}
          />
          {errors.mobile && <p className="error-text">{errors.mobile}</p>}
        </div>

        <div>
          <label className="block font-semibold">Date of Birth</label>
          <input
            type="date"
            name="dob"
            onChange={handleChange}
            className="input-field"
            value={form.dob}
          />
          {errors.dob && <p className="error-text">{errors.dob}</p>}
        </div>

        <div>
          <label className="block font-semibold">Address</label>
          <textarea
            name="address"
            onChange={handleChange}
            className="input-field"
            value={form.address}
          ></textarea>
          {errors.address && <p className="error-text">{errors.address}</p>}
        </div>

        <div>
          <label className="block font-semibold">Education</label>
          <input
            name="education"
            onChange={handleChange}
            className="input-field"
            value={form.education}
          />
          {errors.education && <p className="error-text">{errors.education}</p>}
        </div>

        <div className="text-center mt-6">
          <button
            onClick={handlePayment}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-xl shadow disabled:opacity-60"
          >
            {loading ? 'Processing...' : `Pay ₹${fees} & Enroll`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EnrolForm;
