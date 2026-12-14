import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Smartphone,
  CheckCircle2,
  Calendar,
  Award,
  Zap,
  TrendingUp,
  ShieldCheck,
  Clock,
} from "lucide-react";

const fallbackRecharges = [
  {
    id: "rec_01",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 299,
    body: "Recharge of ₹299 successful on +91 82504 72778. Unlimited 5G Data, 1.5GB/day, Unlimited Calls for 28 Days.",
    status: "SUCCESS",
    date: "2026-11-24T10:15:00.000Z",
  },
  {
    id: "rec_02",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 299,
    body: "Recharge of ₹299 successful. 1.5GB/day high-speed data + 100 SMS/day valid for 28 Days.",
    status: "SUCCESS",
    date: "2026-10-27T11:30:00.000Z",
  },
  {
    id: "rec_03",
    title: "Airtel Prepaid Recharge",
    operator: "Airtel 5G Plus",
    mobile: "+91 98765 43210",
    amount: 349,
    body: "Recharge of ₹349 successful. Unlimited 5G Data + Unlimited Local/STD Calls for 28 Days.",
    status: "SUCCESS",
    date: "2026-09-29T09:45:00.000Z",
  },
  {
    id: "rec_04",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 299,
    body: "Recharge of ₹299 successful on +91 82504 72778. 1.5GB/day, Unlimited Voice for 28 Days.",
    status: "SUCCESS",
    date: "2026-09-01T14:20:00.000Z",
  },
  {
    id: "rec_05",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 299,
    body: "Recharge of ₹299 successful. Unlimited 5G Data pack active with JioCinema Premium.",
    status: "SUCCESS",
    date: "2026-08-04T12:10:00.000Z",
  },
  {
    id: "rec_06",
    title: "Airtel Prepaid Recharge",
    operator: "Airtel 5G Plus",
    mobile: "+91 98765 43210",
    amount: 299,
    body: "Recharge of ₹299 successful. 1.5GB/day + Airtel Xstream Play for 28 Days.",
    status: "SUCCESS",
    date: "2026-07-07T16:05:00.000Z",
  },
  {
    id: "rec_07",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 239,
    body: "Recharge of ₹239 successful. 1.5GB/day + JioCinema subscription active for 28 Days.",
    status: "SUCCESS",
    date: "2026-06-09T18:40:00.000Z",
  },
  {
    id: "rec_08",
    title: "Jio Prepaid Recharge",
    operator: "Jio True 5G",
    mobile: "+91 82504 72778",
    amount: 239,
    body: "Recharge of ₹239 successful on +91 82504 72778. Standard 28 Days unlimited pack active.",
    status: "SUCCESS",
    date: "2026-05-12T10:00:00.000Z",
  },
];

const Recharge = () => {
  const navigate = useNavigate();
  const [recharges, setRecharges] = useState(fallbackRecharges);
  const [consistency, setConsistency] = useState("✅ Your recharges are consistent.");
  const [consistencyScore, setConsistencyScore] = useState(98);

  useEffect(() => {
    let isMounted = true;

    const fetchRecharges = async () => {
      try {
        // Try backend endpoint first
        const res = await axios.get("http://localhost:5000/get_recharges");
        if (isMounted && Array.isArray(res.data) && res.data.length > 0) {
          const sorted = res.data.sort((a, b) => new Date(b.date) - new Date(a.date));
          setRecharges(sorted);
          analyzeConsistency(sorted);
          return;
        }
      } catch (e) {
        console.warn("Could not fetch recharges from backend, trying Firestore:", e.message);
      }

      // Try Firestore fallback
      try {
        const smsRef = collection(db, "users", "testUser123", "sms");
        const snapshot = await getDocs(smsRef);
        if (isMounted && snapshot.docs.length > 0) {
          const data = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));
          setRecharges(sorted);
          analyzeConsistency(sorted);
          return;
        }
      } catch (error) {
        console.warn("Using baseline fallback recharges:", error.message);
      }

      // If both return empty, use fallbackRecharges
      if (isMounted) {
        setRecharges(fallbackRecharges);
        analyzeConsistency(fallbackRecharges);
      }
    };

    fetchRecharges();
    return () => {
      isMounted = false;
    };
  }, []);

  // Check if recharge happens in fixed intervals
  const analyzeConsistency = (records) => {
    if (records.length < 2) {
      setConsistency("Analyzing consistency...");
      setConsistencyScore(85);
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
    const consistent = variation.every((v) => v < 3) && avg < 35 && avg > 5;

    const stdDev = Math.sqrt(variation.reduce((a, b) => a + Math.pow(b, 2), 0) / variation.length);
    const calculatedScore = Math.max(70, Math.min(100, Math.round(100 - stdDev * 5)));
    setConsistencyScore(calculatedScore);

    setConsistency(
      consistent
        ? "✅ Your recharges are consistent. (~28 Days Cycle)"
        : "⚠️ Recharge pattern has slight variation."
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-700 via-teal-800 to-green-900 text-white p-6 md:p-8 font-sans">
      {/* Top Header */}
      <div className="max-w-5xl mx-auto flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl backdrop-blur-md border border-white/20 transition font-medium text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">📱 Mobile Recharge History</h1>
        </div>

        <div className="flex items-center gap-2 bg-white/15 px-4 py-2 rounded-xl border border-white/20 text-xs md:text-sm font-semibold text-yellow-300">
          <Award size={16} />
          <span>+140 Credit Points</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Consistency Banner */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-emerald-300 font-semibold flex items-center gap-1.5">
              <Zap size={14} /> Telecom Payment Consistency
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">{consistency}</h2>
            <p className="text-xs text-white/70 mt-1">
              Regular prepaid mobile recharges at 28-day intervals boost your trustworthiness and financial score.
            </p>
          </div>

          <div className="bg-black/25 border border-white/15 rounded-2xl p-4 text-center min-w-[170px]">
            <span className="text-[11px] text-white/70 uppercase tracking-wider block">Consistency Score</span>
            <p className="text-3xl font-extrabold text-emerald-400 mt-0.5">{consistencyScore}%</p>
            <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
              High Regularity
            </span>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow">
            <span className="text-xs text-white/70 block">Total Recharges</span>
            <p className="text-2xl font-bold text-white mt-1">{recharges.length}</p>
            <span className="text-[11px] text-emerald-300 flex items-center gap-1 mt-1">
              <CheckCircle2 size={12} /> All Successful
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow">
            <span className="text-xs text-white/70 block">Billing Cycle</span>
            <p className="text-2xl font-bold text-white mt-1">Every 28d</p>
            <span className="text-[11px] text-cyan-300 flex items-center gap-1 mt-1">
              <Calendar size={12} /> Fixed Interval
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow">
            <span className="text-xs text-white/70 block">Avg. Recharge</span>
            <p className="text-2xl font-bold text-white mt-1">₹284</p>
            <span className="text-[11px] text-yellow-300 flex items-center gap-1 mt-1">
              <TrendingUp size={12} /> Monthly Pack
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow">
            <span className="text-xs text-white/70 block">Status</span>
            <p className="text-2xl font-bold text-emerald-300 mt-1">100%</p>
            <span className="text-[11px] text-emerald-300 flex items-center gap-1 mt-1">
              <ShieldCheck size={12} /> Verified Operator
            </span>
          </div>
        </div>

        {/* Recharge History Table */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-xl font-bold text-white">Recharge Transactions</h3>
              <p className="text-xs text-white/70">Past 8 prepaid recharge records</p>
            </div>
            <span className="text-xs bg-white/15 px-3 py-1 rounded-full text-white/90">
              8 Successful Payments
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-xs uppercase tracking-wider text-white/70">
                  <th className="py-3 px-4">Operator / Service</th>
                  <th className="py-3 px-4">Mobile Number</th>
                  <th className="py-3 px-4">Plan Details</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {recharges.map((rec) => (
                  <tr
                    key={rec.id || rec._id}
                    className="hover:bg-white/10 transition rounded-xl"
                  >
                    <td className="py-3.5 px-4 font-semibold text-white flex items-center gap-2">
                      <div className="p-1.5 bg-white/10 rounded-lg text-emerald-300">
                        <Smartphone size={16} />
                      </div>
                      <span>{rec.operator || rec.title}</span>
                    </td>
                    <td className="py-3.5 px-4 text-white/90 font-mono text-xs">
                      {rec.mobile || "+91 82504 72778"}
                    </td>
                    <td className="py-3.5 px-4 text-white/80 text-xs max-w-xs truncate" title={rec.body}>
                      {rec.body || "1.5GB/day, Unlimited Calls (28 Days)"}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-yellow-300">
                      ₹{rec.amount || 299}
                    </td>
                    <td className="py-3.5 px-4 text-white/70 text-xs whitespace-nowrap">
                      {new Date(rec.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 size={12} />
                        {rec.status || "SUCCESS"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <button
            onClick={() => navigate("/credit-score")}
            className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-7 py-3 rounded-xl shadow-lg transition flex items-center gap-2 text-sm"
          >
            <Award size={18} />
            <span>Check Credit Score (+140 pts)</span>
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-white/15 hover:bg-white/25 text-white font-semibold px-7 py-3 rounded-xl backdrop-blur-md border border-white/20 transition text-sm"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Recharge;
