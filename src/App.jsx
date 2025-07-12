import { Routes, Route } from 'react-router-dom'
import Layout from './Layout/Layout'
import Dashboard from './pages/dashboard/Dashboard'
// import AuthLayout from './components/AuthLayout'
// import Dashboard from './pages/Dashboard'
// import Login from './pages/Login'
// import Register from './pages/Register'
// import VerifyOTP from './pages/VerifyOTP'
// import ForgotPassword from './pages/ForgotPassword'
// import ResetPassword from './pages/ResetPassword'
// import ProtectedRoute from './utils/ProtectedRoute'



function App() {
  return (
    <>
    <Layout>
      <Dashboard/>
    </Layout>
    </>
    // <Routes>
    //   <Route element={<AuthLayout />}>
    //     <Route path="/login" element={<Login />} />
    //     <Route path="/register" element={<Register />} />
    //     <Route path="/verify-otp" element={<VerifyOTP />} />
    //     <Route path="/forgot-password" element={<ForgotPassword />} />
    //     <Route path="/reset-password" element={<ResetPassword />} />
    //   </Route>

    //   <Route
    //     path="/"
    //     element={
    //       <ProtectedRoute>
    //         <Dashboard />
    //       </ProtectedRoute>
    //     }
    //   />
    // </Routes>
  )
}

export default App