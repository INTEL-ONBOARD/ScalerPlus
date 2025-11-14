import React, { use, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/teacoop_logo.png";
import spinner from "../assets/loding_indicator.png";
import ExitHeader from "../components/ExitHeader";
import axios from "axios";

export default function IntroScreen() {
    const navigate = useNavigate();

    useEffect(() => {
    const syncAndNavigate = async () => {
      try {
        await axios.get("http://localhost:5000/api/localmembers/sync");
        await axios.get("http://localhost:5000/api/locallines/sync");
        console.log("Members and lines synced successfully");
      } catch (err) {
        console.error("Failed to sync members or lines:", err);
      }

      setTimeout(() => {
        navigate("/login");
      }, 3000);
    };

    syncAndNavigate();
  }, [navigate]);

    return (
        <div className="flex flex-col w-full h-screen bg-white">
            <ExitHeader />
            <div className="flex flex-col items-center justify-center flex-1 relative">
                <img
                    src={logo}
                    alt="Tea Coop Logo"
                    className="w-32 h-32 rounded-xl ring-8 ring-gray-100 m-6"
                />

                <img
                    src={spinner}
                    alt="Loading Spinner"
                    className="w-20 h-20 animate-slow-spin"
                />

                <div className="absolute bottom-8 text-center text-black">
                    <p className="text-2xl font-semibold">
                        Weight <span className="text-[#217F4E] font-bold">PLUS</span>
                    </p>
                    <p className="text-2xl font-thin text-black">Build No. 001EX</p>
                </div>
            </div>
        </div>
    );
}