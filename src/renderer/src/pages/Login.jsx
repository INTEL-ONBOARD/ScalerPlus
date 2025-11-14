import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import logo from "../assets/teacoop_logo.png";
import ExitHeader from "../components/ExitHeader";
import CustomAlert from "../components/CustomAlert";
import SessionContext from "../contexts/UserContext";

export default function Login() {
    const { setUser, setToken } = useContext(SessionContext);
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const navigate = useNavigate();


    const saveLoginLog = async (destination, status) => {
        try {
            await axios.post("http://localhost:5000/api/loginlogs", {
                username,
                destination,
                status
            });
        } catch (err) {
            console.error("Failed to save login log:", err);
        }
    };

    const handleSec1 = async () => {
        if (!username || !password) {
            setAlertMessage("කරුණාකර නිවැරදි තොරතුරු ඇතුලත් කරන්න");
            saveLoginLog("station1", "failed");
            return;
        }
        try {
            const res = await axios.post("http://localhost:5000/api/login", { username, password });

            if (res.data.success) {
                setAlertMessage("ඇතුල් වීම සාර්ථකයි!");
                //console.log("teacoopToken", res.data.token);
                saveLoginLog("station1", "success");
                setUser(res.data.user);
                setToken(res.data.token);
                navigate("/station1");
                window.open("/customer", "_blank");
            }
        } catch (err) {
            setAlertMessage(err.response?.data?.message || "Login failed");
            saveLoginLog("station1", "failed");
        }

    };

    const handleSec2 = async () => {
        if (!username || !password) {
            setAlertMessage("කරුණාකර නිවැරදි තොරතුරු ඇතුලත් කරන්න");
            saveLoginLog("station2", "failed");
            return;
        }
        try {
            const res = await axios.post("http://localhost:5000/api/login", { username, password });

            if (res.data.success) {
                setAlertMessage("ඇතුල් වීම සාර්ථකයි!");
                saveLoginLog("station2", "success");
                setUser(res.data.user);
                setToken(res.data.token);
                //console.log("teacoopToken", res.data.token);
                navigate("/station2");
            }
        } catch (err) {
            setAlertMessage(err.response?.data?.message || "Login failed");
            saveLoginLog("station2", "failed");
        }

    };

    const handleAdmin = async () => {
        if (!username || !password) {
            setAlertMessage("කරුණාකර නිවැරදි තොරතුරු ඇතුලත් කරන්න");
            saveLoginLog("admin", "failed");
            return;
        }
        try {
            const res = await axios.post("http://localhost:5000/api/login", { username, password });

            if (res.data.success) {
                setAlertMessage("ඇතුල් වීම සාර්ථකයි!");
                saveLoginLog("admin", "success");
                setUser(res.data.user);
                setToken(res.data.token);
                //console.log("teacoopToken", res.data.token);
                navigate("/admin");
            }
        } catch (err) {
            setAlertMessage(err.response?.data?.message || "Login failed");
            saveLoginLog("admin", "failed");
        }

    };

    const handleUpdate = async () => {
        try {
            await axios.get("http://localhost:5000/api/localmembers/sync");
            await axios.get("http://localhost:5000/api/locallines/sync");

            console.log("Members and lines updated successfully");
        } catch (err) {
            console.error("Failed to update members or lines:", err);
        }

    };

    return (
        <div className="flex flex-col w-full h-screen bg-white">
            <ExitHeader />
            <div className="flex flex-col items-center justify-center flex-1 relative">
                <img
                    src={logo}
                    alt="Tea Coop Logo"
                    className="w-28 h-28 rounded-lg mb-8"
                />

                <form className="flex flex-col gap-2 w-96 text-black mb-28 mt-10" onSubmit={(e) => e.preventDefault()}>
                    <div className="flex flex-col">
                        <label className="text-xl mb-1 text-gray-400">පරිශීලක නාමය</label>
                        <input
                            type="text"
                            className="border border-gray-400 rounded-xl px-2 py-4 focus:ring-2 focus:ring-[#2ECC71] focus:outline-none"
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="text-xl mb-1 text-gray-400">මුරපදය</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="border border-gray-400 rounded-xl px-2 py-4 w-full focus:ring-2 focus:ring-[#2ECC71] focus:outline-none"
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="absolute right-3 top-5 text-gray-400"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-4">
                        <div className="flex flex-row gap-2 w-full">
                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center bg-[#2ECC71] text-white text-xl py-4 px-2 rounded-2xl hover:bg-green-600 transition"
                                onClick={handleSec1}
                            >
                                <ArrowRight size={24} className="ml-1" />  දළු කිරීම
                            </button>

                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center bg-[#2ECC71] text-white text-xl py-3 px-2 rounded-2xl hover:bg-green-600 transition"
                                onClick={handleSec2}
                            >
                                <ArrowRight size={24} className="ml-2" />  ගෝනි කිරීම
                            </button>
                        </div>


                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 bg-[#2ECC71] text-white text-xl py-4 rounded-2xl hover:bg-green-600 transition"
                            onClick={handleAdmin}
                        >
                            <ArrowRight size={24} className="ml-2" />  ප්‍රධාන පරිපාලක
                        </button>
                    </div>
                </form>

                <button className="absolute bottom-6 right-6 bg-[#2ECC71] text-white text-base px-6 py-2 rounded-xl hover:bg-green-600 transition"
                    onClick={handleUpdate}>
                    Update
                </button>
            </div>
            <CustomAlert message={alertMessage} onClose={() => setAlertMessage("")} />
        </div>
    );
}
