import LoginLog from "../model/LoginLog.js";

export const logLogin = async (req, res) => {
    try {
        const { username, destination, status } = req.body;
        await LoginLog.create({ username, destination, status });
        res.json({ success: true, message: "Log saved" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to save log" });
    }
};
