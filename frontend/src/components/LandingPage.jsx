import React from "react";
import { useNavigate } from "react-router-dom";
import { Award, FileCheck, ArrowRight, ShieldCheck } from "lucide-react";
import heroImage from "../images/images.jpg";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800 flex flex-col justify-center items-center">
      
      {/* 🌟 Top Navbar */}
      <div className="w-full flex justify-between items-center px-6 sm:px-10 py-4 absolute top-0 z-20">
        <div className="text-3xl text-white font-bold tracking-tight">CreditSeva</div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate("/certificate")}
            className="hidden sm:flex items-center space-x-2 bg-emerald-500/90 hover:bg-emerald-400 text-white font-semibold py-2 px-4 rounded-lg shadow transition border border-emerald-300/40 text-sm"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span>Download Certificate</span>
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="bg-white text-cyan-700 font-semibold py-2 px-6 rounded-lg shadow hover:bg-cyan-100 transition text-sm"
          >
            Login
          </button>
        </div>
      </div>

      {/* 🌟 Main Content */}
      <div className="flex flex-col lg:flex-row items-center w-full max-w-6xl px-6 py-12 mt-16">
        {/* Left Section */}
        <div className="w-full lg:w-1/2 mb-12 lg:mb-0">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/60 border border-emerald-400/30 text-emerald-200 px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>RBI-Compliant Alternative Credit Appraisal</span>
          </div>

          <h1 className="text-5xl font-extrabold text-white mb-4 leading-tight">
            Alternative Credit <br /> Score for Everyone
          </h1>
          <p className="text-lg text-white/90 mb-8 leading-relaxed">
            Empowering street vendors, domestic workers, and daily wage laborers
            to access formal credit without traditional employment proof. Show your verified certificate directly to bank branch managers.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-8">
            <button
              onClick={() => navigate("/get-started")}
              className="bg-white text-cyan-700 font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-cyan-50 transition flex items-center space-x-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/certificate")}
              className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 px-6 rounded-lg shadow-lg flex items-center space-x-2 transition border border-emerald-300/30"
            >
              <Award className="w-5 h-5 text-amber-300" />
              <span>Download Your Certificate</span>
            </button>
          </div>

          {/* Features Section */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white bg-opacity-20 rounded-lg p-3 flex flex-col items-start backdrop-blur-sm">
              <span className="text-2xl mb-1">👥</span>
              <span className="font-bold text-white text-sm mb-0.5">Community</span>
              <span className="text-white/80 text-xs">Vouching trust</span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3 flex flex-col items-start backdrop-blur-sm">
              <span className="text-2xl mb-1">🔗</span>
              <span className="font-bold text-white text-sm mb-0.5">Digital Data</span>
              <span className="text-white/80 text-xs">UPI & recharges</span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3 flex flex-col items-start backdrop-blur-sm">
              <span className="text-2xl mb-1">⚡</span>
              <span className="font-bold text-white text-sm mb-0.5">Instant Micro-Loans</span>
              <span className="text-white/80 text-xs">₹5,000 Wallet</span>
            </div>
            <div 
              onClick={() => navigate("/certificate")}
              className="bg-emerald-500/30 hover:bg-emerald-500/40 border border-emerald-300/40 rounded-lg p-3 flex flex-col items-start backdrop-blur-sm cursor-pointer transition"
            >
              <span className="text-2xl mb-1">📜</span>
              <span className="font-bold text-amber-300 text-sm mb-0.5">Bank Ready</span>
              <span className="text-white/80 text-xs">Verified Certificate</span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-1/2 flex justify-center">
          <div className="rounded-2xl overflow-hidden shadow-2xl bg-white bg-opacity-20 p-2 backdrop-blur-sm border border-white/20">
            <img
              src={heroImage}
              alt="Illustration"
              className="w-[420px] h-[340px] object-cover rounded-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
