import { refreshToken } from "../service/FetchToken.js";
import { pool } from "../config/db.js";

export async function login(req, res) {
  const { username, password } = req.body;

  try {
    const [rows] = await pool.execute(
      "SELECT * FROM usersdata WHERE Email = ? AND FullName = ?",
      [username, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = rows[0]; 

   
    let token = "local_dummy_token_123456789";
    try {
        const fetchedToken = await refreshToken();
        if (fetchedToken) token = fetchedToken;
    } catch (err) {
        console.log("⚠️ External token fetch failed, using local dummy token.");
    }

    res.json({ 
      success: true, 
      message: "Login successful", 
      token: token, 
      user: { 
        email: user.Email, 
        role: user.Roles,
        id: user.Id
      } 
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
}