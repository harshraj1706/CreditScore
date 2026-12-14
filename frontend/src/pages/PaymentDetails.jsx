import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeftCircleIcon, ChartBarIcon } from "@heroicons/react/24/solid";
import { ArrowLeft, Clock, CheckCircle2, AlertCircle } from "lucide-react";

const fallbackPayments = [
  { _id: "pay_prev_01", name: "Aditi Maity", amount: 80, time: new Date(Date.now() - 3600 * 1000 * 4), status: "COMPLETED" },
  { _id: "pay_prev_02", name: "Aditi Maity", amount: 80, time: new Date(Date.now() - 3600 * 1000 * 14), status: "COMPLETED" },
  { _id: "pay_101", name: "Aman Gupta", amount: 500, time: new Date(Date.now() - 3600 * 1000 * 18), status: "COMPLETED" },
  { _id: "pay_102", name: "Pooja Verma", amount: 250, time: new Date(Date.now() - 3600 * 1000 * 24), status: "COMPLETED" },
  { _id: "pay_103", name: "Rohan Kumar", amount: 750, time: new Date(Date.now() - 3600 * 1000 * 24 * 2), status: "COMPLETED" },
  { _id: "pay_104", name: "Neha Sharma", amount: 1200, time: new Date(Date.now() - 3600 * 1000 * 24 * 3), status: "COMPLETED" },
  { _id: "pay_105", name: "Vikas Singh", amount: 300, time: new Date(Date.now() - 3600 * 1000 * 24 * 8), status: "COMPLETED" },
  { _id: "pay_106", name: "Anjali Mehta", amount: 600, time: new Date(Date.now() - 3600 * 1000 * 24 * 14), status: "COMPLETED" },
];

const PaymentDetails = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState(fallbackPayments);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_payments");
        if (Array.isArray(res.data) && res.data.length > 0) {
          setPayments(res.data);
        }
      } catch (err) {
        console.warn("Using fallback payments list:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-700 via-teal-800 to-green-900 text-white p-6 md:p-8 font-sans">
      {/* Header: CreditSeva + Back */}
      <div className="max-w-5xl mx-auto flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl backdrop-blur-md border border-white/20 transition font-medium text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <h1 className="text-3xl font-bold tracking-tight">CreditSeva</h1>
        </div>

        <span className="text-xs bg-white/15 px-3.5 py-1.5 rounded-full border border-white/20 text-white/90 font-medium">
          {payments.length} Payments Recorded
        </span>
      </div>

      {/* Payment List Container */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-2xl w-full max-w-5xl mx-auto p-6 md:p-8 flex flex-col">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 bg-white rounded-2xl px-8 py-5 shadow text-gray-900 gap-3">
          <div>
            <h2 className="text-2xl font-bold text-green-800">Payment History</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Verified record of all received transactions and PhonePe payments
            </p>
          </div>
          <button
            onClick={() => navigate("/frequency")}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow"
          >
            <ChartBarIcon className="w-5 h-5" />
            <span>Frequency Count</span>
          </button>
        </div>

        <div className="bg-white/10 rounded-2xl w-full max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent divide-y divide-white/10">
          {payments.length === 0 ? (
            <p className="text-center text-white/80 py-8">No payments found.</p>
          ) : (
            payments.map((payment) => {
              const isCompleted = payment.status === "COMPLETED" || payment.status === "SUCCESS";
              return (
                <div
                  key={payment._id || payment.merchantOrderId}
                  className="flex items-center justify-between py-4 px-6 hover:bg-white/10 transition rounded-xl"
                >
                  <div className="flex items-center space-x-4">
                    <ArrowLeftCircleIcon className="w-9 h-9 text-emerald-300 flex-shrink-0" />
                    <div>
                      <p className="text-base md:text-lg font-semibold text-white">
                        Received from <span className="text-yellow-200">{payment.name}</span>
                      </p>
                      <p className="text-xs text-white/70 flex items-center gap-1 mt-0.5">
                        <Clock size={12} />
                        {new Date(payment.time).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <p className="text-lg md:text-xl font-bold text-white">
                      ₹{payment.amount}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1 ${
                        isCompleted
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "bg-yellow-500/20 text-yellow-300 border border-yellow-400/30"
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                      {payment.status || "COMPLETED"}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <button
            onClick={() => navigate("/payment")}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl shadow-lg transition font-bold text-sm"
          >
            + Make a Payment
          </button>
          <button
            onClick={() => navigate("/credit-score")}
            className="bg-white/15 hover:bg-white/25 text-white border border-white/20 px-8 py-3 rounded-xl backdrop-blur-md transition font-semibold text-sm"
          >
            Check Credit Score
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;
