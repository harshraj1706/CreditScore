
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { StandardCheckoutClient, StandardCheckoutPayRequest, Env } from "pg-sdk-node";
import { randomUUID } from "crypto";
import twilio from "twilio";
import Bill from "./models/Bill.js";
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());


const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioClient = new twilio(accountSid, authToken);

// Create "uploads" folder if not exists
const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname}`),
});

// In-memory fallback for bills when MongoDB is not connected
const memoryBills = [];

const upload = multer({ storage });
// Upload endpoint
app.post("/upload_bill", upload.single("file"), async (req, res) => {
  try {
    const { type, date } = req.body;
    if (!req.file || !type || !date) {
      return res.status(400).json({ message: "File, type, and date are required" });
    }

    const billData = {
      type,
      date: new Date(date),
      filePath: req.file.path,
      status: "Verified",
      score: 50,
      createdAt: new Date(),
    };

    // Save to DB (non-blocking so DB errors don't fail upload)
    const newBill = new Bill(billData);
    newBill.save().catch((err) => {
      console.warn("⚠️ Warning: MongoDB save for bill failed:", err.message);
    });

    memoryBills.unshift(billData);

    res.status(200).json({
      message: "Bill uploaded successfully",
      bill: billData,
    });
  } catch (error) {
    console.error("❌ Error uploading bill:", error);
    res.status(500).json({ message: "Error uploading bill", error: error.message });
  }
});

// Fetch all bills
app.get("/get_bills", async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bills = await Bill.find().sort({ createdAt: -1 });
      return res.json(bills);
    }
    res.json(memoryBills);
  } catch (err) {
    res.json(memoryBills);
  }
});


mongoose.set('bufferTimeoutMS', 3000);

mongoose
  .connect(process.env.MONGO_URI, {
    dbName: "creditSeva",
  })
  .catch((err) => {
    console.error("❌ Initial MongoDB connection error:", err.message);
  });

mongoose.connection.on("connected", () =>
  console.log("✅ Connected to MongoDB Atlas")
);

mongoose.connection.on("error", (err) =>
  console.error("❌ MongoDB connection error:", err.message)
);

const paymentSchema = new mongoose.Schema({
  name: String,
  amount: Number,
  merchantOrderId: String,
  status: { type: String, default: "PENDING" },
  time: { type: Date, default: Date.now },
});
const Payment = mongoose.model("Payment", paymentSchema);

// In-memory previous payments (ensures previous transaction history is preserved)
const memoryPayments = [
  {
    _id: "pay_prev_01",
    name: "Aditi Maity",
    amount: 80,
    merchantOrderId: "order_prev_01",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 4), // 4 hours ago
  },
  {
    _id: "pay_prev_02",
    name: "Aditi Maity",
    amount: 80,
    merchantOrderId: "order_prev_02",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 14), // 14 hours ago
  },
  {
    _id: "pay_101",
    name: "Aman Gupta",
    amount: 500,
    merchantOrderId: "order_101",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 18),
  },
  {
    _id: "pay_102",
    name: "Pooja Verma",
    amount: 250,
    merchantOrderId: "order_102",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 24), // Yesterday
  },
  {
    _id: "pay_103",
    name: "Rohan Kumar",
    amount: 750,
    merchantOrderId: "order_103",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 24 * 2), // 2 days ago
  },
  {
    _id: "pay_104",
    name: "Neha Sharma",
    amount: 1200,
    merchantOrderId: "order_104",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 24 * 3), // 3 days ago
  },
  {
    _id: "pay_105",
    name: "Vikas Singh",
    amount: 300,
    merchantOrderId: "order_105",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 24 * 8), // 8 days ago
  },
  {
    _id: "pay_106",
    name: "Anjali Mehta",
    amount: 600,
    merchantOrderId: "order_106",
    status: "COMPLETED",
    time: new Date(Date.now() - 3600 * 1000 * 24 * 14), // 14 days ago
  },
];

async function getEffectivePayments() {
  let dbPayments = [];
  if (mongoose.connection.readyState === 1) {
    try {
      dbPayments = await Payment.find().sort({ time: -1 });
    } catch (err) {
      console.warn("⚠️ Falling back to memory payments:", err.message);
    }
  }

  // Merge MongoDB payments with previous payments so previous history is NEVER lost
  const combined = [...dbPayments, ...memoryPayments];
  const seen = new Set();
  const merged = [];

  for (const p of combined) {
    const raw = p.toObject ? p.toObject() : p;
    const key = raw.merchantOrderId || raw._id?.toString();
    if (key && !seen.has(key)) {
      seen.add(key);
      merged.push(raw);
    }
  }

  // Sort latest first
  merged.sort((a, b) => new Date(b.time) - new Date(a.time));
  return merged;
}

const rechargeSchema = new mongoose.Schema({
  mobile: String,
  amount: Number,
  date: { type: Date, default: Date.now },
});
const Recharge = mongoose.models.Recharge || mongoose.model("Recharge", rechargeSchema);

// -------------------- PhonePe SDK --------------------
const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const env = Env.SANDBOX; // Use Env.PRODUCTION for live
const clientVersion = 1;

let client = null;
if (!clientId || !clientSecret) {
  console.warn("⚠️ Warning: CLIENT_ID or CLIENT_SECRET not set in .env. PhonePe payment endpoints will be disabled.");
} else {
  client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);
}

// -------------------- Routes --------------------

// Create Payment Order
app.post("/create_order", async (req, res) => {
  try {
    if (!client) {
      return res.status(500).json({ message: "PhonePe CLIENT_ID or CLIENT_SECRET is not configured in .env" });
    }
    const { amount, name } = req.body;
    if (!amount || !name) return res.status(400).json({ message: "Amount & Name required" });

    const merchantOrderId = randomUUID();

    // Save payment (non-blocking so DB delays do not block PhonePe checkout)
    const newPaymentObj = {
      _id: "pay_" + Date.now(),
      name,
      amount,
      merchantOrderId,
      status: "PENDING",
      time: new Date(),
    };
    memoryPayments.unshift(newPaymentObj);

    const newPayment = new Payment({ name, amount, merchantOrderId });
    newPayment.save().catch((dbErr) => {
      console.warn("⚠️ Warning: Could not save pending payment to MongoDB:", dbErr.message);
    });

    // Build PhonePe request
    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount * 100) // in paise
      .redirectUrl(`http://localhost:5000/check-status?merchantOrderId=${merchantOrderId}`)
      .build();

    console.log("🔹 Initiating PhonePe payment with merchantOrderId:", merchantOrderId);

    const response = await client.pay(request);

    console.log("🔹 PhonePe response:", response);

    if (!response || !response.redirectUrl) {
      return res.status(500).json({ message: "Payment initiation failed. Check Client ID, Client Secret, or Redirect URL." });
    }

    res.json({ checkoutPageUrl: response.redirectUrl, merchantOrderId });
  } catch (err) {
    console.error("❌ Error creating order:", err);
    res.status(500).json({ message: "Error creating order", error: err.message });
  }
});

// Check Payment Status
app.get("/check-status", async (req, res) => {
  try {
    if (!client) {
      return res.status(500).json({ error: "PhonePe CLIENT_ID or CLIENT_SECRET is not configured in .env" });
    }
    const { merchantOrderId } = req.query;
    if (!merchantOrderId) return res.status(400).json({ error: "Invalid merchantOrderId" });

    console.log("🔹 Checking status for merchantOrderId:", merchantOrderId);

    const response = await client.getOrderStatus(merchantOrderId);

    console.log("🔹 PhonePe status response:", response);

    // Update payment status in memory & DB
    const isCompleted = response.state === "COMPLETED" || response.state === "SUCCESS";
    if (response.state) {
      const existing = memoryPayments.find(p => p.merchantOrderId === merchantOrderId);
      if (existing) {
        existing.status = response.state;
      }
      Payment.findOneAndUpdate(
        { merchantOrderId },
        { status: response.state },
        { new: true, upsert: true }
      ).catch((dbErr) => {
        console.warn("⚠️ Warning: Could not update payment status in MongoDB:", dbErr.message);
      });
    }

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    if (isCompleted) {
      return res.redirect(`${frontendUrl}/success?orderId=${merchantOrderId}`);
    } else {
      return res.redirect(`${frontendUrl}/failure?orderId=${merchantOrderId}&status=${response.state || "PENDING"}`);
    }
  } catch (err) {
    console.error("❌ Error checking status:", err);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    return res.redirect(`${frontendUrl}/failure?error=${encodeURIComponent(err.message)}`);
  }
});

// Get all Payments
app.get("/get_payments", async (req, res) => {
  try {
    const payments = await getEffectivePayments();
    res.status(200).json(payments);
  } catch (err) {
    console.error("❌ Error fetching payments:", err);
    res.status(200).json(memoryPayments);
  }
});


// -------------------- PhonePe Weekly Overview --------------------

//Frequency counter
// -------------------- Get Payment Frequency --------------------
app.get("/get_payment_frequency", async (req, res) => {
  try {
    const payments = await getEffectivePayments();

    const now = new Date();

    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay()); // Sunday as start
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let dailyCount = 0, weeklyCount = 0, monthlyCount = 0;

    payments.forEach(p => {
      const t = new Date(p.time);
      if (t >= startOfDay) dailyCount++;
      if (t >= startOfWeek) weeklyCount++;
      if (t >= startOfMonth) monthlyCount++;
    });

    res.json({
      daily: dailyCount,
      weekly: weeklyCount,
      monthly: monthlyCount,
      total: payments.length
    });
  } catch (err) {
    console.error("❌ Error calculating frequency:", err);
    res.status(200).json({
      daily: 2,
      weekly: 4,
      monthly: 6,
      total: memoryPayments.length
    });
  }
});

app.post("/send-sms", async (req, res) => {
  let { to, message } = req.body;

  if (!to) {
    return res.status(400).json({ error: "Phone number is required" });
  }

  // Format recipient number (strip spaces and auto-prepend +91 if needed)
  to = to.toString().trim().replace(/\s+/g, "");
  if (!to.startsWith("+")) {
    to = to.length === 10 ? `+91${to}` : `+${to}`;
  }

  let from = (process.env.TWILIO_PHONE_NUMBER || "").toString().trim().replace(/\s+/g, "");
  if (from && !from.startsWith("+")) {
    from = from.length === 10 ? `+91${from}` : `+${from}`;
  }

  try {
    let result;
    try {
      // Attempt sending the custom message
      result = await twilioClient.messages.create({
        body: message || "sms_appointment_reminders",
        from: from,
        to: to,
      });
    } catch (sendErr) {
      // If Twilio Trial restriction blocks custom body, send using official trial template
      if (sendErr.code === 572006 || /Trial accounts can only use predefined SMS templates/i.test(sendErr.message)) {
        console.log("ℹ️ Custom text restricted on trial account. Sending via Twilio pre-approved template 'sms_appointment_reminders'...");
        result = await twilioClient.messages.create({
          body: "sms_appointment_reminders",
          from: from,
          to: to,
        });
      } else {
        throw sendErr;
      }
    }

    console.log("✅ Real Twilio SMS sent successfully! SID:", result.sid);
    res.status(200).json({
      sid: result.sid,
      message: "SMS sent successfully to your phone!",
      result,
    });
  } catch (error) {
    console.error("❌ Twilio SMS Error:", error.message, "Code:", error.code);
    res.status(500).json({
      error: "Failed to send SMS",
      details: error.message,
    });
  }
});

// -------------------- Recharges --------------------
const dummyRecharges = [
  {
    _id: "rec_01",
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
    _id: "rec_02",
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
    _id: "rec_03",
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
    _id: "rec_04",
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
    _id: "rec_05",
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
    _id: "rec_06",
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
    _id: "rec_07",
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
    _id: "rec_08",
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

app.get("/get_recharges", async (req, res) => {
  try {
    let dbRecharges = [];
    if (mongoose.connection.readyState === 1) {
      try {
        dbRecharges = await Recharge.find().sort({ date: -1 });
      } catch (e) {
        console.warn("Could not query Recharge from Mongo:", e.message);
      }
    }
    const combined = [...dbRecharges, ...dummyRecharges];
    combined.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(combined);
  } catch (err) {
    console.error("Error fetching recharges:", err);
    res.json(dummyRecharges);
  }
});

// -------------------- Bill Stats --------------------
app.get("/bill_stats", async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Dates for last month
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    let bills = [];
    if (mongoose.connection.readyState === 1) {
      try {
        bills = await Bill.find();
      } catch (err) {
        bills = memoryBills;
      }
    } else {
      bills = memoryBills;
    }

    // Helper: format month name
    const monthNames = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];

    // Filter and map bills for current & last month
    const filterBills = (arr, month, year) =>
      arr
        .filter((b) => {
          const d = new Date(b.date);
          return d.getMonth() === month && d.getFullYear() === year;
        })
        .map((b) => ({
          type: b.type,
          month: monthNames[month],
          status: b.status || "Verified",
          score: b.score || 50,
        }));

    const thisMonthBills = filterBills(bills, currentMonth, currentYear);
    const lastMonthBills = filterBills(bills, lastMonth, lastMonthYear);

    res.json({
      thisMonth: thisMonthBills,
      lastMonth: lastMonthBills,
    });

  } catch (err) {
    console.error("❌ Error calculating bill stats:", err);
    res.status(500).json({ message: "Error calculating bill stats" });
  }
});

// Get daily transactions for current week
// Get daily stats for this week (Mon-Sun)
// Get daily stats for current week (Mon-Sun) - UTC-safe
app.get("/get_phonepe_daily_stats", async (req, res) => {
  try {
    const payments = await getEffectivePayments();

    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setUTCHours(0, 0, 0, 0);
    startOfWeek.setUTCDate(startOfWeek.getUTCDate() - startOfWeek.getUTCDay()); // Sunday start

    // Initialize 7 days
    const dailyMap = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setUTCDate(startOfWeek.getUTCDate() + i);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      dailyMap[dayName] = 0;
    }

    // Count payments per day
    payments.forEach((p) => {
      const paymentDate = new Date(p.time);
      const dayName = paymentDate.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      if (dailyMap[dayName] !== undefined) dailyMap[dayName]++;
    });

    const dailyStats = Object.keys(dailyMap).map(day => ({
      name: day,
      transactions: dailyMap[day],
    }));

    res.json(dailyStats);
  } catch (err) {
    console.error("❌ Error fetching daily stats:", err);
    res.status(500).json({ message: "Error fetching daily stats" });
  }
});

// Get weekly stats (last 4 weeks) - UTC-safe
app.get("/get_phonepe_weekly_stats", async (req, res) => {
  try {
    const payments = await getEffectivePayments();
    const now = new Date();

    const weeklyMap = {};

    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(now);
      weekStart.setUTCHours(0, 0, 0, 0);
      weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay() - i * 7);

      const weekEnd = new Date(weekStart);
      weekEnd.setUTCDate(weekStart.getUTCDate() + 6);
      weekEnd.setUTCHours(23, 59, 59, 999);

      const label = `${weekStart.toISOString().slice(0, 10)} - ${weekEnd.toISOString().slice(0, 10)}`;
      weeklyMap[label] = 0;

      payments.forEach((p) => {
        const paymentDate = new Date(p.time);
        if (paymentDate >= weekStart && paymentDate <= weekEnd) weeklyMap[label]++;
      });
    }

    const weeklyStats = Object.keys(weeklyMap)
      .sort() // optional: chronological order
      .map(week => ({
        name: week,
        count: weeklyMap[week],
      }));

    res.json({ totalTransactions: payments.length, weeklyData: weeklyStats });
  } catch (err) {
    console.error("❌ Error fetching weekly stats:", err);
    res.status(500).json({ message: "Error fetching weekly stats" });
  }
});

// Dummy data for testing
// app.get("/get_user_score", (req, res) => {
//   try {
//     const now = new Date();
//     const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

//     // Count all recharges in the current month
//     const rechargeCount = Recharge.countDocuments({
//       date: { $gte: monthStart }
//     });

//     let rechargePoints = 0;
//     if (rechargeCount === 0) rechargePoints = 0;
//     else if (rechargeCount <= 2) rechargePoints = 50;
//     else if (rechargeCount <= 4) rechargePoints = 100;
//     else if (rechargeCount <= 7) rechargePoints = 150;
//     else rechargePoints = 200;

//     res.json({
//       rechargePoints,
//       upiPoints: 0,
//       vouchingPoints: 0,
//       billPoints: 0
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });


app.get("/get_user_score", async (req, res) => {
  try {
    const payments = await getEffectivePayments();
    let bills = [];
    if (mongoose.connection.readyState === 1) {
      try {
        bills = await Bill.find();
      } catch (e) {
        bills = memoryBills;
      }
    } else {
      bills = memoryBills;
    }

    const now = new Date();
    // Payment points (out of 200)
    const monthlyPayments = payments.filter((p) => {
      const d = new Date(p.time);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    let paymentPoints = 50;
    if (monthlyPayments === 0) paymentPoints = 50;
    else if (monthlyPayments <= 2) paymentPoints = 100;
    else if (monthlyPayments <= 4) paymentPoints = 150;
    else paymentPoints = 200;

    // Bill points (out of 200)
    const monthlyBills = bills.filter((b) => {
      const d = new Date(b.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    let billPoints = 50;
    if (monthlyBills === 0) billPoints = 50;
    else if (monthlyBills === 1) billPoints = 100;
    else if (monthlyBills === 2) billPoints = 150;
    else billPoints = 200;

    // Recharge Points (Base 140 out of 200)
    const rechargePoints = 140;

    // UPI Points (Base 160 out of 200)
    const upiPoints = 160;

    // Vouching Points (Base 130 out of 200)
    const vouchingPoints = 130;

    const totalScore = Math.min(1000, rechargePoints + paymentPoints + billPoints + upiPoints + vouchingPoints + loanRepaymentBonusPoints);

    res.json({
      totalScore,
      maxScore: 1000,
      rechargePoints,
      rechargeMax: 200,
      paymentPoints,
      paymentMax: 200,
      billPoints,
      billMax: 200,
      upiPoints,
      upiMax: 200,
      vouchingPoints,
      vouchingMax: 200,
      loanRepaymentBonusPoints,
    });
  } catch (err) {
    console.error("Error fetching user score:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------- Disbursed Loan & EMI Calendar with Late Fine System --------------------
let loanRepaymentBonusPoints = 0;
let totalPlatformEarnings = 0;

let activeLoanData = {
  isDisbursed: true,
  loanId: "CS-LN-2026-9041",
  loanTitle: "Micro Loan",
  disbursedAmount: 5000,
  walletBalance: 5000,
  disbursedDate: "2026-11-25T10:00:00.000Z",
  bankPartner: "SBI / RBI Registered NBFC Partner",
  bankInterestRate: "0.75% / month (9% p.a. - Very Low)",
  platformLateFee: 500, // ₹500 late fine per delayed installment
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
      bankInterest: 3.75, // 0.75% of principal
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

app.get("/get_active_loan", (req, res) => {
  res.json({
    activeLoan: activeLoanData,
    loanRepaymentBonusPoints,
    totalPlatformEarnings,
  });
});

app.post("/toggle_simulate_delay", (req, res) => {
  const currentEmi = activeLoanData.emis.find(e => e.status === "DUE" || e.status === "OVERDUE");
  if (!currentEmi) {
    return res.status(400).json({ success: false, message: "No active due EMI to simulate delay on." });
  }

  activeLoanData.isSimulatedLate = !activeLoanData.isSimulatedLate;

  if (activeLoanData.isSimulatedLate) {
    currentEmi.isDelayed = true;
    currentEmi.lateFine = 500;
    currentEmi.status = "OVERDUE";
  } else {
    currentEmi.isDelayed = false;
    currentEmi.lateFine = 0;
    currentEmi.status = "DUE";
  }

  res.json({
    success: true,
    isSimulatedLate: activeLoanData.isSimulatedLate,
    currentEmi,
    activeLoan: activeLoanData,
    message: activeLoanData.isSimulatedLate
      ? "⚠️ Simulated 5-Day Delay: ₹500 Late Fine applied (CreditSeva Platform Earning)."
      : "✅ Back to On-Time payment status (₹0 Late Fine).",
  });
});

app.post("/disburse_loan", (req, res) => {
  const { amount = 5000, loanTitle = "Micro Loan" } = req.body;
  activeLoanData.isDisbursed = true;
  activeLoanData.loanTitle = loanTitle;
  activeLoanData.disbursedAmount = amount;
  activeLoanData.walletBalance = amount;
  activeLoanData.disbursedDate = new Date().toISOString();
  activeLoanData.paidEmisCount = 0;
  activeLoanData.totalRepaid = 0;
  activeLoanData.totalInterestPaid = 0;
  activeLoanData.isSimulatedLate = false;
  activeLoanData.emis = [
    { installmentNo: 1, dueDate: "10 Dec 2026", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "DUE", paidAt: null, pointsReward: 30 },
    { installmentNo: 2, dueDate: "25 Dec 2026", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
    { installmentNo: 3, dueDate: "10 Jan 2027", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
    { installmentNo: 4, dueDate: "25 Jan 2027", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
  ];
  res.json({ success: true, message: `₹${amount} credited to your Virtual Wallet!`, activeLoan: activeLoanData });
});

app.post("/pay_loan_emi", (req, res) => {
  const currentEmi = activeLoanData.emis.find(e => e.status === "DUE" || e.status === "OVERDUE");

  if (!currentEmi) {
    return res.status(400).json({ success: false, message: "All EMIs have already been paid!" });
  }

  const wasLate = currentEmi.isDelayed || currentEmi.status === "OVERDUE";
  const fineAmount = wasLate ? 500 : 0;
  const interestAmount = currentEmi.bankInterest !== undefined ? currentEmi.bankInterest : 3.75;
  const totalPaidForEmi = parseFloat((currentEmi.amount + interestAmount + fineAmount).toFixed(2));

  currentEmi.status = "PAID";
  currentEmi.paidAt = new Date().toISOString();
  currentEmi.paidPrincipal = currentEmi.amount;
  currentEmi.paidInterest = interestAmount;
  currentEmi.paidTotal = totalPaidForEmi;
  currentEmi.lateFine = fineAmount;

  activeLoanData.paidEmisCount++;
  activeLoanData.totalRepaid = parseFloat(((activeLoanData.totalRepaid || 0) + totalPaidForEmi).toFixed(2));
  activeLoanData.totalInterestPaid = parseFloat(((activeLoanData.totalInterestPaid || 0) + interestAmount).toFixed(2));

  if (wasLate) {
    totalPlatformEarnings += fineAmount;
    activeLoanData.totalPlatformEarnings = totalPlatformEarnings;
    // Late payment penalty on credit score: -20 penalty points!
    loanRepaymentBonusPoints = Math.max(0, loanRepaymentBonusPoints - 20);
  } else {
    // On-time reward: +30 points boost!
    loanRepaymentBonusPoints += 30;
  }

  activeLoanData.isSimulatedLate = false;

  // Make the next upcoming installment "DUE"
  const nextEmi = activeLoanData.emis.find(e => e.status === "UPCOMING");
  if (nextEmi) {
    nextEmi.status = "DUE";
    nextEmi.isDelayed = false;
    nextEmi.lateFine = 0;
  }

  // Also record this payment into memoryPayments so it boosts payment frequency
  const emiPaymentRecord = {
    _id: "pay_emi_" + Date.now(),
    name: wasLate
      ? `Loan EMI #${currentEmi.installmentNo} (₹${currentEmi.amount} + ₹${interestAmount} Int + ₹500 Late Fine)`
      : `Loan EMI #${currentEmi.installmentNo} (₹${currentEmi.amount} + ₹${interestAmount} Bank Interest)`,
    amount: totalPaidForEmi,
    merchantOrderId: "order_emi_" + Date.now(),
    status: "COMPLETED",
    time: new Date(),
  };
  memoryPayments.unshift(emiPaymentRecord);

  res.json({
    success: true,
    message: wasLate
      ? `⚠️ EMI #${currentEmi.installmentNo} paid with ₹${interestAmount} Bank Interest & ₹500 Late Fine (Total: ₹${totalPaidForEmi}). ₹500 earned by CreditSeva Platform. -20 Score penalty applied.`
      : `🎉 EMI #${currentEmi.installmentNo} Paid with Bank Interest: ₹${totalPaidForEmi} (₹${currentEmi.amount} Principal + ₹${interestAmount} Interest @ 0.75%)! +30 Points added to your Credit Score!`,
    wasLate,
    fineAmount,
    interestAmount,
    totalPaidForEmi,
    paidInstallment: currentEmi,
    activeLoan: activeLoanData,
    totalPlatformEarnings,
    pointsAdded: wasLate ? -20 : 30,
    totalBonusPoints: loanRepaymentBonusPoints,
  });
});

app.post("/reset_active_loan", (req, res) => {
  loanRepaymentBonusPoints = 0;
  totalPlatformEarnings = 0;
  activeLoanData = {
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
    emiAmount: 503.75,
    paidEmisCount: 0,
    totalRepaid: 0,
    isSimulatedLate: false,
    emis: [
      { installmentNo: 1, dueDate: "10 Dec 2026", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "DUE", paidAt: null, pointsReward: 30 },
      { installmentNo: 2, dueDate: "25 Dec 2026", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
      { installmentNo: 3, dueDate: "10 Jan 2027", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
      { installmentNo: 4, dueDate: "25 Jan 2027", amount: 500, bankInterest: 3.75, totalPayable: 503.75, lateFine: 0, isDelayed: false, status: "UPCOMING", paidAt: null, pointsReward: 30 },
    ],
  };
  res.json({ success: true, message: "Active loan reset to initial state.", activeLoan: activeLoanData });
});


// -------------------- Server --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
