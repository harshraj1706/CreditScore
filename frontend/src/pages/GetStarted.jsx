// import React from "react";
// import { useNavigate } from "react-router-dom";

// const GetStarted = () => {
//   const navigate = useNavigate();

//   return (
//     <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-cyan-700 to-green-800 text-white font-sans overflow-hidden">
      
//       {/* 🔹 Header */}
//       <div className="flex justify-between items-center px-10 py-5 bg-transparent">
//         <h1 className="text-3xl font-semibold tracking-wide">CreditSeva</h1>
//         <button
//           onClick={() => navigate("/login")}
//           className="bg-gray-100 text-gray-900 px-5 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
//         >
//           Logout
//         </button>
//       </div>

//       {/* 🔹 Main Content */}
//       <div className="flex flex-1 justify-center items-center space-x-32 px-10">
        
//         {/* Left Buttons Section */}
//         <div className="flex flex-col space-y-8">
//           <button
//             onClick={() => navigate("/payment-details")}
//             className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
//             >
//             Track Your Payment
//         </button>


//           <button
//             onClick={() => navigate("/recharge")}
//             className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
//           >
//             Mobile Recharge
//           </button>


//           <button className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
//             onClick={() => {
//               console.log("Navigating to /bills");
//               navigate("/bills");
//             }}
//           >
//             Other Bills
//           </button>



//           <button
//             className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-4 rounded-md hover:bg-green-700 transition text-white font-medium w-60 text-left"
//             onClick={() => navigate("/sms")}
//           >
//             Your Vouchers
//           </button>
//         </div>

//         {/* Right Section */}
//         <div className="border border-green-300 rounded-xl p-12 flex items-center justify-center bg-transparent">
//           <button
//             onClick={() => navigate("/dashboard")}
//             className="bg-cyan-600 text-white font-semibold px-8 py-4 rounded-lg shadow hover:bg-cyan-500 transition"
//           >
//             See Your Dashboard
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default GetStarted;


import React from "react";
import { useNavigate } from "react-router-dom";
import { Grid, Wallet, Phone, FileText, Gift } from "lucide-react";

const GetStarted = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-700 to-green-800 flex flex-col text-white font-sans">
      {/* Header */}
      <header className="flex justify-between items-center px-10 py-6">
        <h1 className="text-3xl font-semibold">CreditSeva</h1>
        <button
          onClick={() => navigate("/login")}
          className="flex items-center space-x-2 bg-white text-[#1AA6B7] px-5 py-2 rounded-lg font-medium hover:bg-gray-100 transition"
        >
          <span>Logout</span>
        </button>
      </header>

      {/* Main Container */}
      <div className="flex flex-col md:flex-row flex-1 items-center justify-center px-10 md:px-20 gap-10 relative">
        {/* Left Section */}
        <div className="w-full md:w-1/2 bg-white/10 backdrop-blur-md p-10 rounded-2xl shadow-lg space-y-6 z-10">
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <p className="text-white/80 mb-6">Manage your finances with ease</p>

          <div className="flex flex-col space-y-5">
            <button
              onClick={() => navigate("/payment-details")}
              className="flex items-center space-x-3 bg-[#138A97]/80 hover:bg-[#0f6c77]/80 transition border border-white/30 rounded-xl px-6 py-4 text-left"
            >
              <Wallet className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Track Your Payment</h3>
                <p className="text-sm text-white/80">
                  Monitor all your transactions in real-time
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/recharge")}
              className="flex items-center space-x-3 bg-[#138A97]/80 hover:bg-[#0f6c77]/80 transition border border-white/30 rounded-xl px-6 py-4 text-left"
            >
              <Phone className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Mobile Recharge</h3>
                <p className="text-sm text-white/80">
                  Quick and easy mobile top-up
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/bills")}
              className="flex items-center space-x-3 bg-[#138A97]/80 hover:bg-[#0f6c77]/80 transition border border-white/30 rounded-xl px-6 py-4 text-left"
            >
              <FileText className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Other Bills</h3>
                <p className="text-sm text-white/80">
                  Pay utility and service bills
                </p>
              </div>
            </button>

            <button
              onClick={() => navigate("/sms")}
              className="flex items-center space-x-3 bg-[#138A97]/80 hover:bg-[#0f6c77]/80 transition border border-white/30 rounded-xl px-6 py-4 text-left"
            >
              <Gift className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">Your Vouchers</h3>
                <p className="text-sm text-white/80">
                  Redeem your rewards and offers
                </p>
              </div>
            </button>
          </div>

        </div>

        {/* Right Section */}
        <div className="w-full md:w-1/2 bg-white/10 backdrop-blur-md p-10 rounded-2xl shadow-lg text-center -mt-16">
          <div className="flex justify-center mb-4">
            <Grid className="w-12 h-12 text-white/80" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-white/90">Your Financial Hub</h2>
          <p className="text-white/70 mb-6">
            Access comprehensive insights, track spending patterns, and manage
            all your financial activities in one place.
          </p>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-white text-[#18B0C4] font-semibold px-8 py-3 rounded-lg shadow-md hover:bg-gray-100 transition"
          >
            See Your Dashboard
          </button>

          {/* NEW Button: Loan Eligibility */}
          <div className="mt-6">
            <button
              onClick={() => navigate("/loan_eligibility")}
              className="bg-white text-[#18B0C4] font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-gray-100 transition"
            >
              Loan Eligibility
            </button>
          </div>

          <div className="flex justify-around mt-8 text-white/80 text-sm">
            <div>
              <p className="font-semibold text-white">24/7</p>
              <p>Support</p>
            </div>
            <div>
              <p className="font-semibold text-white">100%</p>
              <p>Secure</p>
            </div>
            <div>
              <p className="font-semibold text-white">Instant</p>
              <p>Updates</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetStarted;
