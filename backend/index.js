// import express from 'express';
// import cors from 'cors';
// import mongoose from 'mongoose';

// import {randomUUID} from 'crypto';
// import dotenv from 'dotenv';
// import { StandardCheckoutClient } from 'pg-sdk-node';
// import { StandardCheckoutPayRequest } from 'pg-sdk-node';   
// import { Env } from 'pg-sdk-node';  
// dotenv.config();
// const app = express();
// app.use(express.json());
// app.use(cors());

// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch(err => console.error("❌ MongoDB connection failed:", err));

// const userSchema = new mongoose.Schema({
//     name: String,
//     email: String,
// });

// const User = mongoose.model('User', userSchema);
// app.post('/add',async (req, res) => {
//     const user = new User(req.body);
//     await user.save();
//     res.send("User added successfully");
// })


// const clientId = process.env.CLIENT_ID;
// const clientSecret = process.env.CLIENT_SECRET;
// const clientVersion = 1;
// const env = Env.SANDBOX; // Use Env.PRODUCTION for production environment
// const client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);

// app.post('/create_order', async (req, res) => {

//     try{
//         const { amount } = req.body;
//         if(!amount || amount <= 0) {
//             return res.status(400).json({ error: 'Invalid amount' });
//         }
//         const merchantOrderId = randomUUID();
//         const redirectUrl = `http://localhost:5000/check-status?merchantOrderId=${merchantOrderId}`;
//         const request = StandardCheckoutPayRequest.builder().merchantOrderId(merchantOrderId).amount(amount).redirectUrl(redirectUrl).build();
//         const response = await client.pay(request);
//         return res.json({ checkoutPageUrl: response.redirectUrl });
//     }catch(err){
//         console.error("error create order"+err);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// })

// app.get('/check-status', async (req, res) => {
//     try{
//         const { merchantOrderId } = req.query;
//         if(!merchantOrderId) {
//             return res.status(400).json({ error: 'Invalid merchantOrderId' });
//         }
//         const response = await client.getOrderStatus(merchantOrderId);
//         const status = response.state
//         if(status === "COMPLETED"){
//             return res.redirect("http://localhost:5173/success");
//         }else{
//             return res.redirect("http://localhost:5173/failure");
//         }
//     }catch(err){
//         console.error("error check status"+err);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// })

// app.listen(5000, () => {
//     console.log('Server is running on port 5000');
// });




// import express from "express";
// import cors from "cors";
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import { StandardCheckoutClient, StandardCheckoutPayRequest, Env } from "pg-sdk-node";
// import { randomUUID } from "crypto";

// dotenv.config();

// const app = express();
// app.use(express.json());
// app.use(cors());

// // -------------------- MongoDB --------------------
// mongoose.connect("mongodb://localhost:27017/creditSeva");
// mongoose.connection.on("connected", () => console.log("✅ Connected to MongoDB"));
// mongoose.connection.on("error", (err) => console.error("❌ MongoDB connection error:", err));

// const paymentSchema = new mongoose.Schema({
//   name: String,
//   amount: Number,
//   merchantOrderId: String,
//   status: { type: String, default: "PENDING" },
//   time: { type: Date, default: Date.now },
// });
// const Payment = mongoose.model("Payment", paymentSchema);

// // -------------------- PhonePe SDK --------------------
// const clientId = process.env.CLIENT_ID;
// const clientSecret = process.env.CLIENT_SECRET;
// const env = Env.SANDBOX; // Use Env.PRODUCTION for live
// const clientVersion = 1;

// if (!clientId || !clientSecret) {
//   console.error("❌ CLIENT_ID or CLIENT_SECRET not set in .env");
//   process.exit(1);
// }

// const client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);

// // -------------------- Routes --------------------

// // Create Payment Order
// app.post("/create_order", async (req, res) => {
//   try {
//     const { amount, name } = req.body;
//     if (!amount || !name) return res.status(400).json({ message: "Amount & Name required" });

//     const merchantOrderId = randomUUID();

//     // Save payment first
//     const newPayment = new Payment({ name, amount, merchantOrderId });
//     await newPayment.save();

//     // Build PhonePe request
//     const request = StandardCheckoutPayRequest.builder()
//       .merchantOrderId(merchantOrderId)
//       .amount(amount * 100) // in paise
//       .redirectUrl("http://localhost:5173/payment-success")
//       .build();

//     console.log("🔹 Initiating PhonePe payment with merchantOrderId:", merchantOrderId);

//     const response = await client.pay(request);

//     console.log("🔹 PhonePe response:", response);

//     if (!response || !response.redirectUrl) {
//       return res.status(500).json({ message: "Payment initiation failed. Check Client ID, Client Secret, or Redirect URL." });
//     }

//     res.json({ checkoutPageUrl: response.redirectUrl, merchantOrderId });
//   } catch (err) {
//     console.error("❌ Error creating order:", err);
//     res.status(500).json({ message: "Error creating order", error: err.message });
//   }
// });

// // Check Payment Status
// app.get("/check-status", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.query;
//     if (!merchantOrderId) return res.status(400).json({ error: "Invalid merchantOrderId" });

//     console.log("🔹 Checking status for merchantOrderId:", merchantOrderId);

//     const response = await client.getOrderStatus(merchantOrderId);

//     console.log("🔹 PhonePe status response:", response);

//     // Update payment status in DB
//     if (response.state) {
//       await Payment.findOneAndUpdate(
//         { merchantOrderId },
//         { status: response.state },
//         { new: true }
//       );
//     }

//     if (response.state === "COMPLETED") {
//       return res.redirect("http://localhost:5173/success");
//     } else {
//       return res.redirect("http://localhost:5173/failure");
//     }
//   } catch (err) {
//     console.error("❌ Error checking status:", err);
//     res.status(500).json({ error: "Internal Server Error", message: err.message });
//   }
// });

// // Get all Payments
// app.get("/get_payments", async (req, res) => {
//   try {
//     const payments = await Payment.find().sort({ time: -1 });
//     res.status(200).json(payments);
//   } catch (err) {
//     console.error("❌ Error fetching payments:", err);
//     res.status(500).json({ message: "Error fetching payments", error: err.message });
//   }
// });


// //Frequency counter
// // -------------------- Get Payment Frequency --------------------
// app.get("/get_payment_frequency", async (req, res) => {
//   try {
//     const payments = await Payment.find();

//     // Current date
//     const now = new Date();

//     // Filter payments for different time ranges
//     const oneDayAgo = new Date(now);
//     oneDayAgo.setDate(now.getDate() - 1);

//     const oneWeekAgo = new Date(now);
//     oneWeekAgo.setDate(now.getDate() - 7);

//     const oneMonthAgo = new Date(now);
//     oneMonthAgo.setMonth(now.getMonth() - 1);

//     const dailyCount = payments.filter(p => p.time >= oneDayAgo).length;
//     const weeklyCount = payments.filter(p => p.time >= oneWeekAgo).length;
//     const monthlyCount = payments.filter(p => p.time >= oneMonthAgo).length;

//     res.json({
//       daily: dailyCount,
//       weekly: weeklyCount,
//       monthly: monthlyCount,
//       total: payments.length
//     });
//   } catch (err) {
//     console.error("❌ Error calculating frequency:", err);
//     res.status(500).json({ message: "Error calculating frequency" });
//   }
// });


// // -------------------- Server --------------------
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));



// import express from "express";
// import cors from "cors";
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import { StandardCheckoutClient, StandardCheckoutPayRequest, Env } from "pg-sdk-node";
// import { randomUUID } from "crypto";
// import twilio from "twilio";

// dotenv.config();

// const app = express();
// app.use(express.json());
// app.use(cors());


// const accountSid = process.env.TWILIO_ACCOUNT_SID;
// const authToken = process.env.TWILIO_AUTH_TOKEN;
// const twilioClient = new twilio(accountSid, authToken);

// // -------------------- MongoDB --------------------
// mongoose.connect("mongodb://localhost:27017/creditSeva");
// mongoose.connection.on("connected", () => console.log("✅ Connected to MongoDB"));
// mongoose.connection.on("error", (err) => console.error("❌ MongoDB connection error:", err));

// const paymentSchema = new mongoose.Schema({
//   name: String,
//   amount: Number,
//   merchantOrderId: String,
//   status: { type: String, default: "PENDING" },
//   time: { type: Date, default: Date.now },
// });
// const Payment = mongoose.model("Payment", paymentSchema);

// // -------------------- PhonePe SDK --------------------
// const clientId = process.env.CLIENT_ID;
// const clientSecret = process.env.CLIENT_SECRET;
// const env = Env.SANDBOX; // Use Env.PRODUCTION for live
// const clientVersion = 1;

// if (!clientId || !clientSecret) {
//   console.error("❌ CLIENT_ID or CLIENT_SECRET not set in .env");
//   process.exit(1);
// }

// const client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);

// // -------------------- Routes --------------------

// // Create Payment Order
// app.post("/create_order", async (req, res) => {
//   try {
//     const { amount, name } = req.body;
//     if (!amount || !name) return res.status(400).json({ message: "Amount & Name required" });

//     const merchantOrderId = randomUUID();

//     // Save payment first
//     const newPayment = new Payment({ name, amount, merchantOrderId });
//     await newPayment.save();

//     // Build PhonePe request
//     const request = StandardCheckoutPayRequest.builder()
//       .merchantOrderId(merchantOrderId)
//       .amount(amount * 100) // in paise
//       .redirectUrl("http://localhost:5173/payment-success")
//       .build();

//     console.log("🔹 Initiating PhonePe payment with merchantOrderId:", merchantOrderId);

//     const response = await client.pay(request);

//     console.log("🔹 PhonePe response:", response);

//     if (!response || !response.redirectUrl) {
//       return res.status(500).json({ message: "Payment initiation failed. Check Client ID, Client Secret, or Redirect URL." });
//     }

//     res.json({ checkoutPageUrl: response.redirectUrl, merchantOrderId });
//   } catch (err) {
//     console.error("❌ Error creating order:", err);
//     res.status(500).json({ message: "Error creating order", error: err.message });
//   }
// });

// // Check Payment Status
// app.get("/check-status", async (req, res) => {
//   try {
//     const { merchantOrderId } = req.query;
//     if (!merchantOrderId) return res.status(400).json({ error: "Invalid merchantOrderId" });

//     console.log("🔹 Checking status for merchantOrderId:", merchantOrderId);

//     const response = await client.getOrderStatus(merchantOrderId);

//     console.log("🔹 PhonePe status response:", response);

//     // Update payment status in DB
//     if (response.state) {
//       await Payment.findOneAndUpdate(
//         { merchantOrderId },
//         { status: response.state },
//         { new: true }
//       );
//     }

//     if (response.state === "COMPLETED") {
//       return res.redirect("http://localhost:5173/success");
//     } else {
//       return res.redirect("http://localhost:5173/failure");
//     }
//   } catch (err) {
//     console.error("❌ Error checking status:", err);
//     res.status(500).json({ error: "Internal Server Error", message: err.message });
//   }
// });

// // Get all Payments
// app.get("/get_payments", async (req, res) => {
//   try {
//     const payments = await Payment.find().sort({ time: -1 });
//     res.status(200).json(payments);
//   } catch (err) {
//     console.error("❌ Error fetching payments:", err);
//     res.status(500).json({ message: "Error fetching payments", error: err.message });
//   }
// });


// //Frequency counter
// // -------------------- Get Payment Frequency --------------------
// app.get("/get_payment_frequency", async (req, res) => {
//   try {
//     const payments = await Payment.find();

//     // Current date
//     const now = new Date();

//     // Filter payments for different time ranges
//     const oneDayAgo = new Date(now);
//     oneDayAgo.setDate(now.getDate() - 1);

//     const oneWeekAgo = new Date(now);
//     oneWeekAgo.setDate(now.getDate() - 7);

//     const oneMonthAgo = new Date(now);
//     oneMonthAgo.setMonth(now.getMonth() - 1);

//     const dailyCount = payments.filter(p => p.time >= oneDayAgo).length;
//     const weeklyCount = payments.filter(p => p.time >= oneWeekAgo).length;
//     const monthlyCount = payments.filter(p => p.time >= oneMonthAgo).length;

//     res.json({
//       daily: dailyCount,
//       weekly: weeklyCount,
//       monthly: monthlyCount,
//       total: payments.length
//     });
//   } catch (err) {
//     console.error("❌ Error calculating frequency:", err);
//     res.status(500).json({ message: "Error calculating frequency" });
//   }
// });

// app.post("/send-sms", async (req, res) => {
//   const { to, message } = req.body;

//   if (!to || !message) {
//     return res.status(400).json({ error: "Phone number and message are required" });
//   }

//   try {
//     const result = await twilioClient.messages.create({
//       body: message,
//       from: process.env.TWILIO_PHONE_NUMBER, // e.g. "+1234567890"
//       to: to,
//     });

//     res.status(200).json({
//       sid: result.sid,
//       message: "SMS sent successfully",
//       result,
//     });
//   } catch (error) {
//     console.error("❌ SMS Error:", error.message);
//     res.status(500).json({
//       error: "Failed to send SMS",
//       details: error.message,
//     });
//   }
// });


// // -------------------- Server --------------------
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));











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

const upload = multer({ storage });
// Upload endpoint
app.post("/upload_bill", upload.single("file"), async (req, res) => {
  try {
    const { type, date } = req.body;
    if (!req.file || !type || !date) {
      return res.status(400).json({ message: "File, type, and date are required" });
    }

    const newBill = new Bill({
      type,
      date,
      filePath: req.file.path,
    });
    await newBill.save();

    res.status(200).json({
      message: "Bill uploaded successfully",
      bill: newBill,
    });
  } catch (error) {
    console.error("❌ Error uploading bill:", error);
    res.status(500).json({ message: "Error uploading bill", error: error.message });
  }
});

// Fetch all bills
app.get("/get_bills", async (req, res) => {
  try {
    const bills = await Bill.find().sort({ uploadTime: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: "Error fetching bills" });
  }
});

// -------------------- MongoDB --------------------
// mongoose.connect("mongodb://localhost:27017/creditSeva");
// mongoose.connection.on("connected", () => console.log("✅ Connected to MongoDB"));
// mongoose.connection.on("error", (err) => console.error("❌ MongoDB connection error:", err));


mongoose.connect(process.env.MONGO_URI, {
  dbName: "creditSeva",      // <-- your database name
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.on("connected", () =>
  console.log("✅ Connected to MongoDB Atlas")
);

mongoose.connection.on("error", (err) =>
  console.error("❌ MongoDB connection error:", err)
);

const paymentSchema = new mongoose.Schema({
  name: String,
  amount: Number,
  merchantOrderId: String,
  status: { type: String, default: "PENDING" },
  time: { type: Date, default: Date.now },
});
const Payment = mongoose.model("Payment", paymentSchema);

// -------------------- PhonePe SDK --------------------
const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const env = Env.SANDBOX; // Use Env.PRODUCTION for live
const clientVersion = 1;

if (!clientId || !clientSecret) {
  console.error("❌ CLIENT_ID or CLIENT_SECRET not set in .env");
  process.exit(1);
}

const client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);

// -------------------- Routes --------------------

// Create Payment Order
app.post("/create_order", async (req, res) => {
  try {
    const { amount, name } = req.body;
    if (!amount || !name) return res.status(400).json({ message: "Amount & Name required" });

    const merchantOrderId = randomUUID();

    // Save payment first
    const newPayment = new Payment({ name, amount, merchantOrderId });
    await newPayment.save();

    // Build PhonePe request
    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount * 100) // in paise
      .redirectUrl("http://localhost:5173/payment-success")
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
    const { merchantOrderId } = req.query;
    if (!merchantOrderId) return res.status(400).json({ error: "Invalid merchantOrderId" });

    console.log("🔹 Checking status for merchantOrderId:", merchantOrderId);

    const response = await client.getOrderStatus(merchantOrderId);

    console.log("🔹 PhonePe status response:", response);

    // Update payment status in DB
    if (response.state) {
      await Payment.findOneAndUpdate(
        { merchantOrderId },
        { status: response.state },
        { new: true }
      );
    }

    if (response.state === "COMPLETED") {
      return res.redirect(`${process.env.FRONTEND_URL}/success`);

    } else {
      return res.redirect("http://localhost:5173/failure");
    }
  } catch (err) {
    console.error("❌ Error checking status:", err);
    res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
});

// Get all Payments
app.get("/get_payments", async (req, res) => {
  try {
    const payments = await Payment.find().sort({ time: -1 });
    res.status(200).json(payments);
  } catch (err) {
    console.error("❌ Error fetching payments:", err);
    res.status(500).json({ message: "Error fetching payments", error: err.message });
  }
});


// -------------------- PhonePe Weekly Overview --------------------

//Frequency counter
// -------------------- Get Payment Frequency --------------------
app.get("/get_payment_frequency", async (req, res) => {
  try {
    const payments = await Payment.find();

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
    res.status(500).json({ message: "Error calculating frequency" });
  }
});

app.post("/send-sms", async (req, res) => {
  const { to, message } = req.body;

  if (!to || !message) {
    return res.status(400).json({ error: "Phone number and message are required" });
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER, // e.g. "+1234567890"
      to: to,
    });

    res.status(200).json({
      sid: result.sid,
      message: "SMS sent successfully",
      result,
    });
  } catch (error) {
    console.error("❌ SMS Error:", error.message);
    res.status(500).json({
      error: "Failed to send SMS",
      details: error.message,
    });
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

    const bills = await Bill.find(); // fetch all bills from DB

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
          status: b.status || "", // keep empty for now
          score: b.score || "",   // keep empty for now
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
    const payments = await Payment.find();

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
    const payments = await Payment.find();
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
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // ✅ Wait for MongoDB query to finish
    const rechargeCount = await Recharge.countDocuments({
      date: { $gte: monthStart },
    });

    // ✅ Calculate recharge points based on count
    let rechargePoints = 0;
    if (rechargeCount === 0) rechargePoints = 0;
    else if (rechargeCount <= 2) rechargePoints = 50;
    else if (rechargeCount <= 4) rechargePoints = 100;
    else if (rechargeCount <= 7) rechargePoints = 150;
    else rechargePoints = 200;

    // ✅ Send all score components
    res.json({
      rechargePoints,
      upiPoints: 0,
      vouchingPoints: 0,
      billPoints: 0,
    });
  } catch (err) {
    console.error("Error fetching user score:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// -------------------- Server --------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
