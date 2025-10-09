// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { ArrowLeftCircleIcon } from "@heroicons/react/24/solid"; // heroicons for arrow icons

// const PaymentDetails = () => {
//   const navigate = useNavigate();

//   // Sample payment data (you can replace this with real API data)
//   const payments = [
//     { id: 1, name: "Aditi Maity", amount: 80, time: "14 hours ago" },
//     { id: 2, name: "Aditi Maity", amount: 80, time: "14 hours ago" },
//     { id: 3, name: "Aditi Maity", amount: 80, time: "14 hours ago" },
//     { id: 4, name: "Aditi Maity", amount: 80, time: "14 hours ago" },
//   ];

//   return (
//     <div className="h-screen w-screen bg-gradient-to-br from-cyan-700 to-green-800 text-white flex flex-col items-center p-8 font-sans">
//       {/* Header */}
//       <div className="w-full flex justify-between items-center mb-8">
//         <h1 className="text-3xl font-semibold">CreditSeva</h1>
//         <button
//           onClick={() => navigate("/get-started")}
//           className="bg-gray-100 text-gray-900 px-4 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
//         >
//           Back
//         </button>
//       </div>

//       {/* Title */}
//       <h2 className="text-xl font-semibold bg-white text-gray-900 px-5 py-2 rounded-lg shadow mb-6">
//         Payment History
//       </h2>

//       {/* Main Content */}
//       <div className="flex justify-center items-start space-x-10 w-full max-w-6xl">
//         {/* Left: Payment List */}
//         <div className="bg-white bg-opacity-20 rounded-lg p-6 w-[380px]">
//           {payments.map((payment) => (
//             <div
//               key={payment.id}
//               className="flex items-center justify-between border-b border-white border-opacity-30 py-3"
//             >
//               <div className="flex items-center space-x-3">
//                 <ArrowLeftCircleIcon className="w-8 h-8 text-white" />
//                 <div>
//                   <p className="text-sm">
//                     Received from{" "}
//                     <span className="font-semibold text-white">
//                       {payment.name}
//                     </span>
//                   </p>
//                   <p className="text-xs text-gray-200">{payment.time}</p>
//                 </div>
//               </div>
//               <div className="text-right">
//                 <p className="text-sm font-medium">${payment.amount}</p>
//                 <p className="text-xs text-gray-200">Credited to</p>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Right: Buttons */}
//         <div className="flex flex-col space-y-8">
//           <button onClick={() => navigate("/payment")} className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56">
//             Make a Payment
//           </button>
//           <button className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56">
//             Frequency Count
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentDetails;


// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import { ArrowLeftCircleIcon } from "@heroicons/react/24/solid";

// const PaymentDetails = () => {
//   const navigate = useNavigate();
//   const [payments, setPayments] = useState([]);

//   useEffect(() => {
//     const fetchPayments = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/get_payments");
//         setPayments(res.data);
//       } catch (err) {
//         console.error("Error fetching payments:", err);
//       }
//     };

//     fetchPayments();
//   }, []);

//   return (
//     <div className="h-screen w-screen bg-gradient-to-br from-cyan-700 to-green-800 text-white flex flex-col items-center p-8 font-sans">
//       {/* Header */}
//       <div className="w-full flex justify-between items-center mb-8">
//         <h1 className="text-3xl font-semibold">CreditSeva</h1>
//         <button
//           onClick={() => navigate("/get-started")}
//           className="bg-gray-100 text-gray-900 px-4 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
//         >
//           Back
//         </button>
//       </div>

//       {/* Title */}
//       <h2 className="text-xl font-semibold bg-white text-gray-900 px-5 py-2 rounded-lg shadow mb-6">
//         Payment History
//       </h2>

//       {/* Main Content */}
//       <div className="flex justify-center items-start space-x-10 w-full max-w-6xl">
//         {/* Left: Payment List */}
//         <div className="bg-white bg-opacity-20 rounded-lg p-6 w-[380px]">
//           {payments.length === 0 ? (
//             <p>No payments found.</p>
//           ) : (
//             payments.map((payment) => (
//               <div
//                 key={payment._id}
//                 className="flex items-center justify-between border-b border-white border-opacity-30 py-3"
//               >
//                 <div className="flex items-center space-x-3">
//                   <ArrowLeftCircleIcon className="w-8 h-8 text-white" />
//                   <div>
//                     <p className="text-sm">
//                       Received from{" "}
//                       <span className="font-semibold text-white">
//                         {payment.name}
//                       </span>
//                     </p>
//                     <p className="text-xs text-gray-200">
//                       {new Date(payment.time).toLocaleString()}
//                     </p>
//                   </div>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-sm font-medium">${payment.amount}</p>
//                   <p className="text-xs text-gray-200">Credited to</p>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>

//         {/* Right: Buttons */}
//         <div className="flex flex-col space-y-8">
//           <button
//             onClick={() => navigate("/payment")}
//             className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56"
//           >
//             Make a Payment
//           </button>
//           <button className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56">
//             Frequency Count
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentDetails;



// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import { ArrowLeftCircleIcon, ChartBarIcon } from "@heroicons/react/24/solid";

// const PaymentDetails = () => {
//   const navigate = useNavigate();
//   const [payments, setPayments] = useState([]);

//   useEffect(() => {
//     const fetchPayments = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/get_payments");
//         setPayments(res.data);
//       } catch (err) {
//         console.error("Error fetching payments:", err);
//       }
//     };

//     fetchPayments();
//   }, []);

//   return (
//     <div className="h-screen w-screen bg-gradient-to-br from-cyan-700 to-green-800 text-white flex flex-col items-center p-8 font-sans relative">
//       {/* Header */}
//       <div className="w-full flex justify-between items-center mb-8">
//         <h1 className="text-3xl font-semibold">CreditSeva</h1>
//         <button
//           onClick={() => navigate("/get-started")}
//           className="bg-gray-100 text-gray-900 px-4 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
//         >
//           Back
//         </button>
//       </div>

//       {/* Title */}
//       <h2 className="text-xl font-semibold bg-white text-gray-900 px-5 py-2 rounded-lg shadow mb-6">
//         Payment History
//       </h2>

//       {/* Main Content */}
//       <div className="flex justify-center items-start space-x-10 w-full max-w-6xl">
//         {/* Left: Payment List */}
//         <div className="bg-white bg-opacity-20 rounded-lg p-6 w-[380px] max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
//           {payments.length === 0 ? (
//             <p>No payments found.</p>
//           ) : (
//             payments.map((payment) => (
//               <div
//                 key={payment._id}
//                 className="flex items-center justify-between border-b border-white border-opacity-30 py-3"
//               >
//                 <div className="flex items-center space-x-3">
//                   <ArrowLeftCircleIcon className="w-8 h-8 text-white" />
//                   <div>
//                     <p className="text-sm">
//                       Received from{" "}
//                       <span className="font-semibold text-white">
//                         {payment.name}
//                       </span>
//                     </p>
//                     <p className="text-xs text-gray-200">
//                       {new Date(payment.time).toLocaleString()}
//                     </p>
//                   </div>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-sm font-medium">${payment.amount}</p>
//                   <p className="text-xs text-gray-200">Credited to</p>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>

//         {/* Right: Buttons */}
//         <div className="flex flex-col space-y-8">
//           <button
//             onClick={() => navigate("/payment")}
//             className="bg-green-800 bg-opacity-50 border border-green-300 px-8 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56"
//           >
//             Make a Payment
//           </button>
//           <button
//             onClick={() => navigate("/frequency")}
//             className="flex items-center justify-center bg-green-800 bg-opacity-50 border border-green-300 px-6 py-3 rounded-md hover:bg-green-700 transition text-white font-medium w-56 space-x-2"
//           >
//             <ChartBarIcon className="w-5 h-5" />
//             <span>Frequency Count</span>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentDetails;







import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeftCircleIcon, ChartBarIcon } from "@heroicons/react/24/solid";

const PaymentDetails = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_payments");
        setPayments(res.data);
      } catch (err) {
        console.error("Error fetching payments:", err);
      }
    };

    fetchPayments();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-700 to-green-800 text-white p-8 font-sans">
      {/* Header: CreditSeva + Back */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold">CreditSeva</h1>
        <button
          onClick={() => navigate(-1)} // go back to previous page
          className="bg-white text-green-800 px-4 py-2 rounded-md shadow hover:bg-gray-200 transition font-medium"
        >
          Back
        </button>
      </div>

      {/* Payment List Container */}
      <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl shadow-2xl w-full max-w-5xl mx-auto p-8 flex flex-col">
        <h2 className="text-2xl font-semibold text-green-800 mb-6 text-center bg-white px-10 py-5 rounded-xl shadow">
          Payment History
        </h2>

        <div className="bg-white bg-opacity-15 rounded-2xl w-full max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
          {payments.length === 0 ? (
            <p className="text-center text-white py-4">No payments found.</p>
          ) : (
            payments.map((payment) => (
              <div
                key={payment._id}
                className="flex items-center justify-between border-b border-white border-opacity-20 py-4 px-6 hover:bg-white hover:bg-opacity-10 transition"
              >
                <div className="flex items-center space-x-4">
                  <ArrowLeftCircleIcon className="w-8 h-8 text-white" />
                  <div>
                    <p className="text-lg font-medium text-white">
                      Received from <span className="font-semibold">{payment.name}</span>
                    </p>
                    <p className="text-xs text-gray-200">
                      {new Date(payment.time).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-white">${payment.amount}</p>
                  <p className="text-xs text-gray-200">Credited to</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Buttons */}
        <div className="flex justify-center space-x-8 mt-6">
          <button
            onClick={() => navigate("/payment")}
            className="flex items-center justify-center bg-white text-green-800 px-8 py-3 rounded-xl shadow hover:bg-gray-200 transition font-semibold"
          >
            Make a Payment
          </button>
          <button
            onClick={() => navigate("/frequency")}
            className="flex items-center justify-center bg-white text-green-800 px-8 py-3 rounded-xl shadow hover:bg-gray-200 transition font-semibold space-x-2"
          >
            <ChartBarIcon className="w-5 h-5" />
            <span>Frequency Count</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;
