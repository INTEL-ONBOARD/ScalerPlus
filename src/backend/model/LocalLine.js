import mongoose from "mongoose";

const LocalLineSchema = new mongoose.Schema({
  id: { type: Number, unique: true, required: true },
  line_name: String,
  line_master: String,
  vehicle_type: String,
  vehicle_number: String,
  vehicle: String,
  amount_per_kg: Number,
  starting_amount: Number,
  intial_leaf_count: Number,
  maximum_amount: Number,
  bank_account: String,
  amount_to_be_credited_monthly: Number,
  created_at: { type: Date, },
  updated_at: { type: Date, },
  status: String,
  is_deleted: Boolean,
  createdAt: { type: Date, },
  updatedAt: { type: Date, },
});

const LocalLine = mongoose.model("LocalLine", LocalLineSchema);
export default LocalLine;
