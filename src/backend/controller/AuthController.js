import { refreshToken } from "../service/FetchToken.js";
import User from "../model/User.js";
import dotenv from "dotenv";

dotenv.config();

export async function login(req, res) {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });
  if (user.password !== password) {
    return res.status(401).json({ success: false, message: "Invalid password" });
  }

  const token = await refreshToken();
  if (!token) return res.status(500).json({ success: false, message: "Failed to refresh token" });

  res.json({
    success: true, message: "Login successful", token,
    user: {
      id: user._id,
      username: user.username,
      name: user.name,
      email: user.email
    }
  });
}
