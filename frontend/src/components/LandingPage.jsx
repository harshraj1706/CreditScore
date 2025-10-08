import React from "react";
import { useNavigate } from "react-router-dom";
import heroImage from "../images/images.jpg";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800 flex flex-col justify-center items-center">
      
      {/* 🌟 Top Navbar */}
      <div className="w-full flex justify-between items-center px-10 py-4 absolute top-0">
        <div className="text-3xl text-white font-bold">CreditSeva</div>
        <button
          onClick={() => navigate("/signup")}
          className="bg-white text-cyan-700 font-semibold py-2 px-6 rounded-lg shadow hover:bg-cyan-100 transition"
        >
          Login
        </button>
      </div>

      {/* 🌟 Main Content */}
      <div className="flex flex-col lg:flex-row items-center w-full max-w-6xl px-6 py-12 mt-16">
        {/* Left Section */}
        <div className="w-full lg:w-1/2 mb-12 lg:mb-0">
          <h1 className="text-5xl font-extrabold text-white mb-4">
            Alternative Credit <br /> Score for Everyone
          </h1>
          <p className="text-lg text-white mb-8">
            Empowering street vendors, domestic workers, and daily wage laborers
            to access formal credit without traditional employment proof.
          </p>

          <div className="flex items-center space-x-4 mb-8">
            <button
              onClick={() => navigate("/get-started")}
              className="bg-white text-cyan-600 font-semibold py-3 px-8 rounded-lg shadow hover:bg-cyan-50 transition"
            >
              Get Started
            </button>
            <button
              className="bg-white bg-opacity-40 text-white font-semibold py-3 px-8 rounded-lg cursor-not-allowed"
              disabled
            >
              View Demo
            </button>
          </div>

          {/* Features Section */}
          <div className="flex space-x-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4 flex flex-col items-start w-48">
              <span className="text-2xl mb-2">👥</span>
              <span className="font-bold text-white mb-1">Community Powered</span>
              <span className="text-white text-sm">Build trust through vouching</span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4 flex flex-col items-start w-48">
              <span className="text-2xl mb-2">🔗</span>
              <span className="font-bold text-white mb-1">Digital Data</span>
              <span className="text-white text-sm">UPI & recharge patterns</span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4 flex flex-col items-start w-48">
              <span className="text-2xl mb-2">⚡</span>
              <span className="font-bold text-white mb-1">Fast Access</span>
              <span className="text-white text-sm">No paperwork required</span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-1/2 flex justify-center">
          <div className="rounded-2xl overflow-hidden shadow-lg bg-white bg-opacity-20 p-2">
            <img
              src={heroImage}
              alt="Illustration"
              className="w-[400px] h-[320px] object-cover rounded-xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
