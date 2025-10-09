import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";

const Recharge = () => {
  const navigate = useNavigate();
  const [recharges, setRecharges] = useState([]);
  const [consistency, setConsistency] = useState("");

  // Fetch recharge SMS from Firestore
  useEffect(() => {
    const fetchRecharges = async () => {
      try {
        const smsRef = collection(db, "users", "testUser123", "sms");
        const snapshot = await getDocs(smsRef);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // Sort by date (newest first)
        const sorted = data.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );

        setRecharges(sorted);
        analyzeConsistency(sorted);
      } catch (error) {
        console.error("Error fetching recharge data:", error);
      }
    };

    fetchRecharges();
  }, []);

  // Check if recharge happens in fixed intervals
  const analyzeConsistency = (records) => {
    if (records.length < 2) {
      setConsistency("Not enough data to analyze.");
      return;
    }

    const intervals = [];
    for (let i = 1; i < records.length; i++) {
      const date1 = new Date(records[i - 1].date);
      const date2 = new Date(records[i].date);
      const diffDays = Math.abs(date1 - date2) / (1000 * 60 * 60 * 24);
      intervals.push(diffDays);
    }

    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variation = intervals.map((d) => Math.abs(d - avg));
    const consistent =
      variation.every((v) => v < 2) && avg < 35 && avg > 5 // 1-week to 1-month recharges

    setConsistency(
      consistent
        ? "✅ Your recharges are consistent."
        : "⚠️ Recharge pattern is irregular."
    );
  };

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-cyan-700 to-green-800 text-white p-8 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold">📱 Recharge History</h1>
        <button
          onClick={() => navigate("/get-started")}
          className="bg-gray-100 text-gray-900 px-4 py-2 rounded-md hover:bg-gray-200 transition font-medium"
        >
          Back
        </button>
      </div>

      {/* Consistency Result */}
      <div className="mb-6 text-lg font-medium bg-white text-gray-900 px-5 py-3 rounded-lg shadow w-fit">
        {consistency || "Analyzing consistency..."}
      </div>

      {/* Recharge History */}
      <div className="bg-white bg-opacity-20 rounded-lg p-6 max-w-4xl mx-auto shadow-lg max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
        {recharges.length === 0 ? (
          <p>No recharge data found.</p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-300 text-gray-200">
                <th className="py-2 px-3">Title</th>
                <th className="py-2 px-3">Message</th>
                <th className="py-2 px-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {recharges.map((rec) => (
                <tr
                  key={rec.id}
                  className="border-b border-gray-400 hover:bg-white hover:bg-opacity-10 transition"
                >
                  <td className="py-2 px-3">{rec.title}</td>
                  <td className="py-2 px-3">{rec.body}</td>
                  <td className="py-2 px-3">{rec.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Recharge;
