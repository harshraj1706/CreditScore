import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Clock,
  CheckCircle2,
  ArrowLeft,
  Lock,
  Award,
  ShieldCheck,
  DollarSign,
  Wallet,
  Calendar,
  Sparkles,
  Zap,
  CheckCircle,
  TrendingUp,
  AlertCircle,
  RotateCcw,
  Landmark,
  AlertTriangle,
  Coins,
} from "lucide-react";
import axios from "axios";

const defaultLoans = [
  {
    title: "Trial Credit",
    description: "Perfect for first-time borrowers to build trust and alternative credit history",
    amount: "₹1,000",
    numericAmount: 1000,
    duration: "15 days",
    minScore: 100,
    bankInterest: "0.75% / mo (Very Low)",
    lateFinePolicy: "₹500 if delayed",
  },
  {
    title: "Micro Loan",
    description: "Ideal for small daily needs, household utilities, and instant working capital",
    amount: "₹5,000",
    numericAmount: 5000,
    duration: "1 month",
    minScore: 350,
    bankInterest: "0.75% / mo (Very Low)",
    lateFinePolicy: "₹500 if delayed",
  },
  {
    title: "Growth Loan",
    description: "Expand your small business, trade inventory, or personal projects with confidence",
    amount: "₹15,000",
    numericAmount: 15000,
    duration: "3 months",
    minScore: 550,
    bankInterest: "0.75% / mo (Very Low)",
    lateFinePolicy: "₹500 if delayed",
  },
  {
    title: "Pro Loan",
    description: "Premium credit line for consistent bill payers, high frequency, and verified peers",
    amount: "₹50,000",
    numericAmount: 50000,
    duration: "6 months",
    minScore: 700,
    bankInterest: "0.75% / mo (Very Low)",
    lateFinePolicy: "₹500 if delayed",
  },
];

const fallbackActiveLoan = {
  isDisbursed: true,
  loanId: "CS-LN-2026-9041",
  loanTitle: "Micro Loan",
  disbursedAmount: 5000,
  walletBalance: 5000,
  disbursedDate: "2026-11-25T10:00:00.000Z",
  bankPartner: "SBI / RBI Registered NBFC Partner",
  bankInterestRate: "0.75% / month (9% p.a. - Very Low)",
  platformLateFee: 500,
  totalPlatformEarnings: 0,
  totalInterestPaid: 0,
  totalEmis: 4,
  emiPrincipal: 500,
  emiInterest: 3.75,
  emiAmount: 503.75, // ₹500 Principal + ₹3.75 Bank Interest
  paidEmisCount: 0,
  totalRepaid: 0,
  isSimulatedLate: false,
  emis: [
    {
      installmentNo: 1,
      dueDate: "10 Dec 2026",
      amount: 500,
      bankInterest: 3.75,
      totalPayable: 503.75,
      lateFine: 0,
      isDelayed: false,
      status: "DUE",
      paidAt: null,
      pointsReward: 30,
    },
    {
      installmentNo: 2,
      dueDate: "25 Dec 2026",
      amount: 500,
      bankInterest: 3.75,
      totalPayable: 503.75,
      lateFine: 0,
      isDelayed: false,
      status: "UPCOMING",
      paidAt: null,
      pointsReward: 30,
    },
    {
      installmentNo: 3,
      dueDate: "10 Jan 2027",
      amount: 500,
      bankInterest: 3.75,
      totalPayable: 503.75,
      lateFine: 0,
      isDelayed: false,
      status: "UPCOMING",
      paidAt: null,
      pointsReward: 30,
    },
    {
      installmentNo: 4,
      dueDate: "25 Jan 2027",
      amount: 500,
      bankInterest: 3.75,
      totalPayable: 503.75,
      lateFine: 0,
      isDelayed: false,
      status: "UPCOMING",
      paidAt: null,
      pointsReward: 30,
    },
  ],
};

export default function LoanEligibility() {
  const location = useLocation();
  const navigate = useNavigate();

  // Active view tab: "dashboard" (Disbursed Loan & EMI Calendar) vs "explore" (All Loan Tiers)
  const [activeTab, setActiveTab] = useState("dashboard");

  // Credit Score state
  const [score, setScore] = useState(() => {
    if (location.state?.score !== undefined && location.state?.score > 0) {
      return location.state.score;
    }
    const saved = localStorage.getItem("userCreditScore");
    return saved ? parseInt(saved, 10) : 680;
  });

  // Active Disbursed Loan Data
  const [activeLoan, setActiveLoan] = useState(fallbackActiveLoan);
  const [isProcessingEmi, setIsProcessingEmi] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Fetch initial score and active loan from backend
  useEffect(() => {
    // 1. Fetch user score
    axios
      .get("http://localhost:5000/get_user_score")
      .then((res) => {
        if (res.data?.totalScore) {
          setScore(res.data.totalScore);
          localStorage.setItem("userCreditScore", res.data.totalScore);
        }
      })
      .catch((err) => console.warn("Using baseline score:", err.message));

    // 2. Fetch active loan
    axios
      .get("http://localhost:5000/get_active_loan")
      .then((res) => {
        if (res.data?.activeLoan) {
          setActiveLoan(res.data.activeLoan);
        }
      })
      .catch((err) => console.warn("Using baseline active loan:", err.message));
  }, []);

  const getEligibilityMessage = (scoreVal) => {
    if (scoreVal >= 700) return "🌟 Excellent Score — Eligible for All Loans including ₹50,000 Pro Loan!";
    if (scoreVal >= 550) return "🚀 Good Score — Eligible for up to ₹15,000 Growth Loan!";
    if (scoreVal >= 350) return "👍 Fair Score — Eligible for up to ₹5,000 Micro Loan!";
    if (scoreVal >= 100) return "🌱 Basic Score — Eligible for ₹1,000 Trial Credit!";
    return "⚠️ Building Score — Upload bills and make payments to boost eligibility!";
  };

  // Disburse Loan into Virtual Wallet
  const handleDisburseLoan = async (loan) => {
    try {
      const res = await axios.post("http://localhost:5000/disburse_loan", {
        amount: loan.numericAmount || 5000,
        loanTitle: loan.title,
      });

      if (res.data?.activeLoan) {
        setActiveLoan(res.data.activeLoan);
      }
    } catch (e) {
      setActiveLoan({
        ...fallbackActiveLoan,
        disbursedAmount: loan.numericAmount || 5000,
        walletBalance: loan.numericAmount || 5000,
        loanTitle: loan.title,
        paidEmisCount: 0,
        totalRepaid: 0,
      });
    }

    setActiveTab("dashboard");
    showToast(`🎉 ₹${loan.amount} credited to your Virtual Wallet! Bank interest: 0.75%/mo. EMI schedule is live.`);
  };

  // Toggle Overdue Simulation
  const handleToggleSimulateDelay = async () => {
    try {
      const res = await axios.post("http://localhost:5000/toggle_simulate_delay");
      if (res.data?.activeLoan) {
        setActiveLoan(res.data.activeLoan);
        showToast(res.data.message);
        return;
      }
    } catch (e) {}

    // Local fallback
    setActiveLoan((prev) => {
      const isLateNow = !prev.isSimulatedLate;
      const updatedEmis = prev.emis.map((emi, idx) => {
        if (idx === 0 && (emi.status === "DUE" || emi.status === "OVERDUE")) {
          return {
            ...emi,
            isDelayed: isLateNow,
            lateFine: isLateNow ? 500 : 0,
            status: isLateNow ? "OVERDUE" : "DUE",
          };
        }
        return emi;
      });

      const msg = isLateNow
        ? "⚠️ 5-Day Delay Simulated: ₹500 Late Fine applied (CreditSeva Platform Earning)."
        : "✅ Back to On-Time status (₹0 Late Fine).";
      showToast(msg);

      return {
        ...prev,
        isSimulatedLate: isLateNow,
        emis: updatedEmis,
      };
    });
  };

  // Pay an EMI installment (handles on-time + bank interest + late fine logic)
  const handlePayEmi = async (installment) => {
    setIsProcessingEmi(true);
    const wasLate = installment.isDelayed || installment.status === "OVERDUE";
    const fineAmount = wasLate ? 500 : 0;
    const interestAmount = installment.bankInterest !== undefined ? installment.bankInterest : 3.75;
    const totalPayable = parseFloat((installment.amount + interestAmount + fineAmount).toFixed(2));

    try {
      const res = await axios.post("http://localhost:5000/pay_loan_emi", {
        installmentNo: installment.installmentNo,
      });

      if (res.data?.activeLoan) {
        setActiveLoan(res.data.activeLoan);
      } else {
        markEmiLocally(installment.installmentNo, wasLate, interestAmount);
      }

      // Update credit score
      const newScore = wasLate ? Math.max(300, score - 20) : Math.min(1000, score + 30);
      setScore(newScore);
      localStorage.setItem("userCreditScore", newScore);

      const successMsg = wasLate
        ? `⚠️ Overdue EMI Paid (₹${totalPayable} = ₹${installment.amount} Principal + ₹${interestAmount} Interest + ₹500 Late Fine). ₹500 Platform Earning. -20 Score penalty applied.`
        : `🎉 EMI #${installment.installmentNo} Paid with Bank Interest: ₹${totalPayable} (₹${installment.amount} Principal + ₹${interestAmount} Interest @ 0.75%)! +30 Points added to your Credit Score! 🚀`;

      showToast(successMsg);
    } catch (err) {
      markEmiLocally(installment.installmentNo, wasLate, interestAmount);
      const newScore = wasLate ? Math.max(300, score - 20) : Math.min(1000, score + 30);
      setScore(newScore);
      localStorage.setItem("userCreditScore", newScore);

      showToast(
        wasLate
          ? `⚠️ Overdue EMI Paid: ₹${totalPayable} (includes ₹${interestAmount} Interest & ₹500 Late Fine).`
          : `🎉 EMI #${installment.installmentNo} Paid with Interest: ₹${totalPayable}! +30 Points added to your Credit Score! 🚀`
      );
    } finally {
      setIsProcessingEmi(false);
    }
  };

  const markEmiLocally = (installmentNo, wasLate, interestAmount = 3.75) => {
    setActiveLoan((prev) => {
      const paidTotal = parseFloat((500 + interestAmount + (wasLate ? 500 : 0)).toFixed(2));
      const updatedEmis = prev.emis.map((emi) => {
        if (emi.installmentNo === installmentNo) {
          return {
            ...emi,
            status: "PAID",
            paidAt: new Date().toISOString(),
            isDelayed: wasLate,
            lateFine: wasLate ? 500 : 0,
            bankInterest: interestAmount,
            totalPayable: paidTotal,
            paidAmount: paidTotal,
          };
        }
        return emi;
      });

      const nextUpcoming = updatedEmis.find((e) => e.status === "UPCOMING");
      if (nextUpcoming) {
        nextUpcoming.status = "DUE";
        nextUpcoming.isDelayed = false;
        nextUpcoming.lateFine = 0;
      }

      return {
        ...prev,
        paidEmisCount: prev.paidEmisCount + 1,
        totalRepaid: parseFloat(((prev.totalRepaid || 0) + paidTotal).toFixed(2)),
        totalInterestPaid: parseFloat(((prev.totalInterestPaid || 0) + interestAmount).toFixed(2)),
        totalPlatformEarnings: prev.totalPlatformEarnings + (wasLate ? 500 : 0),
        isSimulatedLate: false,
        emis: updatedEmis,
      };
    });
  };

  const handleResetDemo = async () => {
    try {
      await axios.post("http://localhost:5000/reset_active_loan");
    } catch (e) {}
    setActiveLoan(fallbackActiveLoan);
    setScore(680);
    localStorage.setItem("userCreditScore", 680);
    showToast("🔄 Demo reset: Loan re-initialized with ₹5,000 balance & ₹0 fines.");
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 5000);
  };

  const currentPayableEmi = activeLoan.emis.find((e) => e.status === "DUE" || e.status === "OVERDUE");
  const allPaid = activeLoan.paidEmisCount === activeLoan.emis.length;
  const isCurrentOverdue = currentPayableEmi?.isDelayed || currentPayableEmi?.status === "OVERDUE";
  const currentInterest = currentPayableEmi ? (currentPayableEmi.bankInterest !== undefined ? currentPayableEmi.bankInterest : 3.75) : 3.75;
  const currentPrincipal = currentPayableEmi ? currentPayableEmi.amount : 500;
  const currentBaseWithInterest = parseFloat((currentPrincipal + currentInterest).toFixed(2));
  const currentPayableAmount = currentPayableEmi ? parseFloat((currentBaseWithInterest + (isCurrentOverdue ? 500 : 0)).toFixed(2)) : 0;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-cyan-900 via-teal-900 to-emerald-950 font-sans text-white p-4 sm:p-6 lg:p-10 flex flex-col items-center">
      {/* FULL WIDTH CONTAINER (1500px MAX) */}
      <div className="w-full max-w-[1500px] flex flex-col space-y-6">
        
        {/* Top Header Bar */}
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-4 shadow-md">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/credit-score")}
              className="flex items-center gap-2 text-white/90 hover:text-white transition text-sm font-medium bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md border border-white/20"
            >
              <ArrowLeft size={16} />
              <span>Back to Credit Score</span>
            </button>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">CreditSeva</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Bank Partner Badge */}
            <div className="flex items-center gap-1.5 bg-blue-500/20 border border-blue-400/30 px-3.5 py-1.5 rounded-xl text-blue-200 text-xs font-semibold">
              <Landmark size={15} />
              <span>Bank Partner: 0.75% Interest</span>
            </div>

            {/* Platform Revenue Badge */}
            <div className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/40 px-3.5 py-1.5 rounded-xl text-amber-300 text-xs font-bold">
              <Coins size={15} />
              <span>Platform Earnings: ₹{activeLoan.totalPlatformEarnings || 0}</span>
            </div>

            {/* Virtual Wallet Quick Badge */}
            <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-1.5 rounded-xl text-emerald-300 text-xs md:text-sm font-bold shadow-sm">
              <Wallet size={16} />
              <span>Wallet: ₹{activeLoan.walletBalance.toLocaleString("en-IN")}</span>
            </div>

            {/* Credit Score Pill */}
            <div className="flex items-center gap-1.5 bg-white/15 px-3.5 py-1.5 rounded-xl border border-white/20 text-white text-xs md:text-sm font-semibold">
              <Award size={16} className="text-yellow-300" />
              <span>
                Score: <strong className="text-yellow-300 font-extrabold text-base">{score}</strong> / 1000
              </span>
            </div>

            {/* Official Certificate Quick Action */}
            <button
              onClick={() => navigate("/certificate")}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl border border-emerald-400/40 text-xs md:text-sm font-semibold transition shadow-md"
              title="Download verified bank certificate"
            >
              <Award size={15} className="text-amber-300" />
              <span>Bank Certificate</span>
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="w-full bg-emerald-500 text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center justify-between font-semibold text-sm animate-pulse">
            <div className="flex items-center gap-2.5">
              <Sparkles size={20} className="text-yellow-300 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage("")} className="text-xs bg-emerald-700/60 hover:bg-emerald-800 px-2 py-1 rounded-lg">
              ✕
            </button>
          </div>
        )}

        {/* Full Width Navigation Tabs */}
        <div className="w-full flex p-1.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex-1 py-3.5 rounded-xl font-bold text-sm md:text-base transition flex items-center justify-center gap-2 ${
              activeTab === "dashboard"
                ? "bg-emerald-500 text-white shadow-lg"
                : "text-white/80 hover:text-white hover:bg-white/5"
            }`}
          >
            <Wallet size={20} />
            <span>Disbursed Loan & EMI Calendar</span>
            {activeLoan.isDisbursed && (
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping ml-1" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("explore")}
            className={`flex-1 py-3.5 rounded-xl font-bold text-sm md:text-base transition flex items-center justify-center gap-2 ${
              activeTab === "explore"
                ? "bg-emerald-500 text-white shadow-lg"
                : "text-white/80 hover:text-white hover:bg-white/5"
            }`}
          >
            <DollarSign size={20} />
            <span>Explore All Loan Tiers</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: DISBURSED LOAN & 15-DAY EMI CALENDAR (WITH LATE FINE) */}
        {/* ============================================================== */}
        {activeTab === "dashboard" && (
          <div className="w-full space-y-6">
            {/* Hero Wallet Card Full Width */}
            <div className="w-full bg-gradient-to-r from-emerald-600/90 via-teal-700/90 to-cyan-800/90 backdrop-blur-xl border border-emerald-400/30 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-emerald-200 text-xs uppercase tracking-wider font-bold mb-1.5">
                    <ShieldCheck size={18} />
                    <span>CreditSeva Disbursed Facility • {activeLoan.loanId}</span>
                    <span className="bg-blue-400/20 text-blue-200 border border-blue-400/30 px-2 py-0.5 rounded-md normal-case">
                      Bank Partner: SBI / Reg. NBFC
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                    {activeLoan.loanTitle} Active & Disbursed
                  </h2>
                  <p className="text-white/85 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">
                    Funds are credited to your virtual credit facility. Repaying each installment every 15 days adds +30 points to your score. Delayed payments incur a <strong>₹500 Late Penalty (Platform Earning)</strong> and damage your score.
                  </p>
                </div>

                {/* Virtual Wallet Box */}
                <div className="bg-black/30 border border-white/20 rounded-2xl p-6 text-left lg:text-right min-w-[260px] flex-shrink-0">
                  <span className="text-xs text-white/70 block uppercase tracking-wider font-semibold">
                    Virtual Wallet Balance
                  </span>
                  <p className="text-4xl md:text-5xl font-extrabold text-emerald-300 mt-1">
                    ₹{activeLoan.walletBalance.toLocaleString("en-IN")}
                  </p>
                  <div className="mt-2.5 flex items-center lg:justify-end gap-1.5 text-xs text-emerald-300 font-medium">
                    <CheckCircle2 size={14} />
                    <span>Instant Disbursed Funds</span>
                  </div>
                </div>
              </div>

              {/* Metrics Footer (Includes Bank Interest and Platform Late Fee terms) */}
              <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                <div>
                  <span className="text-white/60 block text-xs uppercase tracking-wider">Disbursed Facility:</span>
                  <span className="font-extrabold text-white text-base">₹{activeLoan.disbursedAmount}</span>
                </div>
                <div>
                  <span className="text-white/60 block text-xs uppercase tracking-wider">Bank Interest:</span>
                  <span className="font-extrabold text-emerald-300 text-base">0.75% / mo (₹3.75 / EMI)</span>
                </div>
                <div>
                  <span className="text-white/60 block text-xs uppercase tracking-wider">Late Fine Policy:</span>
                  <span className="font-extrabold text-amber-300 text-base">₹500 / Overdue EMI</span>
                </div>
                <div>
                  <span className="text-white/60 block text-xs uppercase tracking-wider">Total Repaid with Interest:</span>
                  <span className="font-extrabold text-yellow-300 text-base">₹{activeLoan.totalRepaid || 0}</span>
                </div>
              </div>
            </div>

            {/* Next Due EMI Action Banner Full Width (Changes color & text if OVERDUE) */}
            {!allPaid && currentPayableEmi && (
              <div
                className={`w-full border-2 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 transition-all ${
                  isCurrentOverdue
                    ? "bg-gradient-to-r from-rose-950/70 via-red-900/60 to-amber-950/70 border-rose-500 shadow-rose-900/30"
                    : "bg-gradient-to-r from-amber-500/20 via-emerald-600/25 to-teal-700/20 border-emerald-400"
                }`}
              >
                <div className="flex items-center gap-5">
                  <div
                    className={`p-4 rounded-2xl text-white shadow-lg flex-shrink-0 ${
                      isCurrentOverdue ? "bg-rose-600 animate-pulse" : "bg-emerald-500"
                    }`}
                  >
                    {isCurrentOverdue ? <AlertTriangle size={32} /> : <Zap size={28} />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${
                          isCurrentOverdue
                            ? "bg-rose-500/30 text-rose-300 border-rose-400"
                            : "bg-yellow-400/20 text-yellow-300 border-yellow-400/40"
                        }`}
                      >
                        {isCurrentOverdue ? "🔴 Overdue (Delayed Payment)" : "Installment Due"}
                      </span>
                      <span className="text-xs text-white/70">15-Day Interval Cycle</span>

                      {/* Bank Interest Breakdown Pill */}
                      <span className="text-xs text-blue-200 bg-blue-500/20 border border-blue-400/30 px-2.5 py-0.5 rounded-full">
                        Bank Interest: 0.75% (₹{currentInterest})
                      </span>
                    </div>

                    <h3 className="text-2xl font-extrabold text-white mt-1.5 flex flex-wrap items-center gap-2">
                      <span>EMI #{currentPayableEmi.installmentNo}: ₹{currentBaseWithInterest} Due on {currentPayableEmi.dueDate}</span>
                      <span className="text-emerald-300 text-sm font-semibold bg-emerald-950/60 border border-emerald-400/40 px-2.5 py-1 rounded-lg">
                        (₹{currentPrincipal} Principal + ₹{currentInterest} Bank Interest)
                      </span>
                      {isCurrentOverdue && (
                        <span className="text-rose-300 font-bold text-xl block sm:inline">
                          + ₹500 Late Penalty = ₹{currentPayableAmount}
                        </span>
                      )}
                    </h3>

                    {isCurrentOverdue ? (
                      <p className="text-sm text-rose-300 mt-1 font-medium flex items-center gap-1.5">
                        <AlertTriangle size={15} />
                        <span>
                          ₹500 Late Fine added (CreditSeva Platform Earning). Late repayment impacts credit score (-20 Pts penalty)!
                        </span>
                      </p>
                    ) : (
                      <p className="text-sm text-emerald-300 mt-1 font-medium">
                        ⚡ Pay ₹{currentBaseWithInterest} on-time before grace period to avoid ₹500 late fine and earn +30 credit score points!
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handlePayEmi(currentPayableEmi)}
                  disabled={isProcessingEmi}
                  className={`px-8 py-4 rounded-2xl font-extrabold text-base shadow-xl transition flex items-center gap-2.5 whitespace-nowrap ${
                    isCurrentOverdue
                      ? "bg-rose-600 hover:bg-rose-700 text-white hover:scale-105"
                      : isProcessingEmi
                      ? "bg-emerald-800 text-white/60 cursor-not-allowed"
                      : "bg-emerald-500 hover:bg-emerald-600 text-white hover:scale-105"
                  }`}
                >
                  <DollarSign size={20} />
                  <span>
                    {isCurrentOverdue
                      ? `Pay Overdue EMI (₹${currentPayableAmount})`
                      : `Pay ₹${currentBaseWithInterest} with Interest • Earn +30 Pts`}
                  </span>
                </button>
              </div>
            )}

            {allPaid && (
              <div className="w-full bg-emerald-500/25 border-2 border-emerald-400 rounded-3xl p-8 shadow-xl text-center">
                <div className="inline-flex p-3 bg-emerald-500 rounded-full mb-3 text-white">
                  <CheckCircle2 size={36} />
                </div>
                <h3 className="text-3xl font-extrabold text-white">All 4 EMIs Paid!</h3>
                <p className="text-base text-emerald-200 mt-2 max-w-xl mx-auto">
                  You have successfully completed your Micro Loan repayment facility. You are now eligible for higher loan limits.
                </p>
                <button
                  onClick={() => setActiveTab("explore")}
                  className="mt-5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-8 py-3 rounded-xl shadow text-base transition"
                >
                  Apply for Next Tier Loan (₹15,000 Growth Loan) →
                </button>
              </div>
            )}

            {/* 15-Day EMI Calendar - FULL WIDTH 4-COLUMN TIMELINE */}
            <div className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 md:p-8 shadow-xl">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white flex items-center gap-2.5">
                    <Calendar size={24} className="text-emerald-400" />
                    <span>15-Day EMI Repayment Calendar</span>
                  </h3>
                  <p className="text-xs md:text-sm text-white/70 mt-1">
                    Scheduled bi-weekly installments: Principal (₹500.00) + Bank Interest (₹3.75 @ 0.75%/mo) = <strong className="text-emerald-300">₹503.75 per EMI</strong>
                  </p>
                </div>

                {/* Simulation & Reset Buttons */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleToggleSimulateDelay}
                    className={`text-xs flex items-center gap-1.5 px-3.5 py-2 rounded-xl border transition font-bold shadow ${
                      isCurrentOverdue
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-400"
                        : "bg-rose-500/30 hover:bg-rose-500/50 text-rose-200 border-rose-400/50"
                    }`}
                  >
                    <AlertTriangle size={14} />
                    <span>{isCurrentOverdue ? "✅ Switch Back to On-Time" : "⚠️ Simulate 5-Day Overdue (Test ₹500 Fine)"}</span>
                  </button>

                  <button
                    onClick={handleResetDemo}
                    title="Reset active loan to test flow again"
                    className="text-xs flex items-center gap-1.5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl border border-white/15 transition"
                  >
                    <RotateCcw size={14} />
                    <span>Reset Demo</span>
                  </button>
                </div>
              </div>

              {/* 4 HORIZONTAL COLUMNS FOR 4 INSTALLMENTS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
                {activeLoan.emis.map((emi) => {
                  const isPaid = emi.status === "PAID";
                  const isOverdue = emi.status === "OVERDUE" || emi.isDelayed;
                  const isDue = emi.status === "DUE";
                  const interest = emi.bankInterest !== undefined ? emi.bankInterest : 3.75;
                  const principal = emi.amount;
                  const baseWithInterest = parseFloat((principal + interest).toFixed(2));
                  const cardPayable = parseFloat((baseWithInterest + (isOverdue ? 500 : 0)).toFixed(2));

                  return (
                    <div
                      key={emi.installmentNo}
                      className={`rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                        isPaid
                          ? "bg-emerald-950/50 border-emerald-500/60 shadow"
                          : isOverdue
                          ? "bg-rose-950/50 border-2 border-rose-500 shadow-xl ring-2 ring-rose-500/30"
                          : isDue
                          ? "bg-white/20 border-2 border-emerald-400 shadow-xl ring-2 ring-emerald-400/20"
                          : "bg-white/5 border-white/15 opacity-75"
                      }`}
                    >
                      <div>
                        {/* Header: Installment # and Amount with Interest */}
                        <div className="flex justify-between items-start mb-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                              isPaid
                                ? "bg-emerald-500 text-white"
                                : isOverdue
                                ? "bg-rose-600 text-white"
                                : isDue
                                ? "bg-yellow-400 text-gray-900"
                                : "bg-white/20 text-white"
                            }`}
                          >
                            #{emi.installmentNo}
                          </div>

                          <div className="text-right">
                            <span className="text-2xl font-extrabold text-white">
                              ₹{cardPayable}
                            </span>
                            <span className="block text-[11px] text-emerald-300 font-semibold">
                              (₹{principal} + ₹{interest} Int)
                            </span>
                            {isOverdue && (
                              <span className="block text-[11px] text-rose-300 font-bold">
                                + ₹500 Late Fine
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="text-base font-bold text-white">
                            Installment #{emi.installmentNo}
                          </p>
                          <p className="text-xs text-white/75 flex items-center gap-1 mt-1 font-medium">
                            <Clock size={12} /> Due: <strong>{emi.dueDate}</strong>
                          </p>
                        </div>

                        {/* Transparent Itemized Receipt Breakdown */}
                        <div className="bg-black/30 rounded-xl p-2.5 mt-3 border border-white/10 text-xs space-y-1">
                          <div className="flex justify-between text-white/80">
                            <span>Principal:</span>
                            <span className="font-semibold text-white">₹{principal}.00</span>
                          </div>
                          <div className="flex justify-between text-blue-200">
                            <span>Bank Interest (0.75%):</span>
                            <span className="font-semibold text-blue-300">+₹{interest}</span>
                          </div>
                          {isOverdue && (
                            <div className="flex justify-between text-rose-300 font-semibold">
                              <span>Late Fine (Platform):</span>
                              <span>+₹500.00</span>
                            </div>
                          )}
                          <div className="border-t border-white/15 pt-1 flex justify-between font-bold text-white">
                            <span>{isPaid ? "Total Repaid:" : "Total Payable:"}</span>
                            <span className={isPaid ? "text-emerald-300" : isOverdue ? "text-rose-300" : "text-amber-300"}>
                              ₹{cardPayable}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Status & Pay Button */}
                      <div className="mt-4 pt-3 border-t border-white/15 space-y-2.5">
                        <div>
                          {isPaid ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-400/30 text-xs">
                                <CheckCircle size={13} /> {emi.lateFine > 0 ? `PAID ₹${cardPayable} (Late Fine)` : `PAID ₹${cardPayable} (with Interest)`}
                              </span>
                              <p className="text-[10px] text-emerald-200/90 font-medium">
                                ✓ ₹{interest} interest paid to SBI (+30 Pts)
                              </p>
                            </div>
                          ) : isOverdue ? (
                            <span className="inline-flex items-center gap-1.5 text-rose-300 font-bold bg-rose-500/20 px-3 py-1 rounded-full border border-rose-400/40 text-xs animate-pulse">
                              <AlertTriangle size={13} /> OVERDUE (+₹500 Fine)
                            </span>
                          ) : isDue ? (
                            <span className="inline-flex items-center gap-1.5 text-yellow-300 font-bold bg-yellow-400/20 px-3 py-1 rounded-full border border-yellow-400/40 text-xs">
                              <AlertCircle size={13} /> DUE (Pay with Interest)
                            </span>
                          ) : (
                            <span className="text-white/60 text-xs flex items-center gap-1">
                              <Clock size={12} /> Upcoming (15 days later)
                            </span>
                          )}
                        </div>

                        {/* Pay Button for this specific card */}
                        {(isDue || isOverdue) && (
                          <button
                            onClick={() => handlePayEmi(emi)}
                            disabled={isProcessingEmi}
                            className={`w-full font-bold py-2.5 rounded-xl shadow-md transition text-xs flex items-center justify-center gap-1.5 ${
                              isOverdue
                                ? "bg-rose-600 hover:bg-rose-700 text-white"
                                : "bg-emerald-500 hover:bg-emerald-600 text-white"
                            }`}
                          >
                            <span>Pay ₹{cardPayable} (with Interest)</span>
                            <span>→</span>
                          </button>
                        )}

                        {isPaid && (
                          <p className="text-[11px] text-white/60 text-right">
                            {emi.paidAt ? new Date(emi.paidAt).toLocaleDateString() : "Paid"}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: EXPLORE ALL LOAN TIERS (WITH BANK INTEREST & LATE FINE) */}
        {/* ============================================================== */}
        {activeTab === "explore" && (
          <div className="w-full space-y-6">
            <div className="text-center py-2">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                Explore Available Loan Offerings
              </h2>
              <p className="text-sm md:text-base text-gray-200 mt-1">
                Your CreditSeva alternative score of <strong className="text-yellow-300 font-bold">{score}</strong> qualifies you for instant digital loans.
              </p>
            </div>

            {/* Status Banner Full Width */}
            <div className="w-full bg-green-950/60 border border-green-400/40 px-6 py-4 rounded-2xl shadow-lg text-center text-white text-sm md:text-base font-medium flex items-center justify-center gap-2.5">
              <ShieldCheck className="text-emerald-400 w-5 h-5 flex-shrink-0" />
              <span>{getEligibilityMessage(score)}</span>
            </div>

            {/* FULL WIDTH 2-COLUMN GRID FOR LOAN CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              {defaultLoans.map((loan, index) => {
                const isEligible = score >= loan.minScore;
                const isCurrentlyDisbursed = activeLoan.isDisbursed && activeLoan.loanTitle === loan.title;

                return (
                  <div
                    key={index}
                    className={`rounded-3xl shadow-xl p-6 md:p-8 transition-all flex flex-col justify-between ${
                      isEligible
                        ? "bg-white border-2 border-emerald-400 text-gray-900"
                        : "bg-white/85 border border-gray-200 opacity-75 text-gray-800"
                    }`}
                  >
                    <div>
                      {/* Top Row: Title, Badges, Amount */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-2xl font-bold tracking-tight text-gray-900">{loan.title}</h3>
                            {isEligible ? (
                              <span className="inline-flex items-center text-emerald-700 text-xs font-bold bg-emerald-100 border border-emerald-300 px-3 py-0.5 rounded-full">
                                <CheckCircle2 size={13} className="mr-1" />
                                Eligible
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-gray-600 text-xs font-semibold bg-gray-100 border border-gray-300 px-3 py-0.5 rounded-full">
                                <Lock size={12} className="mr-1" />
                                Locked ({loan.minScore} pts needed)
                              </span>
                            )}

                            {isCurrentlyDisbursed && (
                              <span className="inline-flex items-center text-blue-700 text-xs font-bold bg-blue-100 border border-blue-300 px-3 py-0.5 rounded-full">
                                Active in Wallet
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-xs md:text-sm mt-1">{loan.description}</p>
                        </div>

                        <div className="text-left sm:text-right flex-shrink-0">
                          <span className="text-xs text-gray-500 font-medium block">Facility Limit</span>
                          <p className="text-3xl font-extrabold text-emerald-700">{loan.amount}</p>
                        </div>
                      </div>

                      {/* Attribute Pills (Including Bank Interest & Late Fee Policy) */}
                      <div className="my-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm bg-gray-50 p-4 rounded-2xl border border-gray-200">
                        <div>
                          <p className="text-gray-500 text-xs font-medium">Repayment</p>
                          <p className="text-gray-900 font-bold mt-0.5 flex items-center gap-1">
                            <Clock size={13} className="text-blue-500" />
                            15-Day EMIs
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs font-medium">Bank Interest</p>
                          <p className="text-emerald-700 font-bold mt-0.5">0.75% / mo</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs font-medium">Late Penalty</p>
                          <p className="text-rose-600 font-bold mt-0.5">₹500 Flat</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs font-medium">Min. Score</p>
                          <p className="text-gray-900 font-bold mt-0.5">{loan.minScore} / 1000</p>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2">
                      {isEligible ? (
                        <button
                          onClick={() => handleDisburseLoan(loan)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-lg transition flex items-center justify-center gap-2 text-sm md:text-base"
                        >
                          <Wallet size={18} />
                          <span>
                            {isCurrentlyDisbursed
                              ? "View Active Loan & EMI Calendar →"
                              : `Disburse ${loan.amount} into Virtual Wallet`}
                          </span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="w-full bg-gray-200 text-gray-500 font-medium py-3.5 rounded-2xl cursor-not-allowed flex items-center justify-center gap-1.5 text-sm"
                        >
                          <Lock size={15} />
                          <span>Earn {loan.minScore - score} more points to unlock</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Full Width Navigation Actions */}
        <div className="w-full flex flex-wrap justify-center gap-4 py-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-white/10 hover:bg-white/20 text-white px-7 py-3 rounded-xl border border-white/20 font-medium text-sm transition"
          >
            Go to Dashboard
          </button>
          <button
            onClick={() => navigate("/credit-score")}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-7 py-3 rounded-xl font-bold text-sm transition shadow-lg"
          >
            Check Full Score Breakdown
          </button>
        </div>

      </div>
    </div>
  );
}
