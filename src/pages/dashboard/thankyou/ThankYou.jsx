import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

function useQuery() {
  const { search } = useLocation();
  return React.useMemo(() => new URLSearchParams(search), [search]);
}

export default function ThankYou() {
  const navigate = useNavigate();
  const query = useQuery();

  const course = query.get("course") || "your course";
  const amount = query.get("amount"); // in INR rupees

  const formatINR = (n) =>
    `₹${Number(n).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-4">
      <div className="w-full max-w-xl bg-white/90 backdrop-blur rounded-3xl border border-slate-200 shadow-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-100 mx-auto mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800">Payment Successful</h1>
        <p className="mt-2 text-slate-600">
          Thank you for enrolling in <span className="font-semibold">{course}</span>.
          {amount ? <> We’ve received <span className="font-semibold">{formatINR(amount)}</span>.</> : null}
        </p>

        <div className="mt-6 text-left bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <h2 className="text-sm font-bold text-slate-700">What happens next?</h2>
          <ul className="mt-2 space-y-2 text-slate-600 text-sm">
            <li>• We’ve emailed you a receipt.</li>
            <li>• Your course will appear in your dashboard shortly.</li>
            <li>• Check your inbox (and spam) for login or course access details.</li>
          </ul>
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Need help? <a href="mailto:support@hitamvidhya.com" className="underline hover:text-slate-700">Contact support</a>
        </p>
      </div>
    </div>
  );
}
