import mongoose from "mongoose";

const billSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // "electricity", "water", "gas"
    date: { type: Date, required: true },
    status: { type: String, default: "Verified" }, // "Verified", "Pending", etc.
    score: { type: Number, default: 50 },
    filePath: { type: String },
    fileUrl: { type: String },
  },
  { timestamps: true }
);

const Bill = mongoose.models.Bill || mongoose.model("Bill", billSchema);
export default Bill;
