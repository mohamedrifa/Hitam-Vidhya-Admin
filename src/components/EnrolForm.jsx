import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from 'react-markdown';
import CourseOverviewSkeleton from "../layout/CourseOverviewSkeleton";
import CourseOfferCard from "./CourseOfferCard";
import BasicModal from "./BasicModal";

function EnrolForm() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const fetchData = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${API_URL}/courses/${id}`);
      setCourse(response.data);
    } catch (err) {
      console.error("Error fetching course:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  function buynow() {
    handleOpen();
  }

  if (loading) return <CourseOverviewSkeleton />;
  if (!course) return <div className="text-red-500 font-semibold text-center mt-8">Course not found!</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.name}</h1>
          <span className="text-yellow-500 text-lg">⭐ {course.ratings}</span>

          <h2 className="text-xl font-semibold mt-4 mb-2">Description</h2>
          <ReactMarkdown>{course.description}</ReactMarkdown>

          <h3 className="text-lg font-semibold mt-6 mb-2">Course requirements</h3>
          <ul className="list-disc pl-5 text-gray-700 text-base">
            <li>Stable internet, laptop/desktop</li>
            <li>Basic digital literacy</li>
            <li>Motivation to build real projects</li>
            <li>Creativity, curiosity</li>
            <li>No prior experience required</li>
          </ul>
        </div>

        <div className="w-full lg:w-[300px]">
          <div className="lg:sticky lg:top-16">
            <CourseOfferCard course={course} buynow={buynow} />
          </div>
        </div>
      </div>

      {/* Modal with EMI awareness + GST */}
      <BasicModal
        open={open}
        handleClose={handleClose}
        courseID={id}
        courseName={course.name}
        fees={course.fees}
        discount={course.discount}
        emiOption={course.emi_option}
        navigate={navigate}
      />
    </div>
  );
}

export default EnrolForm;
