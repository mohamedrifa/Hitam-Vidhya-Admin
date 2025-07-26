import api from './api'
import { toast } from 'react-hot-toast'
import Cookies from "js-cookie"

export const register = async (userData) => {
  try {
    const response = await api.post('/admin/register', userData)
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Registration failed')
    throw error
  }
}

export const verifyOTP = async (otpData) => {
  try {
    const response = await api.post('/admin/verify-otp', otpData)
    toast.success(response.data.message)
   
     Cookies.set('token', response.data.data.token, { path: '/', secure: true, sameSite: 'Strict' ,expires: 1});
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'OTP verification failed')
    throw error
  }
}

export const login = async (credentials, navigate) => {
  try {
    const response = await api.post('/admin/login', credentials);

    // Store token in cookie (1 day)
   Cookies.set('token', response.data.data.token, { path: '/', secure: true, sameSite: 'Strict' ,expires: 1});

    toast.success(response.data.message);
    return response.data;
  } catch (error) {
    const status = error?.response?.status;

    if (status === 403) {
      toast.error("Please verify your email before logging in");

      // Redirect with email passed in state
      navigate('/verify-otp', {
        state: { email: credentials.email }
      });
    } else {
      toast.error(error.response?.data?.message || 'Login failed');
    }

    throw error;
  }
};


export const resendOTP = async (email) => {
  try {
    const response = await api.post('/admin/resend-otp',  {email} )
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to resend OTP')
    throw error
  }
}

export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/admin/forgot-password', email )
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Password reset failed')
    throw error
  }
}

export const resetPassword = async (resetData) => {
  try {
    const response = await api.post('/admin/reset-password', resetData)
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Password reset failed')
    throw error
  }
}

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/admin')
    return response.data.data
  } catch (error) {
      Cookies.remove('token')
    throw error
  }
}

export const logout = () => {
  
  Cookies.remove('token', { path: '/'});
  window.location.href = '/login'
}


export const changePassword = async (passwordData) => {
  try {
    const response = await api.post('/admin/change-password', passwordData);
    toast.success(response.data.message);
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to change password');
    throw error;
  }
};