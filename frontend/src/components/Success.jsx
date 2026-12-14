import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, ArrowRight, Award, Home, Clock } from "lucide-react";

export default function Success() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-800 via-teal-900 to-cyan-950 flex flex-col items-center justify-center p-6 text-white font-sans">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 md:p-10 max-w-md w-full shadow-2xl text-center">
        {/* Animated Success Badge */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/20 rounded-full mb-6 border border-emerald-400/40 text-emerald-300 shadow-inner">
          <CheckCircle2 size={48} className="animate-bounce" />
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-2">Payment Successful!</h1>
        <p className="text-white/80 text-sm mb-6">
          Thank you! Your transaction has been securely processed and recorded via PhonePe.
        </p>

        {orderId && (
          <div className="bg-black/20 rounded-xl p-3 mb-6 border border-white/10 text-xs">
            <span className="text-white/60 block mb-0.5">Reference ID:</span>
            <span className="font-mono text-emerald-300 font-semibold break-all">{orderId}</span>
          </div>
        )}

        {/* Credit Score boost banner */}
        <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-2xl p-4 mb-6 text-xs text-emerald-200 flex items-center justify-center gap-2">
          <Award size={18} className="text-yellow-300 flex-shrink-0" />
          <span>Payment points will be added towards your 1000-point Credit Score!</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate("/payment-details")}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm"
          >
            <Clock size={16} />
            <span>View Payment History</span>
          </button>

          <button
            onClick={() => navigate("/credit-score")}
            className="w-full bg-white/15 hover:bg-white/25 text-white font-semibold py-3 rounded-xl backdrop-blur-md border border-white/20 transition flex items-center justify-center gap-2 text-sm"
          >
            <Award size={16} className="text-yellow-300" />
            <span>Check Credit Score</span>
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-transparent hover:bg-white/10 text-white/80 font-medium py-2 rounded-xl transition flex items-center justify-center gap-1.5 text-xs"
          >
            <Home size={14} />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
