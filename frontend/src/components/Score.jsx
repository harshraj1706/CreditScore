// import React, { useEffect, useState } from "react";
// import { collection, getDocs } from "firebase/firestore";
// import { db } from "../firebase";
// import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

// const Score = () => {
//   const [weeklyData, setWeeklyData] = useState([]);
//   const [consistencyScore, setConsistencyScore] = useState(null);

//   // Fetch recharge SMS from Firestore
//   useEffect(() => {
//     const fetchRecharges = async () => {
//       try {
//         const smsRef = collection(db, "users", "testUser123", "sms");
//         const snapshot = await getDocs(smsRef);
//         const data = snapshot.docs.map((doc) => ({
//           id: doc.id,
//           ...doc.data(),
//         }));

//         const sorted = data.sort((a, b) => new Date(a.date) - new Date(b.date));
//         generateWeeklyStats(sorted);
//       } catch (error) {
//         console.error("Error fetching recharge data:", error);
//       }
//     };

//     fetchRecharges();
//   }, []);

//   // Group recharges by week
//   const generateWeeklyStats = (records) => {
//     if (records.length === 0) return;

//     const weekMap = {};

//     records.forEach((rec) => {
//       const d = new Date(rec.date);
//       const week = getWeekNumber(d);
//       const key = `${d.getFullYear()}-W${week}`;
//       weekMap[key] = (weekMap[key] || 0) + 1;
//     });

//     const chartData = Object.entries(weekMap).map(([week, count]) => ({
//       week,
//       recharges: count,
//     }));

//     setWeeklyData(chartData);
//     calculateConsistency(chartData);
//   };

//   // Get ISO week number
//   const getWeekNumber = (date) => {
//     const oneJan = new Date(date.getFullYear(), 0, 1);
//     const numberOfDays = Math.floor((date - oneJan) / (24 * 60 * 60 * 1000));
//     return Math.ceil((numberOfDays + oneJan.getDay() + 1) / 7);
//   };

//   // Calculate consistency score (based on deviation in weekly counts)
//   const calculateConsistency = (data) => {
//     if (data.length < 2) {
//       setConsistencyScore("Not enough data to analyze");
//       return;
//     }

//     const counts = data.map((d) => d.recharges);
//     const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
//     const variance =
//       counts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / counts.length;
//     const stdDev = Math.sqrt(variance);

//     const score = Math.max(0, Math.round(100 - stdDev * 20)); // lower variation → higher score
//     setConsistencyScore(score);
//   };

//   return (
//     <div className="h-screen w-screen bg-gradient-to-br from-green-700 to-teal-900 text-white p-8 font-sans">
//       {/* Header */}
//       <h1 className="text-3xl font-semibold mb-6">📊 Weekly Recharge Overview</h1>

//       {/* Consistency Score */}
//       <div className="mb-6 bg-white text-gray-900 px-5 py-3 rounded-lg shadow-lg w-fit text-lg font-medium">
//         Consistency Score:{" "}
//         {consistencyScore !== null ? (
//           <span className="font-bold text-green-700">{consistencyScore}</span>
//         ) : (
//           "Analyzing..."
//         )}
//       </div>

//       {/* Chart */}
//       <div className="bg-white bg-opacity-20 p-6 rounded-xl shadow-lg max-w-4xl mx-auto">
//         {weeklyData.length === 0 ? (
//           <p className="text-center text-gray-200">No data available</p>
//         ) : (
//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart data={weeklyData}>
//               <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
//               <XAxis dataKey="week" tick={{ fill: "#fff" }} />
//               <YAxis tick={{ fill: "#fff" }} />
//               <Tooltip
//                 contentStyle={{ backgroundColor: "#1f2937", borderRadius: "8px" }}
//                 labelStyle={{ color: "#10b981" }}
//                 cursor={{ fill: "rgba(255,255,255,0.1)" }}
//               />
//               <Bar dataKey="recharges" fill="#34d399" radius={[8, 8, 0, 0]} />
//             </BarChart>
//           </ResponsiveContainer>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Score;


import React from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const Score = () => {
  const totalScore = 167;
  const maxScore = 200;
  const percentage = (totalScore / maxScore) * 100;

  const scoreData = [
    { title: "Recharge Points", value: 50, max: 50, icon: "📱" },
    { title: "UPI Points", value: 100, max: 100, icon: "💸" },
    { title: "Vouching Points", value: 17, max: 50, icon: "🤝" },
  ];

  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center justify-center">
      {/* Header */}
      <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">
        Your Credit Score
      </h2>

      {/* Circle Score */}
      <div className="w-40 h-40 mb-6">
        <CircularProgressbar
          value={percentage}
          text={`${totalScore}`}
          styles={buildStyles({
            textSize: "24px",
            textColor: "#16a34a",
            pathColor: "#16a34a",
            trailColor: "#e5e7eb",
            strokeLinecap: "round",
          })}
        />
        <p className="text-gray-500 text-sm text-center mt-2">
          out of {maxScore}
        </p>
      </div>

      {/* Performance Tags */}
      <p className="text-green-600 font-semibold mb-6">High Score</p>

      {/* Score Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {scoreData.map((item, index) => (
          <div
            key={index}
            className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100 hover:shadow-md transition"
          >
            <div className="text-3xl mb-2">{item.icon}</div>
            <h3 className="font-medium text-gray-700">{item.title}</h3>
            <p className="text-gray-600 mb-1">
              {item.value} / {item.max}
            </p>
            <div className="w-full bg-gray-200 h-2 rounded-full">
              <div
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${(item.value / item.max) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Score;
