import { refreshToken } from "../service/FetchToken.js";
import dotenv from "dotenv";

dotenv.config();

const USERS = [
  { username: "posmaster@gmail.com", password: "1234" },
  { username: "username", password: "password" },
];

export async function login(req, res) {
  const { username, password } = req.body;

  const user = USERS.find((u) => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

  const token = await refreshToken();
  if (!token) return res.status(500).json({ success: false, message: "Failed to refresh token" });

  res.json({ success: true, message: "Login successful", token });
}
