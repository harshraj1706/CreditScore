import React from "react";
import { useNavigate } from "react-router-dom";

const GetStarted = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-cyan-700 to-green-800 text-white font-sans overflow-hidden">
      
      {/* 🔹 Header */}
      <div className="flex justify-between items-center px-10 py-5 bg-transparent">
        <h1 className="text-3xl font-semibold tracking-wide">CreditSeva</h1>
        <button
          onClick={() => navigate("/login")}
          className="bg-gray-100 text-gray-900 px-5 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
        >
          Logout
        </button>
      </div>

      {/* 🔹 Main Content */}
      <div className="flex flex-1 justify-center items-center space-x-32 px-10">
        
        {/* Left Buttons Section */}
        <div className="flex flex-col space-y-8">
          <button
            onClick={() => navigate("/payment-details")}
            className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
            >
            Track Your Payment
        </button>


          <button
            onClick={() => navigate("/recharge")}
            className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
          >
            Mobile Recharge
          </button>


          <button className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
            onClick={() => {
              console.log("Navigating to /bills");
              navigate("/bills");
            }}
          >
            Other Bills
          </button>



          <button
            className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
            onClick={() => navigate("/sms")}
          >
            Your Vouchers
          </button>
        </div>

        {/* Right Section */}
        <div className="border border-green-300 rounded-xl p-12 flex items-center justify-center bg-transparent">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-cyan-600 text-white font-semibold px-8 py-4 rounded-lg shadow hover:bg-cyan-500 transition"
          >
            See Your Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default GetStarted;

