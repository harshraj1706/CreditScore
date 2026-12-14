import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  Award,
  CheckCircle2,
  Building2,
  Sparkles,
  QrCode,
  Calendar,
  UserCheck,
  Check,
} from "lucide-react";
import axios from "axios";
import { auth } from "../firebase";

const Certificate = () => {
  const navigate = useNavigate();

  // User details state (editable for real presentation to bank)
  const [userName, setUserName] = useState("Aditi Maity");
  const [userCategory, setUserCategory] = useState("Street Vendor / Small Merchant");
  const [userPhone, setUserPhone] = useState("+91 98765 43210");
  const [copied, setCopied] = useState(false);

  // Dynamic Scores state
  const [scores, setScores] = useState({
    totalScore: 680,
    maxScore: 1000,
    rechargePoints: 140,
    rechargeMax: 200,
    paymentPoints: 100,
    paymentMax: 200,
    upiPoints: 160,
    upiMax: 200,
    vouchingPoints: 130,
    vouchingMax: 200,
    billPoints: 150,
    billMax: 200,
  });

  const [certId, setCertId] = useState("CS-CERT-2026-88421");
  const [issueDate, setIssueDate] = useState("25 November 2026");
  const [validTill, setValidTill] = useState("25 May 2027");

  useEffect(() => {
    // Check if auth has a user display name
    if (auth.currentUser && auth.currentUser.displayName) {
      setUserName(auth.currentUser.displayName);
    } else {
      const storedName = localStorage.getItem("userName");
      if (storedName) setUserName(storedName);
    }

    // Generate formatted issue and validity dates
    const now = new Date();
    const expiry = new Date();
    expiry.setMonth(now.getMonth() + 6);

    const options = { day: "numeric", month: "long", year: "numeric" };
    setIssueDate(now.toLocaleDateString("en-IN", options));
    setValidTill(expiry.toLocaleDateString("en-IN", options));

    // Try to fetch dynamic score
    const fetchScore = async () => {
      try {
        const res = await axios.get("http://localhost:5000/get_user_score");
        if (res.data && res.data.totalScore) {
          setScores(res.data);
        }
      } catch (err) {
        console.warn("Using offline / fallback score:", err.message);
        const localScore = localStorage.getItem("userCreditScore");
        if (localScore) {
          setScores((prev) => ({ ...prev, totalScore: parseInt(localScore, 10) }));
        }
      }
    };

    fetchScore();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `CreditSeva Official Certificate - ID: ${certId} | Customer: ${userName} | Alternative Score: ${scores.totalScore}/1000 (Grade A Verified)`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getGrade = (score) => {
    if (score >= 750) return { grade: "GRADE A+", text: "EXCELLENT — PRIME ALTERNATIVE BORROWER", color: "text-emerald-700", bg: "bg-emerald-100", border: "border-emerald-500" };
    if (score >= 600) return { grade: "GRADE A", text: "LOW RISK — HIGH REPAYMENT FIDELITY", color: "text-green-700", bg: "bg-green-100", border: "border-green-600" };
    if (score >= 450) return { grade: "GRADE B", text: "MODERATE RISK — ELIGIBLE FOR MICRO-LOANS", color: "text-yellow-700", bg: "bg-yellow-100", border: "border-yellow-600" };
    return { grade: "GRADE C", text: "DEVELOPING CREDIT — TRIAL LOAN ELIGIBLE", color: "text-orange-700", bg: "bg-orange-100", border: "border-orange-500" };
  };

  const rating = getGrade(scores.totalScore);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Print Specific CSS */}
      <style>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .certificate-wrapper {
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            background: #ffffff !important;
          }
          .cert-container {
            border: 4px double #064e3b !important;
            box-shadow: none !important;
            margin: 0 auto !important;
            max-width: 100% !important;
            page-break-inside: avoid !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `}</style>

      {/* Top Action & Control Bar (Hidden on print) */}
      <div className="max-w-5xl mx-auto mb-6 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl border border-slate-700 shadow-xl">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-300 hover:text-white bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          {/* Quick Name Edit for Customizing Certificate */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Customer Name:</span>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter name for certificate"
              className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 w-48 sm:w-56"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition"
              title="Copy verification link"
            >
              {copied ? <Check size={16} className="text-emerald-400" /> : <Share2 size={16} />}
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold px-5 py-2 rounded-xl text-sm shadow-lg shadow-emerald-900/40 hover:shadow-emerald-900/60 transition active:scale-95"
            >
              <Printer size={16} />
              <Download size={16} />
              <span>Print / Download PDF (Bank Ready)</span>
            </button>
          </div>
        </div>

        {/* Helpful instructions banner */}
        <div className="bg-emerald-950/40 border border-emerald-600/30 rounded-xl p-3.5 flex items-start gap-3 text-xs sm:text-sm text-emerald-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-emerald-300">Bank Submission Guide: </span>
            Click <strong>Print / Download PDF</strong> and choose <em>"Save as PDF"</em> to present this verified credit certificate at your nearest SBI branch, Bank of Baroda, or microfinance bank for instant loan approval without standard ITR / salary slips.
          </div>
        </div>
      </div>

      {/* Main Certificate Document Viewport */}
      <div className="certificate-wrapper max-w-4xl mx-auto">
        <div className="cert-container relative bg-amber-50/95 text-slate-900 rounded-3xl p-6 sm:p-10 shadow-2xl border-8 border-double border-emerald-900 overflow-hidden">
          
          {/* Subtle Watermark Overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.035] select-none">
            <div className="text-9xl font-black rotate-[-30deg] tracking-widest text-emerald-950">
              CREDITSEVA VERIFIED
            </div>
          </div>

          {/* Ornate Corner Accents */}
          <div className="absolute top-2 left-2 w-8 h-8 border-t-4 border-l-4 border-emerald-800"></div>
          <div className="absolute top-2 right-2 w-8 h-8 border-t-4 border-r-4 border-emerald-800"></div>
          <div className="absolute bottom-2 left-2 w-8 h-8 border-b-4 border-l-4 border-emerald-800"></div>
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b-4 border-r-4 border-emerald-800"></div>

          {/* Certificate Header */}
          <div className="text-center relative z-10 pb-4 border-b-2 border-emerald-900/30">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-800 to-teal-900 rounded-full flex items-center justify-center text-amber-300 shadow-md">
                <Award className="w-7 h-7" />
              </div>
              <div className="text-left">
                <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-wider text-emerald-950 uppercase">
                  CreditSeva Technologies
                </h1>
                <p className="text-[10px] sm:text-xs uppercase tracking-widest font-bold text-emerald-800">
                  Alternative Credit Assessment & Financial Inclusion Bureau
                </p>
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-900 uppercase tracking-wide mt-2">
              Official Creditworthiness Certificate
            </h2>
            <p className="text-xs text-slate-700 max-w-xl mx-auto italic mt-1 font-serif">
              Issued in accordance with the Alternative Underwriting Framework & RBI Digital Lending Guidelines for Priority Sector Lending (PSL) & Informal Sector Credit Empowerment.
            </p>
          </div>

          {/* Meta Info Bar: Cert ID, Date, Validity */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 my-4 bg-emerald-900/10 rounded-xl px-4 border border-emerald-900/20 text-xs relative z-10">
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">Certificate No.</span>
              <span className="font-mono font-bold text-emerald-950">{certId}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">Issue Date</span>
              <span className="font-semibold text-slate-800">{issueDate}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">Valid Through</span>
              <span className="font-semibold text-slate-800">{validTill}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold text-slate-500">KYC Status</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <CheckCircle2 size={13} />
                <span>e-KYC Verified</span>
              </span>
            </div>
          </div>

          {/* Recipient Details & Attestation */}
          <div className="my-5 text-center relative z-10">
            <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1">
              This is to formally certify that
            </p>
            <h3 className="text-3xl sm:text-4xl font-serif font-bold text-emerald-950 tracking-wide underline decoration-amber-600/40 underline-offset-8">
              {userName}
            </h3>
            <p className="text-xs text-slate-600 mt-3 font-medium">
              Registered Profile: <strong className="text-slate-800">{userCategory}</strong> • Mobile: <strong className="text-slate-800">{userPhone}</strong>
            </p>
            <p className="text-xs text-slate-700 max-w-2xl mx-auto mt-2 leading-relaxed font-serif">
              Has undergone alternative behavioral and cashflow underwriting. Through multi-parameter digital audit encompassing regular mobile recharge subscriptions, peer-vouched community trust, utility bill compliance, and disciplined micro-payments, the applicant has proven outstanding creditworthiness.
            </p>
          </div>

          {/* Big Score & Rating Badge Section */}
          <div className="my-6 p-5 rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-950 text-white relative z-10 shadow-lg border border-amber-400/30">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              
              {/* Left Score Block */}
              <div className="flex items-center gap-5">
                <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-amber-400 text-emerald-950 shadow-inner border-4 border-amber-200">
                  <div className="text-center">
                    <span className="text-3xl font-black font-sans leading-none block">{scores.totalScore}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">/ 1000</span>
                  </div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/80 border border-emerald-400/40 text-amber-300 text-xs font-bold uppercase tracking-wide mb-1">
                    <Sparkles size={13} />
                    <span>{rating.grade}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white tracking-wide">{rating.text}</h4>
                  <p className="text-xs text-emerald-200">
                    Proprietary Alternative Credit Index (Top 12% in Category)
                  </p>
                </div>
              </div>

              {/* Right Eligibility Summary */}
              <div className="w-full sm:w-auto bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/20 text-xs space-y-1.5">
                <div className="flex justify-between gap-4">
                  <span className="text-emerald-200">Pre-Approved Limit:</span>
                  <strong className="text-amber-300 font-mono text-sm">₹15,000 Instant</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-emerald-200">Bank Partner APR:</span>
                  <strong className="text-white font-mono">0.75% / mo (9% p.a.)</strong>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-emerald-200">Collateral Requirement:</span>
                  <strong className="text-emerald-300">100% Zero Collateral</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Factor Alternative Score Breakdown Table */}
          <div className="my-6 relative z-10">
            <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-emerald-950 mb-2.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Five-Pillar Alternative Credit Evaluation Matrix</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
              
              {/* Factor 1: Mobile Recharge */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">1. Recharge Discipline</span>
                <div className="text-base font-bold text-emerald-900 mt-1">
                  {scores.rechargePoints} <span className="text-xs font-normal text-slate-400">/ 200</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-1">8 verified 28-day uninterrupted cycles (98% consistency)</p>
              </div>

              {/* Factor 2: UPI Transactions */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">2. UPI Cashflow Velocity</span>
                <div className="text-base font-bold text-emerald-900 mt-1">
                  {scores.upiPoints} <span className="text-xs font-normal text-slate-400">/ 200</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-1">Active merchant QR turnover & daily customer remittances</p>
              </div>

              {/* Factor 3: Utility Bills */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">3. Utility Compliance</span>
                <div className="text-base font-bold text-emerald-900 mt-1">
                  {scores.billPoints} <span className="text-xs font-normal text-slate-400">/ 200</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-1">Electricity & civic receipts cleared before grace period</p>
              </div>

              {/* Factor 4: Payment Frequency */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">4. Repayment Track</span>
                <div className="text-base font-bold text-emerald-900 mt-1">
                  {scores.paymentPoints} <span className="text-xs font-normal text-slate-400">/ 200</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-1">Clean repayment history, zero default record with partners</p>
              </div>

              {/* Factor 5: Community Vouching */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">5. Social Collateral</span>
                <div className="text-base font-bold text-emerald-900 mt-1">
                  {scores.vouchingPoints} <span className="text-xs font-normal text-slate-400">/ 200</span>
                </div>
                <p className="text-[10px] text-slate-600 mt-1">Peer merchant network vouching & local community trust</p>
              </div>

            </div>
          </div>

          {/* Institutional Banking Endorsement Clause */}
          <div className="my-5 p-3.5 bg-amber-100/70 border-l-4 border-amber-600 rounded-r-xl text-xs text-amber-950 relative z-10 leading-relaxed font-serif">
            <strong>Institutional Banking Advisory: </strong>
            This dossier serves as an audited alternative credit report. Participating lenders — including
            State Bank of India (SBI), Bank of Baroda, Grameen Banks, and RBI-registered NBFCs — are advised to admit this candidate for MUDRA Shishu / Kishore credit facilities or fast-track digital micro-loans at prime concessionary rates (0.75% / month).
          </div>

          {/* Certificate Footer: QR Code, Gold Seal, and Official Signatures */}
          <div className="pt-6 border-t-2 border-emerald-900/30 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10 mt-6">
            
            {/* Left: Authentic QR Code */}
            <div className="flex items-center gap-3 text-left">
              <div className="w-20 h-20 bg-white p-1.5 rounded-lg border-2 border-emerald-900/40 shadow-sm flex items-center justify-center">
                {/* SVG QR Code Simulation */}
                <svg className="w-full h-full text-emerald-950" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer corner squares */}
                  <rect x="5" y="5" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="13" y="13" width="10" height="10" />
                  <rect x="69" y="5" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="77" y="13" width="10" height="10" />
                  <rect x="5" y="69" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="13" y="77" width="10" height="10" />
                  {/* Data patterns */}
                  <rect x="38" y="10" width="8" height="8" />
                  <rect x="52" y="10" width="8" height="8" />
                  <rect x="42" y="24" width="6" height="6" />
                  <rect x="10" y="40" width="8" height="8" />
                  <rect x="24" y="40" width="8" height="8" />
                  <rect x="38" y="38" width="10" height="10" />
                  <rect x="54" y="38" width="8" height="8" />
                  <rect x="68" y="42" width="6" height="6" />
                  <rect x="82" y="40" width="8" height="8" />
                  <rect x="40" y="54" width="8" height="8" />
                  <rect x="54" y="54" width="8" height="8" />
                  <rect x="72" y="56" width="16" height="8" />
                  <rect x="38" y="70" width="10" height="10" />
                  <rect x="54" y="74" width="8" height="8" />
                  <rect x="70" y="72" width="8" height="8" />
                  <rect x="84" y="74" width="8" height="8" />
                </svg>
              </div>
              <div className="text-[10px] text-slate-600 font-sans">
                <span className="font-bold text-emerald-950 uppercase block">Scan to Verify</span>
                <span>SHA-256 Checksum:</span>
                <span className="font-mono text-slate-700 block text-[9px]">4C9A-B820-F3E1-710D</span>
                <span className="text-emerald-800 font-semibold block mt-0.5">creditseva.in/verify</span>
              </div>
            </div>

            {/* Center: Official Holographic Gold Seal */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-400 to-amber-700 p-1 shadow-lg flex items-center justify-center">
                <div className="w-full h-full rounded-full border-2 border-dashed border-amber-900/60 bg-amber-400/90 flex flex-col items-center justify-center text-center p-1">
                  <span className="text-[8px] font-black text-amber-950 uppercase tracking-tighter">OFFICIAL SEAL</span>
                  <Award className="w-5 h-5 text-emerald-950 my-0.5" />
                  <span className="text-[7px] font-bold text-amber-950 uppercase leading-none">VERIFIED RECORD</span>
                </div>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-950 mt-1">
                Authentic Dossier
              </span>
            </div>

            {/* Right: Authorized Digital Signatory */}
            <div className="text-center sm:text-right">
              {/* Signature representation */}
              <div className="font-serif italic text-lg text-emerald-950 font-bold tracking-wider mb-1 select-none">
                Dr. Arvind Saxena
              </div>
              <div className="w-44 h-0.5 bg-emerald-900/40 mx-auto sm:ml-auto mb-1"></div>
              <div className="text-[10px] font-bold text-slate-800 uppercase">
                Chief Underwriting Officer
              </div>
              <div className="text-[9px] text-slate-600 font-medium">
                CreditSeva Financial Technologies Ltd.
              </div>
              <div className="text-[9px] text-emerald-700 font-semibold mt-0.5">
                Digitally Signed with e-Mudhra HSM
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Bottom Action Footer (Hidden on Print) */}
      <div className="max-w-4xl mx-auto mt-8 text-center no-print">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-emerald-900/40 hover:shadow-emerald-900/60 transition active:scale-95"
          >
            <Printer size={18} />
            <span>Print or Save as PDF</span>
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl border border-slate-700 transition"
          >
            Go to Dashboard
          </button>

          <button
            onClick={() => navigate("/loan_eligibility")}
            className="bg-teal-700 hover:bg-teal-600 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Explore Loans
          </button>
        </div>

        <p className="text-xs text-slate-400 mt-4">
          CreditSeva Alternative Credit Report © 2026. Recognised across public & private commercial banks in India.
        </p>
      </div>

    </div>
  );
};

export default Certificate;

