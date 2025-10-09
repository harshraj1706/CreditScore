import React from "react";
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
];

export default function LoanEligibility() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-600 to-green-800  flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold text-white mb-2">
        Your Loan Eligibility
      </h1>
      <p className="text-gray-300 mb-8 text-center max-w-md">
        Based on your credit score of{" "}
        <span className="font-semibold text-yellow-200">167</span>, here are your
        available options
      </p>

      <div className="w-full max-w-2xl space-y-6">
        {loans.map((loan, index) => (
          <div
            key={index}
            className="bg-gray-200 border border-green-300 rounded-2xl shadow-sm p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  {loan.title}
                  <span className="flex items-center text-green-600 text-sm bg-green-400 px-2 py-0.5 rounded-full">
                    <CheckCircle size={14} className="mr-1" />
                    Eligible
                  </span>
                </h2>
                <p className="text-gray-500 text-sm">{loan.description}</p>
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

            <button className="mt-6 w-full bg-green-500 hover:bg-green-800 text-white font-semibold py-2 rounded-lg transition-all">
              Apply Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}