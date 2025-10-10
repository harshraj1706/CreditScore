import React from "react";
import { useLocation } from "react-router-dom";
import { Clock, CheckCircle } from "lucide-react";

const loans = [
  {
    title: "Trial Credit",
    description: "Perfect for first-time borrowers to build trust",
    amount: "₹500",
    duration: "15 days",
    minScore: 50,
  },
  {
    title: "Micro Loan",
    description: "Ideal for small business needs",
    amount: "₹2,000",
    duration: "1 month",
    minScore: 100,
  },
  {
    title: "Growth Loan",
    description: "Expand your business with confidence",
    amount: "₹5,000",
    duration: "3 months",
    minScore: 150,
  },
  {
    title: "Pro Loan",
    description: "For excellent scorers with consistent payments",
    amount: "₹10,000",
    duration: "6 months",
    minScore: 200,
  },
];

export default function LoanEligibility() {
  const location = useLocation();
  const score = location.state?.score || 0;

  // Show only loans that user is eligible for
  const eligibleLoans = loans.filter((loan) => score >= loan.minScore);

  const getEligibilityMessage = (score) => {
    if (score >= 800) return "Excellent — Eligible for ₹10,000 Loan";
    if (score >= 600) return "Good — Eligible for ₹5,000 Loan";
    if (score >= 400) return "Average — Eligible for ₹2,000 Loan";
    if (score >= 50) return "Basic — Eligible for Trial Loan";
    return "Poor — Not eligible yet. Improve your score.";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800 flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold text-white mb-2">
        Your Loan Eligibility
      </h1>

      <p className="text-gray-300 mb-4 text-center max-w-md">
        Based on your credit score of{" "}
        <span className="font-semibold text-yellow-200">{score}</span>, here
        are your available loan options:
      </p>

      <p className="text-white text-sm mb-8 bg-green-900/40 px-4 py-2 rounded-lg">
        {getEligibilityMessage(score)}
      </p>

      {eligibleLoans.length > 0 ? (
        <div className="w-full max-w-2xl space-y-6">
          {eligibleLoans.map((loan, index) => (
            <div
              key={index}
              className="bg-gray-100 border border-green-400 rounded-2xl shadow-sm p-6 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    {loan.title}
                    <span className="flex items-center text-green-700 text-sm bg-green-300 px-2 py-0.5 rounded-full">
                      <CheckCircle size={14} className="mr-1" />
                      Eligible
                    </span>
                  </h2>
                  <p className="text-gray-600 text-sm">{loan.description}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-8 text-sm text-gray-700">
                <div>
                  <p className="font-medium text-gray-600">Amount</p>
                  <p className="text-gray-800 font-semibold">{loan.amount}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={16} className="text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-600">Duration</p>
                    <p className="text-gray-800 font-semibold">
                      {loan.duration}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-gray-600">Min. Score</p>
                  <p className="text-gray-800 font-semibold">{loan.minScore}</p>
                </div>
              </div>

              <button className="mt-6 w-full bg-green-500 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition-all">
                Apply Now
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-100 text-center text-lg mt-10">
          You are not yet eligible for any loan. Keep improving your score!
        </p>
      )}
    </div>
  );
}
