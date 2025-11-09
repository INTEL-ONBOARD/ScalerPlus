import mongoose from "mongoose";

const QueueSchema = new mongoose.Schema({
  recordType: String,     // e.g. "station2"
  payload: Object,        // full record data
  createdAt: { type: Date, default: Date.now },
});

const Queue = mongoose.model("Queue", QueueSchema);

export default Queue;
