import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Frequency = () => {
  const navigate = useNavigate();
  const [frequency, setFrequency] = useState(null);

  useEffect(() => {
    const fetchFrequency = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_payment_frequency");
        setFrequency(res.data);
      } catch (err) {
        console.error("Error fetching frequency:", err);
      }
    };

    fetchFrequency();
  }, []);

  if (!frequency) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-cyan-700 to-green-800 text-white">
        <p>Loading frequency data...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-green-700 to-emerald-800 text-white flex flex-col items-center justify-center font-sans">
      <h2 className="text-3xl font-semibold mb-6">📊 Payment Frequency</h2>
      <div className="bg-white text-gray-900 rounded-lg shadow-lg p-8 w-[380px] text-center">
        <p className="text-lg">
          Today: <span className="font-bold text-green-700">{frequency.daily}</span>
        </p>
        <p className="text-lg">
          This Week: <span className="font-bold text-green-700">{frequency.weekly}</span>
        </p>
        <p className="text-lg">
          This Month: <span className="font-bold text-green-700">{frequency.monthly}</span>
        </p>
        <hr className="my-3" />
        <p className="text-sm text-gray-600">
          Total Payments: <span className="font-semibold">{frequency.total}</span>
        </p>
      </div>

      <button
        onClick={() => navigate("/")}
        className="mt-6 bg-green-700 text-white px-5 py-2 rounded-md hover:bg-green-800 transition"
      >
        Back
      </button>
    </div>
  );
};

export default Frequency;

