import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const RechargeGraph = () => {
  const [weeklyData, setWeeklyData] = useState([]);
  const [consistencyScore, setConsistencyScore] = useState(null);

  useEffect(() => {
    const fetchRecharges = async () => {
      try {
        const smsRef = collection(db, "users", "testUser123", "sms");
        const snapshot = await getDocs(smsRef);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const sorted = data.sort((a, b) => new Date(a.date) - new Date(b.date));
        generateWeeklyStats(sorted);
      } catch (error) {
        console.error("Error fetching recharge data:", error);
      }
    };

    fetchRecharges();
  }, []);

  const generateWeeklyStats = (records) => {
    if (records.length === 0) return;

    const weekMap = {};

    records.forEach((rec) => {
      const d = new Date(rec.date);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      weekMap[key] = (weekMap[key] || 0) + 1;
    });

    const chartData = Object.entries(weekMap).map(([date, count]) => ({
      date,
      recharges: count,
    }));

    setWeeklyData(chartData);
    calculateConsistency(chartData);
  };

  const calculateConsistency = (data) => {
    if (data.length < 2) {
      setConsistencyScore("Not enough data to analyze");
      return;
    }

    const counts = data.map((d) => d.recharges);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance =
      counts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / counts.length;
    const stdDev = Math.sqrt(variance);

    const score = Math.max(0, Math.round(100 - stdDev * 20));
    setConsistencyScore(score);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Consistency Score */}
      <div className="mb-4 bg-gray-100 px-4 py-2 rounded-lg text-center font-medium text-gray-900">
        Consistency Score:{" "}
        {consistencyScore !== null ? (
          <span className="font-bold text-green-700">{consistencyScore}</span>
        ) : (
          "Analyzing..."
        )}
      </div>

      {/* Chart */}
      <div style={{ width: "100%", height: "100%" }}>
        {weeklyData.length === 0 ? (
          <p className="text-center text-gray-400">No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#000" }}
                angle={-45}
                textAnchor="end"
              />
              <YAxis tick={{ fill: "#000" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#fff", borderRadius: "8px" }}
                labelStyle={{ color: "#10b981" }}
                cursor={{ fill: "rgba(0,0,0,0.05)" }}
              />
              <Bar dataKey="recharges" fill="#34d399" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default RechargeGraph;
