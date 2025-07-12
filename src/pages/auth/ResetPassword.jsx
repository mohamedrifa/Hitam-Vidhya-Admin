import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { resetPassword } from '../../services/auth'
import Input from '../../components/auth/Input'
import Button from "../../components/auth/Button"

export default function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (location.state?.email) {
      setFormData({ ...formData, email: location.state.email })
    } else {
      navigate('/forgot-password')
    }
  }, [location, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await resetPassword(formData)
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="text-center">
        <p className="text-sm text-gray-600">
          Enter the OTP sent to {formData.email} and your new password
        </p>
      </div>

      <Input
        label="OTP Code"
        name="otp"
        type="text"
        required
        maxLength="6"
        value={formData.otp}
        onChange={handleChange}
      />

      <Input
        label="New Password"
        name="newPassword"
        type="password"
        required
        minLength="6"
        value={formData.newPassword}
        onChange={handleChange}
      />

      <Button type="submit" loading={loading}>
        Reset Password
      </Button>
    </form>
  )
}