import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, CreditCard, User, IndianRupee, Loader2, AlertCircle } from "lucide-react";

const Payment = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const presetAmounts = [100, 250, 500, 1000];

  const handlePayment = async () => {
    setErrorMessage("");

    if (!name.trim()) {
      setErrorMessage("Please enter your name");
      return;
    }

    const numericAmount = parseInt(amount, 10);
    if (!numericAmount || numericAmount <= 0) {
      setErrorMessage("Please enter a valid amount greater than ₹0");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post("http://localhost:5000/create_order", {
        name: name.trim(),
        amount: numericAmount,
      });

      if (res.data?.checkoutPageUrl) {
        // Redirect to PhonePe Checkout Page
        window.location.href = res.data.checkoutPageUrl;
      } else {
        throw new Error(res.data?.message || "Invalid response from server");
      }
    } catch (err) {
      console.error("❌ Payment initiation failed:", err);
      const detail = err.response?.data?.message || err.message || "Payment initiation failed. Please try again.";
      setErrorMessage(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-700 via-teal-800 to-emerald-900 flex flex-col items-center justify-center p-6 text-white font-sans">
      {/* Top Header */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-white/90 hover:text-white transition text-sm font-medium bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl backdrop-blur-md border border-white/20"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-white/80 bg-white/10 px-3 py-1.5 rounded-xl border border-white/20">
          <ShieldCheck size={14} className="text-emerald-300" />
          <span>PhonePe UAT Sandbox</span>
        </div>
      </div>

      {/* Main Payment Card */}
      <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-8 w-full max-w-md shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-white/10 rounded-2xl mb-3 border border-white/20 text-emerald-300">
            <CreditCard size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Make a Payment</h1>
          <p className="text-xs text-white/70 mt-1">
            Complete your payment securely with PhonePe Standard Checkout
          </p>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="mb-5 bg-red-500/20 border border-red-400/40 rounded-xl p-3 text-xs text-red-200 flex items-start gap-2">
            <AlertCircle size={16} className="text-red-300 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-white/90 mb-1.5 uppercase tracking-wider">
              Your Name
            </label>
            <div className="relative">
              <User size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter your full name"
                className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 shadow-sm"
              />
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-white/90 mb-1.5 uppercase tracking-wider">
              Amount (₹)
            </label>
            <div className="relative">
              <IndianRupee size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter amount (e.g. 100)"
                min="1"
                className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-gray-900 font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 shadow-sm"
              />
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="pt-1">
            <span className="text-[11px] text-white/70 block mb-1.5 font-medium">Quick Select Amount:</span>
            <div className="grid grid-cols-4 gap-2">
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(preset.toString());
                    if (errorMessage) setErrorMessage("");
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                    amount === preset.toString()
                      ? "bg-emerald-500 border-emerald-400 text-white"
                      : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
                  }`}
                >
                  ₹{preset}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              onClick={handlePayment}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-lg transition flex items-center justify-center gap-2 ${
                loading
                  ? "bg-emerald-700/60 text-white/70 cursor-not-allowed"
                  : "bg-emerald-500 hover:bg-emerald-600 text-white hover:shadow-xl"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Connecting to PhonePe...</span>
                </>
              ) : (
                <>
                  <CreditCard size={18} />
                  <span>Pay with PhonePe</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Security Footer */}
        <div className="mt-6 pt-4 border-t border-white/10 text-center flex items-center justify-center gap-1.5 text-[11px] text-white/60">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Encrypted 256-bit PhonePe Payment Gateway</span>
        </div>
      </div>
    </div>
  );
};

export default Payment;
