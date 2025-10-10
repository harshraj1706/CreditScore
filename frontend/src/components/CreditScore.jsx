import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import axios from "axios";

const CreditScore = () => {
      const location = useLocation();
  const navigate = useNavigate();
  const passedScore = location.state?.score || 0;
  const [scores, setScores] = useState({
    totalScore: passedScore,
    maxScore: 1000,
    rechargePoints: 0,
    rechargeMax: 200,
    paymentPoints: 0,
    paymentMax: 200,
    upiPoints: 0,
    upiMax: 300,
    vouchingPoints: 0,
    vouchingMax: 200,
    billPoints: 0,
    billMax: 300,
  });

  // ---- Fetch Recharge Points from Firebase ----
  useEffect(() => {
    const fetchRechargePoints = async () => {
      try {
        const smsRef = collection(db, "users", "testUser123", "sms");
        const snapshot = await getDocs(smsRef);
        const count = snapshot.docs.length;

        let rechargePoints = 0;
        if (count === 0) rechargePoints = 0;
        else if (count <= 2) rechargePoints = 50;
        else if (count <= 4) rechargePoints = 100;
        else if (count <= 7) rechargePoints = 150;
        else rechargePoints = 200;

        setScores((prev) => {
          const totalScore =
            rechargePoints + prev.paymentPoints + prev.upiPoints + prev.vouchingPoints + prev.billPoints;
          return { ...prev, rechargePoints, totalScore };
        });
      } catch (err) {
        console.error("Error fetching recharge points:", err);
      }
    };

    fetchRechargePoints();
  }, []);

  // ---- Fetch Payment Points from backend ----
  useEffect(() => {
    const fetchPaymentPoints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_payments");
        const payments = res.data;

        // Calculate Payment Points based on number of payments this month
        const monthlyPayments = payments.filter((p) => {
          const d = new Date(p.time);
          const now = new Date();
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        let paymentPoints = 0;
        if (monthlyPayments === 0) paymentPoints = 0;
        else if (monthlyPayments <= 2) paymentPoints = 50;
        else if (monthlyPayments <= 4) paymentPoints = 100;
        else if (monthlyPayments <= 7) paymentPoints = 150;
        else paymentPoints = 200;

        setScores((prev) => {
          const totalScore =
            prev.rechargePoints + paymentPoints + prev.upiPoints + prev.vouchingPoints + prev.billPoints;
          return { ...prev, paymentPoints, totalScore };
        });
      } catch (err) {
        console.error("Error fetching payment points:", err);
      }
    };

    fetchPaymentPoints();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Your Credit Score</h1>
      <h2 className="text-5xl font-bold text-green-700 mb-2">{scores.totalScore}</h2>
      <p className="text-gray-500 mb-8">out of {scores.maxScore}</p>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-6 w-full max-w-4xl mb-8">
        <ScoreCard emoji="📱" title="Recharge Points" points={scores.rechargePoints} maxPoints={scores.rechargeMax} />
        <ScoreCard emoji="💵" title="Payment Points" points={scores.paymentPoints} maxPoints={scores.paymentMax} />
        <ScoreCard emoji="🧑‍🤝‍🧑" title="Vouching Points" points={scores.vouchingPoints} maxPoints={scores.vouchingMax} />
        <ScoreCard emoji="🧾" title="Bill Points" points={scores.billPoints} maxPoints={scores.billMax} />
      </div>

      {/* Navigate to loan eligibility page with score */}
      <button
        onClick={() => navigate("/loan-eligibility", { state: { score: scores.totalScore } })}
        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
        >
        Check Loan Eligibility
        </button>

    </div>
  );
};

const ScoreCard = ({ emoji, title, points, maxPoints }) => (
  <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
    <span className="text-2xl">{emoji}</span>
    <h2 className="text-lg font-semibold mt-2 mb-1">{title}</h2>
    <div className="text-xl font-bold">
      {points} / {maxPoints}
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
      <div
        className="bg-blue-500 h-2 rounded-full"
        style={{ width: `${(points / maxPoints) * 100}%` }}
      />
    </div>
  </div>
);

export default CreditScore;
