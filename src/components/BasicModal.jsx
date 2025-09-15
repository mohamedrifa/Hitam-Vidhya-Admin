import React, { useMemo, useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import axios from 'axios';

const stylePaper =
  "absolute top-1/2 left-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-xl border border-gray-300 p-6";

const GST_RATE = 0.18;

// helpers to mirror server rounding
const toPaise = (rupees) => Math.round(Number(rupees) * 100);
const toRupees = (paise) => Math.round(Number(paise)) / 100;
function splitInPaise(totalPaise, parts) {
  if (!parts || parts <= 0) return [];
  const base = Math.floor(totalPaise / parts);
  const arr = Array(parts).fill(base);
  let rem = totalPaise - base * parts;
  for (let i = 0; i < rem; i++) arr[i] += 1;
  return arr;
}

// ---------- Receipt helpers ----------
function formatINR(n) {
  return `₹${Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}


export default function BasicModal({
  open,
  handleClose,
  courseID,
  courseName,
  fees,
  discount = 0,           // display-only; NOT used in payment math
  emiOption = 'none',
  navigate,
}) {
  const [step, setStep] = useState('verify'); // 'verify' | 'summary' | 'paying'
  const [email, setEmail] = useState('');
  const [paymentType, setPaymentType] = useState('full'); // 'full' | 'emi'
  const [emiCount, setEmiCount] = useState(() =>
    emiOption === '6 months' ? 6 : emiOption === '3 months' ? 3 : 0
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // created by server (optional to keep for UI; don't rely on it in handler)
  const [paymentProgressId, setPaymentProgressId] = useState(null);
  const [amountToPayNow, setAmountToPayNow] = useState(0); // rupees (gross)
  const [lastOrderId, setLastOrderId] = useState(null);    // for receipt header

  const API_URL = import.meta.env.VITE_API_BASE_URL;
  const RZP_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

  const emiEnabled = emiOption !== 'none';

  useEffect(() => {
    if (!emiEnabled) {
      setPaymentType('full');
      setEmiCount(0);
    } else {
      setEmiCount(emiOption === '6 months' ? 6 : 3);
    }
  }, [emiEnabled, emiOption]);

  // ==== PAYMENT CALCS (ignore discount completely) ====
  const base = useMemo(() => Math.max(0, Number(fees) || 0), [fees]);

  const fullPreview = useMemo(() => {
    const basePaise = toPaise(base);
    const gstPaise = Math.round(basePaise * GST_RATE);
    const totalPaise = basePaise + gstPaise;
    return {
      base,
      gst: toRupees(gstPaise),
      total: toRupees(totalPaise),
    };
  }, [base]);

  const emiPreview = useMemo(() => {
    if (!emiEnabled || paymentType !== 'emi' || !emiCount) return { parts: [], total: fullPreview.total };
    const basePaise = toPaise(base);
    const gstPaise = Math.round(basePaise * GST_RATE);
    const totalPaise = basePaise + gstPaise; // GST-inclusive
    const parts = splitInPaise(totalPaise, emiCount); // array in paise
    return {
      total: toRupees(totalPaise),
      parts: parts.map(toRupees), // rupees array
    };
  }, [emiEnabled, paymentType, emiCount, base, fullPreview.total]);

  // ---------------- Verify email first ----------------
  const verifyBtn = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.post(`${API_URL}/enrol/check-email`, { email });
      if (response.status === 200) setStep('summary');
    } catch (err) {
      console.error("Verification failed:", err);
      if (err.response?.status === 401) {
        const confirm = window.confirm(
          "You are not registered. Would you like to go to the LMS portal to register?"
        );
        if (confirm) window.location.href = "https://lms.hitamvidhya.com/register";
      } else {
        setError(err?.response?.data?.error || "Something went wrong. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ---------------- Create order (server adds GST; EMI = first installment) ----------------
  const createOrder = async () => {
    const payload = {
      email,
      amount: base, // IMPORTANT: full base; discount NOT applied
      courseId: courseID,
      paymentType: paymentType === 'emi' ? 'emi' : 'full',
      emiCount: paymentType === 'emi' ? emiCount : undefined,
    };

    const res = await axios.post(`${API_URL}/payments/create-order`, payload);
    const { razorpayOrder, paymentProgress } = res.data;

    // Keep in state for UI (but don't rely on for confirm call)
    setPaymentProgressId(paymentProgress?._id || null);
    setAmountToPayNow(Math.round((razorpayOrder?.amount || 0)) / 100); // rupees gross
    setLastOrderId(razorpayOrder?.id || null);

    return { razorpayOrder, paymentProgress };
  };

  // ---------------- Razorpay handler ----------------
  const handlePayment = async () => {
    try {
      setLoading(true);
      setStep('paying');

      if (!(await loadRazorpay())) {
        alert("Razorpay failed to load.");
        setStep('summary');
        return;
      }

      const { razorpayOrder, paymentProgress } = await createOrder();
      // Use local vars (avoid relying on async React state)
      const paymentProgressIdLocal = paymentProgress?._id || null;
      const amountToPayNowLocal = Math.round((razorpayOrder?.amount || 0)) / 100;
      const orderIdLocal = razorpayOrder?.id || null;

      const rzp = new window.Razorpay({
        key: RZP_KEY,
        order_id: orderIdLocal,
        name: "Hitam EdTech",
        description: paymentType === 'emi'
          ? `EMI payment for ${courseName}`
          : `Full payment for ${courseName}`,
        prefill: { email },
        handler: async (response) => {
          try {
            const confirmRes = await axios.post(`${API_URL}/payments/confirm-payment`, {
              paymentProgressId: paymentProgressIdLocal,
              amountPaid: amountToPayNowLocal, // rupees (gross) charged now
              gatewayPaymentId: response.razorpay_payment_id,
            });

            // 1) Prefer backend-provided receiptHtml (if you added it)
            const serverReceipt = confirmRes?.data?.receiptHtml;

            // 2) Otherwise, build a neat client-side receipt
            if (!serverReceipt) {
              const pp = confirmRes?.data?.paymentProgress;
              const studentName = pp?.studentId?.name || "-";
              const studentEmail = pp?.studentId?.email || email;
              const balance = Number(pp?.balanceAmount ?? 0);
              const totalPaidSoFar = Number(pp?.totalPaid ?? amountToPayNowLocal);

              // Find the installment we just paid (EMI only)
              let justPaidInstallmentNo = null;
              if (pp?.paymentType === "emi" && Array.isArray(pp?.emiPayments)) {
                const paidList = pp.emiPayments.filter(e => e.status === "paid");
                if (paidList.length > 0) {
                  justPaidInstallmentNo = paidList[paidList.length - 1].installmentNo;
                }
              }
            }

            alert("✅ Payment successful & enrollment updated!");
            window.location.href = `/thank-you?course=${encodeURIComponent(courseName)}&amount=${amountToPayNowLocal}`;
          } catch (err) {
            console.error("Confirm payment error:", err);
            alert(err?.response?.data?.error || "❌ Failed to confirm payment.");
            setStep('summary');
          }
        },
        theme: { color: "#2563eb" },
      });

      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
      alert(err?.response?.data?.error || "❌ Payment failed");
      setStep('summary');
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const closeAll = () => {
    setStep('verify');
    setEmail('');
    setError('');
    setPaymentProgressId(null);
    setAmountToPayNow(0);
    handleClose();
  };

  const formatINRLocal = (n) => formatINR(n);

  // ===== UI =====
  return (
    <Modal open={open} onClose={closeAll}>
      <div className={stylePaper}>
        {step === 'verify' && (
          <>
            <h2 className="text-2xl font-bold text-gray-800 mb-3 text-center">🔐 Email Verification</h2>
            <p className="text-sm text-gray-600 mb-4 text-center">
              Please enter your registered email to continue with payment.
            </p>

            <input
              type="email"
              value={email}
              onChange={(e) => { setError(''); setEmail(e.target.value); }}
              placeholder="e.g. john@example.com"
              className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Payment type (EMI only if available) */}
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Choose payment type</p>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="paytype"
                    value="full"
                    checked={paymentType === 'full'}
                    onChange={() => setPaymentType('full')}
                  />
                  <span>Full payment</span>
                </label>

                <label className={`flex items-center gap-2 ${!emiEnabled ? 'opacity-50' : ''}`}>
                  <input
                    type="radio"
                    name="paytype"
                    value="emi"
                    checked={paymentType === 'emi'}
                    onChange={() => emiEnabled && setPaymentType('emi')}
                    disabled={!emiEnabled}
                  />
                  <span>EMI {emiEnabled ? `(${emiOption})` : '(Not available)'}</span>
                </label>
              </div>

              {/* If course has 6 months EMI, allow selecting 3 or 6. If 3 months, only 3. */}
              {paymentType === 'emi' && emiEnabled && (
                <div className="mt-3 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <span>Installments:</span>
                    <select
                      className="border rounded px-2 py-1"
                      value={emiCount}
                      onChange={(e) => setEmiCount(Number(e.target.value))}
                    >
                      {emiOption === '3 months' && <option value={3}>3</option>}
                      {emiOption === '6 months' && (
                        <>
                          <option value={3}>3</option>
                          <option value={6}>6</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

            <button
              onClick={verifyBtn}
              className={`mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300 ${
                loading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              disabled={loading || !email}
            >
              {loading ? "Processing..." : "✅ Verify & Continue"}
            </button>

            <button
              onClick={closeAll}
              className="mt-3 text-sm text-gray-500 hover:text-gray-700 text-center w-full underline"
            >
              Cancel
            </button>
          </>
        )}

        {step === 'summary' && (
          <>
            <h2 className="text-xl font-bold text-gray-800 mb-2 text-center">Payment Summary</h2>
            <p className="text-sm text-gray-600 mb-4 text-center">{courseName}</p>

            {paymentType === 'full' && (
              <div className="text-sm space-y-1">
                <div className="flex justify-between"><span>Base</span><span>{formatINRLocal(fullPreview.base)}</span></div>
                <div className="flex justify-between"><span>GST (18%)</span><span>{formatINRLocal(fullPreview.gst)}</span></div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold"><span>Total to pay now</span><span>{formatINRLocal(fullPreview.total)}</span></div>
              </div>
            )}

            {paymentType === 'emi' && (
              <div className="text-sm space-y-1">
                <div className="flex justify-between"><span>EMI count</span><span>{emiCount}</span></div>
                <div className="flex justify-between"><span>Total (incl. GST)</span><span>{formatINRLocal(emiPreview.total)}</span></div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Installment to pay now</span>
                  <span>{formatINRLocal(emiPreview.parts[0] || 0)}</span>
                </div>
                {emiPreview.parts.length > 1 && (
                  <p className="text-xs text-gray-500 mt-2">
                    Installments (incl. GST): {emiPreview.parts.map(v => formatINRLocal(v)).join(' · ')}
                  </p>
                )}
              </div>
            )}

            <button
              onClick={handlePayment}
              className={`mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg transition-all duration-300 ${
                loading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              disabled={loading}
            >
              {loading ? 'Starting payment…' : '💳 Pay Now'}
            </button>

            <button
              onClick={() => setStep('verify')}
              className="mt-3 text-sm text-gray-500 hover:text-gray-700 text-center w-full underline"
            >
              Back
            </button>
          </>
        )}

        {step === 'paying' && (
          <>
            <h2 className="text-xl font-bold text-gray-800 mb-3 text-center">Payment Processing…</h2>
            <p className="text-sm text-gray-600 text-center">Don’t close this window while payment is processing.</p>
          </>
        )}
      </div>
    </Modal>
  );
}
