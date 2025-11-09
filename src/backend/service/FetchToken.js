import axios from "axios";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const API_URL = "https://api.teacoop.lk/api/v1/thirdPartyLogin";

export async function refreshToken() {
  try {
    const payload = {
      username: process.env.TEACOOP_USERNAME,
      password: process.env.TEACOOP_PASSWORD,
    };

    const res = await axios.post(API_URL, payload);
    const token = res.data?.token || res.data?.access_token;

    if (!token) throw new Error("No token found in response");

    // Save the token to .env
    let envContent = fs.readFileSync(".env", "utf-8");
    envContent = envContent.replace(/TEACOOP_TOKEN=.*/g, `TEACOOP_TOKEN=${token}`);
    fs.writeFileSync(".env", envContent);

    console.log("✅ Token refreshed and saved to .env");
    return token;
  } catch (err) {
    console.error("❌ Error refreshing token:", err.message);
    return null;
  }
}
