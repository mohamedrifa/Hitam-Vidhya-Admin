import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { verifyOTP, resendOTP } from '../../services/auth'
import Input from '../../components/auth/Input'
import Button from '../../components/auth/Button'

export default function VerifyOTP() {
  const location = useLocation()
  const navigate = useNavigate()
  const [otp, setOtp] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [countdown, setCountdown] = useState(30)

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email)
    } else {
      navigate('/register')
    }
  }, [location, navigate])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await verifyOTP({ email, otp })
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setResendLoading(true)
    try {
      await resendOTP(email)
      setCountdown(30)
    } finally {
      setResendLoading(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="text-center">
        <p className="text-sm text-gray-600">
          We've sent a verification code to {email}
        </p>
      </div>

      <Input
        label="Verification Code"
        name="otp"
        type="text"
        required
        maxLength="6"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />

      <Button type="submit" loading={loading}>
        Verify Account
      </Button>

      <div className="text-sm text-center">
        {countdown > 0 ? (
          <p className="text-gray-500">
            Resend OTP in {countdown} seconds
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={resendLoading}
            className="font-medium text-green-600 hover:text-green-500"
          >
            {resendLoading ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
      </div>
    </form>
  )
}