import mongoose from "mongoose";

const LeafStation2Schema = new mongoose.Schema({
  leaf_handover_date: String,
  factory: String,
  transportlinename: String,
  transportagent: String,
  leaf_weight_officer: String,
  supervisor: String,
  membernumber: String,
  premembernumber: String,
  bag_count: Number,
  box_count: Number,
  real_weight: Number,
  total_weight: Number,
  nomal_leaf_weight: Number,
  gold_leaf_weight: Number,
  wathurata: Number,
  morapuwata: Number,
  thambimata: Number,
  rejected: Number,
  bag_weight: Number,
  box_weight: Number,
  final_green_leaf_count: Number,
  final_gold_leaf_count: Number,
  updated_user: String,
}, { timestamps: true });

const LeafStation2 = mongoose.model("LeafStation2", LeafStation2Schema);

export default LeafStation2;
