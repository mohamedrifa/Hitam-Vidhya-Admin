import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'

export default function ProtectedRoute({ children }) {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      toast.error('Please login first')
      navigate('/login')
    }
  }, [token, navigate])

  return token ? children : null
}