// import React, { useState } from "react";
// import axios from "axios";

// const Payment = () => {
//   const [amount, setAmount] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handlePayment = async () => {
//     if (!amount || amount <= 0) {
//       alert("Enter a valid amount");
//       return;
//     }
//     try {
//       setLoading(true);
//       const res = await axios.post("http://localhost:5000/create_order", {
//         amount: parseInt(amount),
//       });

//       // Redirect to PhonePe Checkout page
//       window.location.href = res.data.checkoutPageUrl;
//     } catch (err) {
//       console.error(err);
//       alert("Payment initiation failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800 flex flex-col justify-center items-center text-white">
//       <h1 className="text-4xl font-bold mb-6">Make Payment</h1>
//       <input
//         type="number"
//         value={amount}
//         onChange={(e) => setAmount(e.target.value)}
//         placeholder="Enter amount"
//         className="p-3 rounded-lg text-black mb-4 w-64"
//       />
//       <button
//         onClick={handlePayment}
//         className="bg-white text-cyan-700 font-semibold py-3 px-8 rounded-lg hover:bg-cyan-100 transition"
//         disabled={loading}
//       >
//         {loading ? "Processing..." : "Pay with PhonePe"}
//       </button>
//     </div>
//   );
// };

// export default Payment;


import React, { useState } from "react";
import axios from "axios";

const Payment = () => {
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!amount || amount <= 0 || !name) {
      alert("Enter a valid name and amount");
      return;
    }

    try {
      setLoading(true);

      // ✅ Only one call needed — your backend will save it in MongoDB automatically
      const res = await axios.post("http://localhost:5000/create_order", {
        name,
        amount: parseInt(amount),
      });

      // Redirect to PhonePe checkout page
      window.location.href = res.data.checkoutPageUrl;
    } catch (err) {
      console.error("❌ Payment initiation failed:", err);
      alert("Payment initiation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800 flex flex-col justify-center items-center text-white">
      <h1 className="text-4xl font-bold mb-6">Make Payment</h1>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your name"
        className="p-3 rounded-lg text-black mb-3 w-64"
      />

      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="Enter amount"
        className="p-3 rounded-lg text-black mb-4 w-64"
      />

      <button
        onClick={handlePayment}
        className="bg-white text-cyan-700 font-semibold py-3 px-8 rounded-lg hover:bg-cyan-100 transition"
        disabled={loading}
      >
        {loading ? "Processing..." : "Pay with PhonePe"}
      </button>
    </div>
  );
};

export default Payment;
