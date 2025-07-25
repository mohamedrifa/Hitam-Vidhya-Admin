import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Cookies from "js-cookie"

export default function ProtectedRoute({ children }) {
  const navigate = useNavigate()
  const token = Cookies.get('token')

  useEffect(() => {
    if (!token) {
      toast.error('Please login first')
      navigate('/login')
    }
  }, [])

  return token ? children : null
}