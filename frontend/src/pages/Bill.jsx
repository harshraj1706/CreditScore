// src/pages/Bill.jsx
import React, { useState } from "react";
import Verification from "./Verification";

const Bill = () => {
  const [bills, setBills] = useState({
    electricity: { date: "", file: null },
    water: { date: "", file: null },
    gas: { date: "", file: null },
  });

  const handleFileChange = (type, e) => {
    setBills({ ...bills, [type]: { ...bills[type], file: e.target.files[0] } });
  };

  const handleDateChange = (type, e) => {
    setBills({ ...bills, [type]: { ...bills[type], date: e.target.value } });
  };

  const uploadBill = (type) => {
    if (!bills[type].file || !bills[type].date) {
      alert("Please select file and date!");
      return;
    }
    console.log("Uploading", type, bills[type]);
    // TODO: Upload to Firebase
  };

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

      {/* Upload Section */}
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
