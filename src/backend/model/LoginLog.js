import mongoose from "mongoose";

const LoginLogSchema = new mongoose.Schema({
    username: { type: String },
    destination: { type: String, required: true },
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
});

export default mongoose.model("LoginLog", LoginLogSchema);
