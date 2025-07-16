import React, { useState, useEffect } from 'react';
import { UserCircle } from 'lucide-react';
import api from '../../../services/api';

const ProfilePage = () => {
  const [user, setUser] = useState({ name: '', email: '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(true);
  const [msg, setMsg] = useState({ error: '', success: '' });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/auth/user');
        setUser(res.data.data);
      } catch (err) {
        setMsg({ error: 'Failed to load user info.', success: '' });
      } finally {
        setUserLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleChange = (e) => {
    setPassword({ ...password, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ error: '', success: '' });

    const { currentPassword, newPassword } = password;

    if (!currentPassword || !newPassword) {
      return setMsg({ error: 'Please fill in all fields.', success: '' });
    }

    if (newPassword.length < 6) {
      return setMsg({ error: 'New password must be at least 6 characters.', success: '' });
    }

    try {
      setLoading(true);
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setMsg({ success: 'Password updated successfully!', error: '' });
      setPassword({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setMsg({
        error: err.response?.data?.message || 'Failed to update password.',
        success: '',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans bg-gray-100 min-h-screen p-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-center bg-[#018002] text-white p-6 rounded-xl shadow-md gap-4">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-[#018002]">
          <UserCircle size={64} />
        </div>
        <div className="text-center sm:text-left w-full">
          {userLoading ? (
            <>
              <Skeleton className="h-6 w-40 mb-2 mx-auto sm:mx-0" />
              <Skeleton className="h-4 w-64 mx-auto sm:mx-0" />
            </>
          ) : (
            <>
              <div className="text-2xl font-bold">{user.name}</div>
              <div className="text-sm opacity-90">{user.email}</div>
            </>
          )}
        </div>
      </div>

      {/* Form Section */}
      <div className="flex flex-col lg:flex-row gap-6 mt-10">
        <Card title="Account Settings">
          <form onSubmit={handleSubmit} className="space-y-4">
            {msg.error && <p className="text-red-600">{msg.error}</p>}
            {msg.success && <p className="text-[#018002]">{msg.success}</p>}

            {/* Current Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                name="currentPassword"
                value={password.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f5c600] transition"
              />
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={password.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f5c600] transition"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#f5c600] hover:bg-[#018002]'
              } text-black hover:text-white font-semibold py-3 rounded-lg transition duration-300`}
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};

// Card Wrapper
const Card = ({ title, children }) => (
  <div className="flex-1 bg-white p-6 rounded-xl shadow-md">
    <div className="border-b pb-3 mb-4 font-semibold text-[#018002] text-lg">{title}</div>
    {children}
  </div>
);

// Inline Skeleton Component
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-gray-300 rounded ${className}`} />
);

export default ProfilePage;
