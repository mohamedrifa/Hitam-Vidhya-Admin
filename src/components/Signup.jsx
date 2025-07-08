import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    const formattedValue = name === 'fullName'
      ? value.replace(/\b\w/g, char => char.toUpperCase())
      : value;

    setForm({ ...form, [name]: formattedValue });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    const userData = {
      name: form.fullName,
      email: form.email,
      password: form.password
    };

    const api_url = import.meta.env.VITE_API_URL

    try {
      setLoading(true);
      setError('');
      const response = await axios.post(`${api_url}/auth/register`, userData);
      const data = response.data;
      localStorage.setItem("userId", data.user_id);
      navigate('/app');
    } catch (err) {
      console.error(err);
      setError("Signup failed. Please check your information and try again.");
    } finally {
      setLoading(false);
    }
  };

  const { fullName, email, password, confirmPassword } = form;

  return (
    <>
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Signup</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={fullName}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#018002]"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#018002]"
        />
        <div className='relative'>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Create password"
            value={password}
            onChange={handleChange}
            required
            minLength={8}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#018002] pr-12 transition appearance-none [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
          />
          <div
            className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-gray-500"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </div>
        </div>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={handleChange}
            required
            minLength={6}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#018002] pr-12 transition appearance-none [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#f5c600] text-black font-semibold py-3 rounded-md hover:bg-[#018002] hover:text-white transition disabled:opacity-50"
        >
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
      </form>
    </>
  );
};

export default Signup;
