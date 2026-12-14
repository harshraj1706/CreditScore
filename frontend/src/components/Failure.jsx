import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from "lucide-react";

export default function Failure() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const errorMsg = searchParams.get("error");
  const status = searchParams.get("status");

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-900 via-stone-900 to-slate-950 flex flex-col items-center justify-center p-6 text-white font-sans">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 md:p-10 max-w-md w-full shadow-2xl text-center">
        {/* Warning Badge */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-rose-500/20 rounded-full mb-6 border border-rose-400/40 text-rose-300 shadow-inner">
          <AlertTriangle size={44} />
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Payment Incomplete</h1>
        <p className="text-white/80 text-sm mb-6">
          {errorMsg || (status ? `Transaction status: ${status}` : "Your transaction could not be completed or was cancelled.")}
        </p>

        {orderId && (
          <div className="bg-black/20 rounded-xl p-3 mb-6 border border-white/10 text-xs">
            <span className="text-white/60 block mb-0.5">Order ID:</span>
            <span className="font-mono text-rose-300 font-semibold break-all">{orderId}</span>
          </div>
        )}

        {/* Reassurance */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 text-xs text-white/70 flex items-center justify-center gap-2">
          <ShieldAlert size={16} className="text-yellow-400 flex-shrink-0" />
          <span>If any amount was deducted, PhonePe will refund it within 3-5 business days.</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => navigate("/payment")}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm"
          >
            <RefreshCw size={16} />
            <span>Try Payment Again</span>
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-white/15 hover:bg-white/25 text-white font-semibold py-3 rounded-xl backdrop-blur-md border border-white/20 transition flex items-center justify-center gap-2 text-sm"
          >
            <Home size={16} />
            <span>Go to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
