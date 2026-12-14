import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import axios from "axios";
import { ArrowLeft, Award, CheckCircle, TrendingUp, ShieldCheck } from "lucide-react";

const CreditScore = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const passedScore = location.state?.score || 0;

  const [scores, setScores] = useState({
    totalScore: passedScore > 0 ? passedScore : 630,
    maxScore: 1000,
    rechargePoints: 140,
    rechargeMax: 200,
    paymentPoints: 100,
    paymentMax: 200,
    upiPoints: 160,
    upiMax: 200,
    vouchingPoints: 130,
    vouchingMax: 200,
    billPoints: 100,
    billMax: 200,
  });

  // Calculate total whenever score components change and save to localStorage
  useEffect(() => {
    const total =
      scores.rechargePoints +
      scores.paymentPoints +
      scores.upiPoints +
      scores.vouchingPoints +
      scores.billPoints;
    if (total !== scores.totalScore) {
      setScores((prev) => ({ ...prev, totalScore: total }));
    }
    localStorage.setItem("userCreditScore", total);
  }, [
    scores.rechargePoints,
    scores.paymentPoints,
    scores.upiPoints,
    scores.vouchingPoints,
    scores.billPoints,
  ]);

  // ---- 1. Fetch Primary Score from Backend ----
  useEffect(() => {
    const fetchUserScore = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_user_score");
        if (res.data && res.data.totalScore) {
          setScores((prev) => ({
            ...prev,
            ...res.data,
            rechargeMax: 200,
            paymentMax: 200,
            upiMax: 200,
            vouchingMax: 200,
            billMax: 200,
          }));
          localStorage.setItem("userCreditScore", res.data.totalScore);
        }
      } catch (err) {
        console.warn("Could not fetch /get_user_score directly, falling back to local calculation:", err.message);
      }
    };

    fetchUserScore();
  }, []);

  // ---- 2. Fetch Recharge Points from Firebase ----
  useEffect(() => {
    const fetchRechargePoints = async () => {
      try {
        const smsRef = collection(db, "users", "testUser123", "sms");
        const snapshot = await getDocs(smsRef);
        const count = snapshot.docs.length;

        let rechargePoints = 120;
        if (count === 0) rechargePoints = 120;
        else if (count <= 2) rechargePoints = 140;
        else if (count <= 4) rechargePoints = 160;
        else if (count <= 7) rechargePoints = 180;
        else rechargePoints = 200;

        setScores((prev) => ({ ...prev, rechargePoints }));
      } catch (err) {
        console.warn("Using baseline recharge points:", err.message);
      }
    };

    fetchRechargePoints();
  }, []);

  // ---- 3. Fetch Payment Points from backend ----
  useEffect(() => {
    const fetchPaymentPoints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_payments");
        const payments = res.data;

        const monthlyPayments = payments.filter((p) => {
          const d = new Date(p.time);
          const now = new Date();
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        let paymentPoints = 50;
        if (monthlyPayments === 0) paymentPoints = 50;
        else if (monthlyPayments <= 2) paymentPoints = 100;
        else if (monthlyPayments <= 4) paymentPoints = 150;
        else paymentPoints = 200;

        setScores((prev) => ({ ...prev, paymentPoints }));
      } catch (err) {
        console.warn("Using baseline payment points:", err.message);
      }
    };

    fetchPaymentPoints();
  }, []);

  // ---- 4. Fetch Bill Points from backend ----
  useEffect(() => {
    const fetchBillPoints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_bills");
        const bills = res.data;
        const now = new Date();
        const monthlyBills = bills.filter((b) => {
          const d = new Date(b.date);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        let billPoints = 50;
        if (monthlyBills === 0) billPoints = 50;
        else if (monthlyBills === 1) billPoints = 100;
        else if (monthlyBills === 2) billPoints = 150;
        else billPoints = 200;

        setScores((prev) => ({ ...prev, billPoints }));
      } catch (err) {
        console.warn("Using baseline bill points:", err.message);
      }
    };

    fetchBillPoints();
  }, []);

  const getScoreBand = (score) => {
    if (score >= 750) return { label: "Excellent", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" };
    if (score >= 600) return { label: "Good & Reliable", color: "text-green-600", bg: "bg-green-50", border: "border-green-200" };
    if (score >= 400) return { label: "Fair / Average", color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200" };
    return { label: "Needs Improvement", color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" };
  };

  const band = getScoreBand(scores.totalScore);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center py-10 px-4">
      {/* Top Navigation */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm hover:shadow transition font-medium text-sm"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-600" />
          <span className="text-sm font-semibold text-gray-700">Verified CreditSeva Score</span>
        </div>
      </div>

      {/* Main Score Hero Card */}
      <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-8 w-full max-w-2xl text-center mb-10">
        <span className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Overall Rating</span>
        <h1 className="text-3xl font-bold text-gray-900 mt-1 mb-3">Your Credit Score</h1>

        <div className="relative inline-flex items-center justify-center my-2">
          <span className="text-6xl font-extrabold text-green-700">{scores.totalScore}</span>
        </div>

        <p className="text-gray-500 font-medium">out of {scores.maxScore}</p>

        <div className="mt-4 flex justify-center">
          <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border ${band.color} ${band.bg} ${band.border}`}>
            <CheckCircle size={16} />
            {band.label}
          </span>
        </div>

        {/* Progress bar to 1000 */}
        <div className="w-full bg-gray-100 rounded-full h-3 mt-6 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-green-600 h-3 rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, (scores.totalScore / scores.maxScore) * 100)}%` }}
          />
        </div>
      </div>

      {/* 5 Factors Grid (Each out of 200 -> Total 1000) */}
      <div className="w-full max-w-5xl mb-10">
        <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
          Credit Score Breakdown (5 Factors × 200 Max = 1000 Pts)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <ScoreCard
            emoji="📱"
            title="Recharge Points"
            subtitle="Mobile & Data"
            points={scores.rechargePoints}
            maxPoints={scores.rechargeMax}
            color="bg-emerald-500"
          />
          <ScoreCard
            emoji="💵"
            title="Payment Points"
            subtitle="PhonePe & Orders"
            points={scores.paymentPoints}
            maxPoints={scores.paymentMax}
            color="bg-cyan-500"
          />
          <ScoreCard
            emoji="🧑‍🤝‍🧑"
            title="Vouching Points"
            subtitle="Community Trust"
            points={scores.vouchingPoints}
            maxPoints={scores.vouchingMax}
            color="bg-purple-500"
          />
          <ScoreCard
            emoji="🧾"
            title="Bill Points"
            subtitle="Utility Bills"
            points={scores.billPoints}
            maxPoints={scores.billMax}
            color="bg-amber-500"
          />
          <ScoreCard
            emoji="⚡"
            title="UPI Points"
            subtitle="Consistency"
            points={scores.upiPoints}
            maxPoints={scores.upiMax}
            color="bg-blue-500"
          />
        </div>
      </div>

      {/* CTA Button to Loan Eligibility & Certificate */}
      <div className="flex flex-col sm:flex-row gap-4 items-center flex-wrap justify-center">
        <button
          onClick={() => navigate("/certificate")}
          className="bg-emerald-700 hover:bg-emerald-800 text-white px-7 py-3.5 rounded-2xl font-bold shadow-lg hover:shadow-xl transition flex items-center gap-2 text-base border border-emerald-500/40"
        >
          <Award size={18} className="text-amber-300" />
          <span>Download Bank Certificate</span>
        </button>

        <button
          onClick={() => navigate("/loan-eligibility", { state: { score: scores.totalScore } })}
          className="bg-green-600 hover:bg-green-700 text-white px-7 py-3.5 rounded-2xl font-bold shadow-lg hover:shadow-xl transition flex items-center gap-2 text-base"
        >
          <span>Check Loan Eligibility</span>
          <span>→</span>
        </button>

        <button
          onClick={() => navigate("/frequency")}
          className="bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 px-6 py-3.5 rounded-2xl font-semibold shadow-sm transition flex items-center gap-2 text-base"
        >
          <TrendingUp size={18} className="text-green-600" />
          <span>View Payment Frequency</span>
        </button>
      </div>
    </div>
  );
};

const ScoreCard = ({ emoji, title, subtitle, points, maxPoints, color = "bg-green-500" }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col items-center text-center hover:shadow-md transition">
    <span className="text-3xl mb-2">{emoji}</span>
    <h3 className="text-sm font-bold text-gray-800">{title}</h3>
    <span className="text-[11px] text-gray-400 mb-2">{subtitle}</span>
    <div className="text-lg font-extrabold text-gray-900">
      {points} <span className="text-xs text-gray-500 font-normal">/ {maxPoints}</span>
    </div>
    <div className="w-full bg-gray-100 rounded-full h-2 mt-3 overflow-hidden">
      <div
        className={`${color} h-2 rounded-full transition-all duration-500`}
        style={{ width: `${Math.min(100, (points / maxPoints) * 100)}%` }}
      />
    </div>
  </div>
);

export default CreditScore;
