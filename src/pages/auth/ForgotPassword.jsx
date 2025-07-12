import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { forgotPassword } from '../../services/auth'
import Input from '../../components/auth/Input'
import Button from '../../components/auth/Button'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await forgotPassword({ email })
      navigate('/reset-password', { state: { email } })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="text-center">
        <p className="text-sm text-gray-600">
          Enter your email to receive a password reset OTP
        </p>
      </div>

      <Input
        label="Email address"
        name="email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Button type="submit" loading={loading}>
        Send OTP
      </Button>

      <div className="text-sm text-center">
        <Link
          to="/login"
          className="font-medium text-green-600 hover:text-green-500"
        >
          Back to login
        </Link>
      </div>
    </form>
  )
}