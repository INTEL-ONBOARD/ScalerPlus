import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Settings, RefreshCcw } from "lucide-react";
import logo from "../assets/teacoop_logo.png";
import logout from "../assets/logout.png";
import settings from "../assets/settings.png";

export default function Header() {
    const [time, setTime] = useState(new Date());
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleLogout = () => {
        navigate("/login");
    };

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year} - ${month} - ${day}`;
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    return (
        <div className="flex items-center justify-between bg-gray-100 rounded-xl shadow-sm px-4 py-2 mx-8">
            <div className="flex items-center gap-3">
                <img
                    src={logo}
                    alt="Logo"
                    className="w-20 h-20 rounded-lg shadow-md"
                />
                <div className="flex flex-col items-start">
                    <h1 className="text-2xl font-extrabold text-black ">
                        සීමා සහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය
                    </h1>
                    <p className="text-green-600 font-bold text-lg mt-1">සමූපකාර තේ කම්හල</p>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <div className="flex flex-col items-end text-right">
                    <p className="text-xl font-bold text-black">Page name</p>
                    <p className="text-base font-bold text-gray-500">
                        {formatDate(time)} | {formatTime(time)}
                    </p>
                </div>

                <button
                    className="flex flex-col items-center justify-center w-20 h-20 rounded-3xl bg-gray-200 hover:bg-gray-300 transition"
                >
                    <img
                        src={settings}
                        alt="Settings"
                        className="w-8 h-8"
                    />
                    <p className="text-md font-bold text-white">සැකසුම්</p>
                </button>

                <button
                    className="flex flex-col items-center justify-center w-20 h-20 rounded-3xl bg-green-500 hover:bg-green-600 transition"
                    onClick={handleLogout}
                >
                    <img
                        src={logout}
                        alt="Logout"
                        className="w-8 h-8"
                    />
                    <p className="text-md font-bold text-white">ඉවත් වීම</p>
                </button>
            </div>
        </div>
    );
}