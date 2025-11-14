import mongoose from "mongoose";

const QueueSchema = new mongoose.Schema({
  recordType: String, 
  payload: Object, 
  status: {type: String, enum: ["synced", "not-synced"], default: "not-synced"},
  createdAt: { type: Date, default: Date.now },
  syncedAt: Date,
});

const Queue = mongoose.model("Queue", QueueSchema);

export default Queue;
