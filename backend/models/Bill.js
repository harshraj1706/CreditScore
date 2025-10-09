import mongoose from "mongoose";

const billSchema = new mongoose.Schema({
  type: { type: String, required: true }, // "electricity", "water", "gas"
  date: { type: Date, required: true },
  status: { type: String, default: "" },  // "Verified", "Pending", etc.
  score: { type: Number, default: 0 },
  fileUrl: { type: String }, // optional file path or URL
});

const Bill = mongoose.model("Bill", billSchema);
export default Bill;
