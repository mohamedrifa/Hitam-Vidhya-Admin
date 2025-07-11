import api from './api'
import { toast } from 'react-hot-toast'

export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData)
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Registration failed')
    throw error
  }
}

export const verifyOTP = async (otpData) => {
  try {
    const response = await api.post('/auth/verify-otp', otpData)
    toast.success(response.data.message)
    localStorage.setItem('token', response.data.data.token)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'OTP verification failed')
    throw error
  }
}

export const login = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials)
    toast.success(response.data.message)
    localStorage.setItem('token', response.data.data.token)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Login failed')
    throw error
  }
}

export const resendOTP = async (email) => {
  try {
    const response = await api.post('/auth/resend-otp',  email )
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed to resend OTP')
    throw error
  }
}

export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/auth/forgot-password', email )
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Password reset failed')
    throw error
  }
}

export const resetPassword = async (resetData) => {
  try {
    const response = await api.post('/auth/reset-password', resetData)
    toast.success(response.data.message)
    return response.data
  } catch (error) {
    toast.error(error.response?.data?.message || 'Password reset failed')
    throw error
  }
}

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/user')
    return response.data
  } catch (error) {
    localStorage.removeItem('token')
    throw error
  }
}

export const logout = () => {
  localStorage.removeItem('token')
  window.location.href = '/login'
}