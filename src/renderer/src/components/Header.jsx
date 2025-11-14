import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/teacoop_logo.png";
import logoutIcon from "../assets/logout.png";
import settings from "../assets/settings.png";
import home from "../assets/home.png";
import SessionContext from "../contexts/UserContext";

export default function Header() {
    const { logout } = useContext(SessionContext);
    const [time, setTime] = useState(new Date());
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };


    const handleSettings = () => {
        navigate("/settings");
    };

    const handleHome = () => {
        navigate(-1);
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

    const path = location.pathname.replace("/", "");
    const pageNames = {
        "station1": "දළු කිරීම",
        "station2": "ගෝනි කිරීම",
        "settings": "සැකසුම්",
        "admin": "ප්‍රධාන පරිපාලක",
    };
    const pageTitle = pageNames[path] || path || "Page Name";

    return (
        <div className="flex items-center justify-between bg-gray-50 rounded-2xl shadow-sm px-4 pt-2 pb-4 mx-12 mt-1">
            <div className="flex gap-3">
                <img
                    src={logo}
                    alt="Logo"
                    className="w-24 h-24 rounded-lg"
                />
                <div className="flex flex-col items-start justify-start">
                    <h1 className="text-4xl font-extrabold text-[#2F4859] ">
                        සීමාසහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය
                    </h1>
                    <p className="text-[#2DAA44] font-bold text-2xl mt-1">සමූපකාර තේ කම්හල</p>
                </div>
            </div>

            <div className="flex gap-2">
                <div className="flex flex-col items-end justify-end text-right">
                    <p className="text-2xl font-semibold text-[#2F4859]">{pageTitle}</p>
                    <p className="text-xl font-semibold text-gray-500">
                        {formatDate(time)} | {formatTime(time)}
                    </p>
                </div>

                {path === "settings" || path === "admin" ? (
                    <button
                        className="flex flex-col items-center justify-center w-28 h-28 rounded-3xl bg-gray-300 hover:bg-gray-300 transition"
                        onClick={handleHome}
                    >
                        <img
                            src={home}
                            alt="Home"
                            className="w-12 h-12"
                        />
                        <p className="text-lg font-bold text-white">ආපසු</p>
                    </button>
                ) : (
                    <button
                        className="flex flex-col items-center justify-center w-28 h-28 rounded-3xl bg-gray-300 hover:bg-gray-300 transition"
                        onClick={handleSettings}
                    >
                        <img
                            src={settings}
                            alt="Settings"
                            className="w-12 h-12"
                        />
                        <p className="text-lg font-bold text-white">සැකසුම්</p>
                    </button>
                )}


                <button
                    className="flex flex-col items-center justify-center w-28 h-28 rounded-3xl bg-[#2ECC71] hover:bg-green-500 transition"
                    onClick={handleLogout}
                >
                    <img
                        src={logoutIcon}
                        alt="Logout"
                        className="w-12 h-12"
                    />
                    <p className="text-lg font-bold text-white">ඉවත් වීම</p>
                </button>
            </div>
        </div>
    );
}