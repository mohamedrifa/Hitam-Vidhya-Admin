import { Routes, Route } from 'react-router-dom'
import AuthLayout from './components/auth/AuthLayout'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import VerifyOTP from './pages/auth/VerifyOTP'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import ProtectedRoute from './utils/ProtectedRoute'

import ManageCourses from './pages/dashboard/managecourse/ManageCourse';
import Enquiry from './pages/dashboard/enquiry/Enquiry';
import AddCourse from './pages/dashboard/addcourse/AddCourse';
import Layout from './layout/Layout';
import ProfilePage from './pages/dashboard/profilepage/ProfilePage';
import Dashboard from './pages/dashboard/Dashboard'
import EnrolForm from './components/EnrolForm'
import InstructorsPage from './pages/dashboard/instructors/InstructorsPage'
import ThankYou from './pages/dashboard/thankyou/ThankYou'
import AdminStudentsPage from './pages/dashboard/adminstudentpage/AdminStudentsPage'

function App() {
  return (
    <Routes>
      {/* Auth routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
      </Route>
      <Route path="/enrol/:id" element={<EnrolForm />} />
      <Route path="/thank-you" element={<ThankYou/>}/>

      {/* Protected routes with Layout */}
      <Route element={<Layout />}>
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      
        <Route path="/course" element={
          <ProtectedRoute>
            <ManageCourses />
          </ProtectedRoute>
        } />
        <Route path="/students" element={
          <ProtectedRoute>
            <AdminStudentsPage />
          </ProtectedRoute>
        } />
        <Route path="/instructors" element={
          <ProtectedRoute>
            <InstructorsPage />
          </ProtectedRoute>
        } />
        <Route path="/drafts" element={
          <ProtectedRoute>
            <Enquiry />
          </ProtectedRoute>
        } />
        <Route path="/add-course" element={
          <ProtectedRoute>
            <AddCourse />
          </ProtectedRoute>
        } />
        <Route path="/edit-course/:id" element={
          <ProtectedRoute>
            <AddCourse />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        
        
      </Route>
    </Routes>
  )
}

export default App