import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';

import Dashboard from './pages/dashboard/Dashboard';
import ManageCourses from './pages/dashboard/managecourse/ManageCourse';
import Enquiry from './pages/dashboard/enquiry/Enquiry';
import AddCourse from './pages/dashboard/addcourse/AddCourse';
import Layout from './Layout/Layout';
import ProfilePage from './pages/dashboard/profilepage/ProfilePage';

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
    <DataProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/new-post" element={<Dashboard />} />
          <Route path="/app/dashboard" element={<ManageCourses />} />
          <Route path="/app/drafts" element={<Enquiry />} />
          <Route path="/app/add-course" element={<AddCourse />} />
          <Route path="/app/edit-course/:id" element={<AddCourse />} />
          <Route path='/app/profile' element={<ProfilePage/>}/>
        </Routes>
      </Layout>
    </DataProvider>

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

export default App;
