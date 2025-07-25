import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../../services/auth'
import Input from '../../components/auth/Input'
import Button from '../../components/auth/Button'

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    await login(formData, navigate);
    navigate('/');
  } catch (error) {
    // ❗️Don't let it crash silently
    console.error("Login error:", error);
  } finally {
    setLoading(false);
  }
};
  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
       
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
        value={formData.password}
        onChange={handleChange}
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
          />
          <label
            htmlFor="remember-me"
            className="ml-2 block text-sm text-gray-900"
          >
            Remember me
          </label>
        </div>

        <div className="text-sm">
          <Link
            to="/forgot-password"
            className="font-medium text-green-600 hover:text-green-500"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <Button type="submit" loading={loading}>
        Sign in
      </Button>

      <div className="text-sm text-center">
        Don't have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-green-600 hover:text-green-500"
        >
          Register
        </Link>
      </div>
    </form>
  )
}