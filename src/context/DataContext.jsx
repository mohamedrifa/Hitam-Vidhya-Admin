import React, { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [enquiries, setEnquiries] = useState([
    {
      id: 1,
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '+91 9876543210',
      courseCategory: 'IT',
      courseName: 'Web Development',
      contactDate: '2024-12-15',
      status: 'Not Enquiry'
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane.smith@email.com',
      phone: '+91 9876543211',
      courseCategory: 'IT',
      courseName: 'Data Science',
      contactDate: '2024-12-14',
      status: 'Interested'
    },
    {
      id: 3,
      name: 'Mike Johnson',
      email: 'mike.johnson@email.com',
      phone: '+91 9876543212',
      courseCategory: 'Non-IT',
      courseName: 'Digital Marketing',
      contactDate: '2024-12-13',
      status: 'Not Interested'
    },
    {
      id: 4,
      name: 'Sarah Wilson',
      email: 'sarah.wilson@email.com',
      phone: '+91 9876543213',
      courseCategory: 'IT',
      courseName: 'Mobile App Development',
      contactDate: '2024-12-12',
      status: 'Interested'
    },
    {
      id: 5,
      name: 'David Brown',
      email: 'david.brown@email.com',
      phone: '+91 9876543214',
      courseCategory: 'Non-IT',
      courseName: 'Graphic Design',
      contactDate: '2024-12-11',
      status: 'Not Enquiry'
    },
    {
      id: 6,
      name: 'Alice Cooper',
      email: 'alice.cooper@email.com',
      phone: '+91 9876543215',
      courseCategory: 'IT',
      courseName: 'Web Development',
      contactDate: '2024-11-28',
      status: 'Interested'
    },
    {
      id: 7,
      name: 'Bob Wilson',
      email: 'bob.wilson@email.com',
      phone: '+91 9876543216',
      courseCategory: 'IT',
      courseName: 'Data Science',
      contactDate: '2024-11-25',
      status: 'Interested'
    },
    {
      id: 8,
      name: 'Carol Davis',
      email: 'carol.davis@email.com',
      phone: '+91 9876543217',
      courseCategory: 'Non-IT',
      courseName: 'Digital Marketing',
      contactDate: '2024-11-20',
      status: 'Not Interested'
    }
  ]);

 const [courses, setCourses] = useState([
    {
      id: 1,
      category: 'IT',
      name: 'Full Stack Web Development',
      type: 'Certification',
      course_level: 'Intermediate',
      duration: '6 months',
      fees: '45000',
      days_left: '15',
      ratings: '4.5',
      description: 'Comprehensive full-stack web development course covering modern technologies and frameworks.',
      template_image: '',
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      category: 'IT',
      name: 'Data Science & Analytics',
      type: 'Diploma',
      course_level: 'Advanced',
      duration: '12 months',
      fees: '75000',
      days_left: '20',
      ratings: '4.7',
      description: 'Advanced data science course with hands-on experience in machine learning and analytics.',
      template_image: '',
      createdAt: '2024-01-14'
    },
    {
      id: 3,
      category: 'Non-IT',
      name: 'Digital Marketing',
      type: 'Certification',
      course_level: 'Beginner',
      duration: '4 months',
      fees: '25000',
      days_left: '10',
      ratings: '4.3',
      description: 'Complete digital marketing course covering all aspects of online marketing.',
      template_image: '',
      createdAt: '2024-01-13'
    },
    {
      id: 4,
      category: 'IT',
      name: 'Mobile App Development',
      type: 'Certification',
      course_level: 'Intermediate',
      duration: '8 months',
      fees: '55000',
      days_left: '25',
      ratings: '4.6',
      description: 'Learn to build mobile applications for iOS and Android platforms.',
      template_image: '',
      createdAt: '2024-01-12'
    },
    {
      id: 5,
      category: 'Non-IT',
      name: 'Graphic Design',
      type: 'Diploma',
      course_level: 'Beginner',
      duration: '10 months',
      fees: '35000',
      days_left: '30',
      ratings: '4.4',
      description: 'Creative graphic design course with industry-standard tools and techniques.',
      template_image: '',
      createdAt: '2024-01-11'
    }
  ]);


  // Dashboard Statistics
  const getDashboardStats = () => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    // Current month enquiries
    const currentMonthEnquiries = enquiries.filter(enquiry => {
      const enquiryDate = new Date(enquiry.contactDate);
      return enquiryDate.getMonth() === currentMonth && enquiryDate.getFullYear() === currentYear;
    });

    // Last month enquiries
    const lastMonthEnquiries = enquiries.filter(enquiry => {
      const enquiryDate = new Date(enquiry.contactDate);
      return enquiryDate.getMonth() === lastMonth && enquiryDate.getFullYear() === lastMonthYear;
    });

    // Current week enquiries (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const currentWeekEnquiries = enquiries.filter(enquiry => {
      const enquiryDate = new Date(enquiry.contactDate);
      return enquiryDate >= weekAgo;
    });

    // Status counts
    const interestedStudents = enquiries.filter(e => e.status === 'Interested').length;
    const pendingEnquiries = enquiries.filter(e => e.status === 'Not Enquiry').length;
    const notInterestedStudents = enquiries.filter(e => e.status === 'Not Interested').length;

    // Course category counts
    const itCourses = courses.filter(c => c.category === 'IT').length;
    const nonItCourses = courses.filter(c => c.category === 'Non-IT').length;

    // Last month interested vs this month interested
    const lastMonthInterested = lastMonthEnquiries.filter(e => e.status === 'Interested').length;
    const currentMonthInterested = currentMonthEnquiries.filter(e => e.status === 'Interested').length;

    return {
      totalEnquiriesThisMonth: currentMonthEnquiries.length,
      totalEnquiriesLastMonth: lastMonthEnquiries.length,
      weeklyEnquiries: currentWeekEnquiries.length,
      interestedStudents,
      pendingEnquiries,
      notInterestedStudents,
      itCourses,
      nonItCourses,
      lastMonthInterested,
      currentMonthInterested,
      currentMonthEnquiries,
      lastMonthEnquiries
    };
  };

  // Functions to manage enquiries
  const addEnquiry = (enquiry) => {
    const newEnquiry = {
      ...enquiry,
      id: Date.now(),
      contactDate: new Date().toISOString().split('T')[0]
    };
    setEnquiries(prev => [newEnquiry, ...prev]);
  };

  const updateEnquiryStatus = (id, status) => {
    setEnquiries(prev => prev.map(enquiry => 
      enquiry.id === id ? { ...enquiry, status } : enquiry
    ));
  };

  const deleteEnquiry = (id) => {
    setEnquiries(prev => prev.filter(enquiry => enquiry.id !== id));
  };

  // Functions to manage courses
  const addCourse = (course) => {
    const newCourse = {
      ...course,
      id: Date.now(),
      createdAt: new Date().toISOString().split('T')[0]
    };
    setCourses(prev => [newCourse, ...prev]);
  };

  const updateCourse = (id, updatedCourse) => {
    setCourses(prev => prev.map(course => 
      course.id === parseInt(id) ? { ...updatedCourse, id: parseInt(id) } : course
    ));
  };

  const deleteCourse = (id) => {
    setCourses(prev => prev.filter(course => course.id !== id));
  };

  const getCourseById = (id) => {
    return courses.find(course => course.id === parseInt(id));
  };

  const value = {
    // Data
    enquiries,
    courses,
    
    // Dashboard stats
    getDashboardStats,
    
    // Enquiry functions
    addEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    
    // Course functions
    addCourse,
    updateCourse,
    deleteCourse,
    getCourseById
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};