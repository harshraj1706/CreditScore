// src/pages/Bill.jsx
import React, { useState } from "react";
import { useEffect } from "react";
import Verification from "./Verification";

const Bill = () => {
  // --- State for bills upload ---
  const [bills, setBills] = useState({
    electricity: { date: "", file: null },
    water: { date: "", file: null },
    gas: { date: "", file: null },
  });

  // --- State for monthly stats ---
  const [stats, setStats] = useState(null);

  // --- Fetch monthly stats from backend ---
  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/bill_stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("❌ Error fetching stats:", err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // --- Handlers for file/date upload ---
  const handleFileChange = (type, e) => {
    setBills({ ...bills, [type]: { ...bills[type], file: e.target.files[0] } });
  };

  const handleDateChange = (type, e) => {
    setBills({ ...bills, [type]: { ...bills[type], date: e.target.value } });
  };

  const uploadBill = async (type) => {
    const bill = bills[type];
    if (!bill.file || !bill.date) {
      alert("Please select file and date!");
      return;
    }
    const formData = new FormData();
    formData.append("file", bill.file);
    formData.append("type", type);
    formData.append("date", bill.date);

    try {
      const res = await fetch("http://localhost:5000/upload_bill", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      alert("✅ Bill uploaded successfully!");
      console.log("Uploaded bill:", data);
      await fetchStats();
      // Clear uploaded bill form
      setBills((prev) => ({
        ...prev,
        [type]: { date: "", file: null },
      }));
    } catch (err) {
      console.error("❌ Upload error:", err);
      alert("Upload failed! Check console for details.");
    }
  };

  // --- Bill types ---
  const billTypes = [
    { key: "electricity", label: "Bijli ⚡" },
    { key: "water", label: "Pani 💧" },
    { key: "gas", label: "Gas 🔥" },
  ];


 return (
  <div className="min-h-screen p-10 bg-gray-50 font-sans">
    <h1 className="text-3xl font-bold text-center text-green-600 mb-2">
      Bill Upload & Verification
    </h1>
    <p className="text-center text-gray-600 mb-10">
      Upload your utility bills and track verification status
    </p>

    {/* --- Monthly Stats Section --- */}
    {/* --- Monthly Stats Section --- */}
<div className="bg-white rounded-xl shadow p-6 mb-10 max-w-4xl mx-auto">
  <h2 className="text-xl font-semibold text-green-700 mb-4 text-center">
    📊 Monthly Bill Upload Summary
  </h2>

  {!stats ? (
    <p className="text-center text-gray-500">Loading stats...</p>
  ) : (
    <div className="space-y-8">
      {/* This Month */}
      <div>
        <h3 className="font-bold text-lg text-green-700 mb-3 text-center">
          This Month ({stats.thisMonth?.[0]?.month || "—"})
        </h3>
        {stats.thisMonth.length === 0 ? (
          <p className="text-center text-gray-500">No bills uploaded yet.</p>
        ) : (
          <table className="w-full border border-gray-200 text-center">
            <thead className="bg-green-100">
              <tr>
                <th className="p-2 border">Type of Bill</th>
                <th className="p-2 border">Month</th>
                <th className="p-2 border">Status</th>
                <th className="p-2 border">Score</th>
              </tr>
            </thead>
            <tbody>
              {stats.thisMonth.map((bill, i) => (
                <tr key={i}>
                  <td className="p-2 border capitalize">{bill.type}</td>
                  <td className="p-2 border">{bill.month}</td>
                  <td className="p-2 border text-gray-500">{bill.status || "—"}</td>
                  <td className="p-2 border text-gray-500">{bill.score || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Last Month */}
      <div>
        <h3 className="font-bold text-lg text-blue-700 mb-3 text-center">
          Last Month ({stats.lastMonth?.[0]?.month || "—"})
        </h3>
        {stats.lastMonth.length === 0 ? (
          <p className="text-center text-gray-500">No bills uploaded last month.</p>
        ) : (
          <table className="w-full border border-gray-200 text-center">
            <thead className="bg-blue-100">
              <tr>
                <th className="p-2 border">Type of Bill</th>
                <th className="p-2 border">Month</th>
                <th className="p-2 border">Status</th>
                <th className="p-2 border">Score</th>
              </tr>
            </thead>
            <tbody>
              {stats.lastMonth.map((bill, i) => (
                <tr key={i}>
                  <td className="p-2 border capitalize">{bill.type}</td>
                  <td className="p-2 border">{bill.month}</td>
                  <td className="p-2 border text-gray-500">{bill.status || "—"}</td>
                  <td className="p-2 border text-gray-500">{bill.score || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )}
</div>

    {/* --- Upload Section --- */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      {billTypes.map((bill) => (
        <div
          key={bill.key}
          className="bg-white p-6 rounded-xl shadow flex flex-col items-center"
        >
          <div className="text-3xl mb-3">{bill.label.split(" ")[1]}</div>
          <h2 className="font-semibold mb-3">{bill.label.split(" ")[0]}</h2>
          <input
            type="file"
            onChange={(e) => handleFileChange(bill.key, e)}
            className="mb-3"
          />
          <input
            type="date"
            value={bills[bill.key].date}
            onChange={(e) => handleDateChange(bill.key, e)}
            className="border border-gray-300 rounded px-3 py-2 w-full"
          />
          <button
            onClick={() => uploadBill(bill.key)}
            className="mt-4 bg-green-600 text-white px-5 py-2 rounded hover:bg-green-500 transition"
          >
            Upload Bill
          </button>
        </div>
      ))}
    </div>

    {/* Verification Component */}
    <Verification />
  </div>
);

};

export default Bill;
