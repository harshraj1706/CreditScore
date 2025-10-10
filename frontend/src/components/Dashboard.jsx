import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";
import RechargeGraph from "./RechargeGraph";

const Dashboard = () => {
  const navigate = useNavigate(); 
  const [frequency, setFrequency] = useState({
    daily: 0,
    weekly: 0,
    monthly: 0,
    total: 0,
  });
  const [rechargePoints, setRechargePoints] = useState(0);
  const [dailyStats, setDailyStats] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);

  // Recharge points calculation (200 max)
  const calculateRechargePoints = (monthlyRecharges) => {
    if (monthlyRecharges === 0) return 0;
    if (monthlyRecharges <= 2) return 50;
    if (monthlyRecharges <= 4) return 100;
    if (monthlyRecharges <= 7) return 150;
    return 200; // 8+ recharges
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const freqRes = await axios.get(
          "http://localhost:5000/get_payment_frequency"
        );
        setFrequency(freqRes.data);

        // calculate recharge points
        setRechargePoints(calculateRechargePoints(freqRes.data.monthly));

        const dailyRes = await axios.get(
          "http://localhost:5000/get_phonepe_daily_stats"
        );
        setDailyStats(dailyRes.data);

        const weeklyRes = await axios.get(
          "http://localhost:5000/get_phonepe_weekly_stats"
        );
        setWeeklyStats(weeklyRes.data.weeklyData);
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchData();
  }, []);

  // pieData with real recharge points
  const pieData = [
    { name: "Payment Frequency", value: 35, color: "#2563eb" },
    { name: "Bill Upload", value: 25, color: "#22c55e" },
    { name: "Vouchers", value: 20, color: "#a855f7" },
    { name: "Recharge", value: rechargePoints / 2, color: "#f59e0b" }, // scaled to 0-100%
  ];

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">CreditSeva</h1>
          <p className="text-gray-500">Dashboard Overview</p>
        </div>
        <button
            onClick={() => navigate("/credit-score")}
            className="bg-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition"
            >
            <p className="text-sm text-green-600">Credit Score</p>
            </button>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600">Total Transactions</p>
            <span>📊</span>
          </div>
          <p className="text-2xl font-semibold">{frequency.total}</p>
          <p className="text-sm text-green-500">+12.5% vs last month</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600">Today</p>
            <span>☀️</span>
          </div>
          <p className="text-2xl font-semibold">{frequency.daily}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600">This Week</p>
            <span>📅</span>
          </div>
          <p className="text-2xl font-semibold">{frequency.weekly}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600">This Month</p>
            <span>🗓️</span>
          </div>
          <p className="text-2xl font-semibold">{frequency.monthly}</p>
        </div>
      </div>

      {/* Line Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Daily Transactions (This Week)
          </h2>
          {dailyStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="transactions"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={true}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm">No daily data available.</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Weekly Growth/Decline
          </h2>
          {weeklyStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={true}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-sm">No weekly data available.</p>
          )}
        </div>
      </div>

      {/* Pie Chart & RechargeGraph Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Credit Score Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center w-full">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Credit Score Breakdown
          </h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label={(entry) => `${entry.name}: ${entry.value}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recharge Graph */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-center w-full">
          <div className="w-full h-64">
            <RechargeGraph />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
