import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../../services/auth'
import Input from '../../components/auth/Input'
import Button from '../../components/auth/Button'

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(formData)
      navigate('/verify-otp', { state: { email: formData.email } })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <Input
        label="Full Name"
        name="name"
        type="text"
        required
        value={formData.name}
        onChange={handleChange}
      />

      <Input
        label="Email address"
        name="email"
        type="email"
        required
        value={formData.email}
        onChange={handleChange}
      />

      <Input
        label="Password"
        name="password"
        type="password"
        required
        minLength="6"
        value={formData.password}
        onChange={handleChange}
      />

      <Button type="submit" loading={loading}>
        Register
      </Button>

      <div className="text-sm text-center">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-green-600 hover:text-green-500"
        >
          Login
        </Link>
      </div>
    </form>
  )
}