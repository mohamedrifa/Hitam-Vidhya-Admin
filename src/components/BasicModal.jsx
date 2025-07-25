import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import axios from 'axios';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,

  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

export default function BasicModal({ open, handleClose, courseID, courseName, fees }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getEmail = (e) => setEmail(e.target.value);

  const verifyBtn = async () => {
  try {
    const API_URL = import.meta.env.VITE_API_BASE_URL;

    const response = await axios.post(`${API_URL}/enrol/check-email`, { email });

    if (response.status === 200) {
      handlePayment(); // ✅ Verified, start Razorpay flow
    }
  } catch (err) {
    console.error("Verification failed:", err);

    if (err.response?.status === 401) {
  const confirm = window.confirm("You are not registered. Would you like to go to the LMS portal to register?");
  if (confirm) {
    window.location.href = "https://lms.hitamvidhya.com/register";
  }
} else {
      setError("Something went wrong. Please try again later.");
    }
  }
};


  const handlePayment = async () => {
    const isLoaded = await loadRazorpay();
    if (!isLoaded) {
      alert("Razorpay failed to load.");
      return;
    }

    try {
      setLoading(true);
      const orderRes = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/create-order`, {
        amount: fees
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderRes.data.amount,
        currency: "INR",
        name: "Hitam EdTech",
        description: `Enrollment for ${courseName}`,
        order_id: orderRes.data.id,
        handler: async (response) => {
          await axios.post(`${import.meta.env.VITE_API_BASE_URL}/enroll`, {
            email,
            courseID,
            paymentId: response.razorpay_payment_id,
          });
          alert("✅ Enrolled successfully!");
          window.location.href = "/thank-you";
        },
        prefill: {
          name: "",
          email,
          contact: ""
        },
        theme: {
          color: "#2563eb"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
      alert("❌ Payment failed");
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpay = () =>
    new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  return (
   <Modal open={open} onClose={handleClose}>
  <div className="absolute top-1/2 left-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-xl border border-gray-300 p-6">
    <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">🔐 Email Verification</h2>

    <p className="text-sm text-gray-600 mb-3 text-center">
      Please enter your registered email to continue with payment.
    </p>

    <input
      type="email"
      value={email}
      onChange={getEmail}
      placeholder="e.g. john@example.com"
      className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />

    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

    <button
      onClick={verifyBtn}
      className={`mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300 ${
        loading ? 'opacity-60 cursor-not-allowed' : ''
      }`}
      disabled={loading}
    >
      {loading ? "Processing..." : "✅ Verify & Pay"}
    </button>

    <button
      onClick={handleClose}
      className="mt-3 text-sm text-gray-500 hover:text-gray-700 text-center w-full underline"
    >
      Cancel
    </button>
  </div>
</Modal>

  );
}
