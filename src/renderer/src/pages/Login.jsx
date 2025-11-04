import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import logo from "../assets/teacoop_logo.png";
import ExitHeader from "../components/ExitHeader";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = () => {
        if (!username || !password) {
            alert("කරුණාකර නිවැරදි තොරතුරු ඇතුලත් කරන්න");
            return;
        }

        if (username === "admin" && password === "1234") {
            alert("ඇතුල් වීම සාර්ථකයි!");
            window.open("/customer", "_blank");
        } else {
            alert("පරිශීලක නාමය හෝ මුරපදය වැරදියි!");
        }
        
    };

    const handleSec1 = () => {
        navigate("/station1");
        window.open("/customer", "_blank");
    };

    const handleSec2 = () => {
        navigate("/station2");
    };

    const handleAdmin = () => {
        navigate("/admin");
    };

    return (
        <div className="flex flex-col w-full h-screen bg-white">
            <ExitHeader />
            <div className="flex flex-col items-center justify-center flex-1 relative">
                <img
                    src={logo}
                    alt="Tea Coop Logo"
                    className="w-24 h-24 rounded-lg mb-8"
                />

                <form className="flex flex-col gap-2 w-72 text-black mb-28 mt-10" onSubmit={(e) => e.preventDefault()}>
                    <div className="flex flex-col">
                        <label className="text-base mb-1 text-gray-400">පරිශීලක නාමය</label>
                        <input
                            type="text"
                            className="border border-gray-400 rounded-md p-2 focus:ring-2 focus:ring-[#2ECC71] focus:outline-none"
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="text-base mb-1 text-gray-400">මුරපදය</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="border border-gray-400 rounded-md p-2 w-full focus:ring-2 focus:ring-[#2ECC71] focus:outline-none"
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="absolute right-3 top-2.5 text-gray-400"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-4">
                        <div className="flex flex-row gap-1 w-full">
                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center bg-[#2ECC71] text-white py-3 px-2 rounded-xl hover:bg-green-600 transition"
                                onClick={handleSec1}
                            >
                                <ArrowRight size={18} className="ml-1" />දළු කිරීම
                            </button>

                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center bg-[#2ECC71] text-white py-3 px-2 rounded-xl hover:bg-green-600 transition"
                                onClick={handleSec2}
                            >
                                <ArrowRight size={18} className="ml-2" />ගෝනි කිරීම
                            </button>
                        </div>


                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 bg-[#2ECC71] text-white py-2 rounded-xl hover:bg-green-600 transition"
                            onClick={handleAdmin}
                        >
                            <ArrowRight size={18} className="ml-2" /> ප්‍රධාන පරිපාලක
                        </button>
                    </div>
                </form>

                <button className="absolute bottom-6 right-6 bg-[#2ECC71] text-white text-sm px-4 py-1 rounded-md hover:bg-green-600 transition">
                    Update
                </button>
            </div>
        </div>
    );
}
