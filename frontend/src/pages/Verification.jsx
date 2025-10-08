// src/pages/Verification.jsx
import React from "react";

const Verification = () => {
  const thisMonthStats = [
    { type: "Electricity", month: "October", status: "Verified", score: 60 },
    { type: "Water", month: "October", status: "Pending", score: 50 },
    { type: "Gas", month: "October", status: "Rejected", score: 40 },
  ];

  const pastMonthStats = [
    { type: "Electricity", month: "September", status: "Verified", score: 55 },
    { type: "Water", month: "September", status: "Verified", score: 45 },
    { type: "Gas", month: "September", status: "Pending", score: 35 },
  ];

  const getStatusColor = (status) => {
    if (status === "Verified") return "text-green-600";
    if (status === "Pending") return "text-yellow-600";
    if (status === "Rejected") return "text-red-600";
    return "text-gray-600";
  };

  const renderTable = (stats) => (
    <table className="w-full text-left border-collapse mb-6">
      <thead>
        <tr className="bg-gray-100">
          <th className="px-4 py-2 border">Type of Bill</th>
          <th className="px-4 py-2 border">Month</th>
          <th className="px-4 py-2 border">Status</th>
          <th className="px-4 py-2 border">Score</th>
        </tr>
      </thead>
      <tbody>
        {stats.map((stat, idx) => (
          <tr key={idx}>
            <td className="px-4 py-2 border">{stat.type}</td>
            <td className="px-4 py-2 border">{stat.month}</td>
            <td className={`px-4 py-2 border font-semibold ${getStatusColor(stat.status)}`}>
              {stat.status}
            </td>
            <td className="px-4 py-2 border font-bold">{stat.score}</td>
          </tr>
        ))}
        <tr className="font-bold">
          <td className="px-4 py-2 border" colSpan={3}>Total Score</td>
          <td className="px-4 py-2 border">{stats.reduce((a, b) => a + b.score, 0)}</td>
        </tr>
      </tbody>
    </table>
  );

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h2 className="text-xl font-semibold mb-4 border-l-4 border-blue-600 pl-2">
        This Month
      </h2>
      {renderTable(thisMonthStats)}

      <h2 className="text-xl font-semibold mb-4 border-l-4 border-blue-600 pl-2 mt-8">
        Past Months
      </h2>
      {renderTable(pastMonthStats)}
    </div>
  );
};

export default Verification;

