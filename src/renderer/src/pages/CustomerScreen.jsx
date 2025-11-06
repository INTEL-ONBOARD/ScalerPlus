import React, { useEffect, useState } from "react";
import { Circle } from "lucide-react";
import logo from "../assets/teacoop_logo.png";
import ExitHeader from "../components/ExitHeader";
import bagIcon from "../assets/bag_icon.png";
import boxIcon from "../assets/box_icon.png";
import memberIcon from "../assets/member_icon.png";
import routeIcon from "../assets/route_icon.png";
import successTick from "../assets/success_tick.png";

export default function CustomerScreen() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
    <div className="flex flex-col w-full h-screen bg-white overflow-hidden">
      <ExitHeader />
      <div className="flex flex-col items-center justify-center flex-1 relative mt-9 mx-5">
        <div className="flex flex-col px-12 pb-12 w-full flex-1 overflow-hidden">

          <div className="flex items-center justify-between border-b border-gray-300">
            <div>
              <h1 className="text-5xl font-extrabold text-center text-black ">
                සීමා සහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය
              </h1>
              <p className="text-green-600 font-bold text-3xl m-1 mb-11">සමූපකාර තේ කම්හල</p>
            </div>

            <div className="text-right mr-10">
              <p className="text-4xl font-semibold text-gray-300">{formatDate(time)}</p>
              <p className="text-2xl font-medium text-gray-500">{formatTime(time)}</p>
            </div>
          </div>


          <div className="grid grid-cols-[600px_1fr] flex-1 overflow-y-auto">

            <div className="grid grid-rows-3 border-r border-gray-300">

              <div className="flex items-center justify-around border-b border-gray-300 py-5">
                <Circle size={120} className="text-green-500 ml-3" />
                <div className="flex flex-col items-center justify-center">
                  <p className="text-9xl font-bold text-black">10.0</p>
                  <p className="text-gray-500 text-3xl font-bold mt-2">සම්පූර්ණ බර(KG)</p>
                </div>
              </div>

              <div className="flex items-center justify-around border-b border-gray-300">
                <img src={successTick} alt="Accepted" className="w-28 h-28" />
                <div className="flex flex-col items-center justify-center">
                  <p className="text-9xl font-bold text-blue-600">0</p>
                  <p className="text-gray-500 text-3xl font-bold mt-2">පිළිගත් බර(KG)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 h-full">
                <div className="flex flex-col items-center justify-center border-r border-gray-300">
                  <div className="flex flex-raw items-center justify-center gap-1">
                    <img src={bagIcon} alt="Bags" className="w-14 h-14" />
                    <p className="text-7xl font-bold text-black">0</p>
                  </div>
                  <p className="text-gray-500 text-3xl font-bold mt-2">ගෝනි ගණන</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <div className="flex flex-raw items-center justify-center gap-1">
                    <img src={boxIcon} alt="Boxes" className="w-14 h-14" />
                    <p className="text-7xl font-bold text-black">0</p>
                  </div>
                  <p className="text-gray-500 text-3xl font-bold mt-2">පෙට්ටි ගණන</p>
                </div>
              </div>
            </div>


            <div className="grid grid-rows-[400px_1fr] h-full">

              <div className="grid grid-cols-[400px_1fr] border-b border-gray-300">
                <div className="flex items-center justify-center border-r border-gray-300">
                  <img src={logo} alt="Tea Coop Logo" className="w-60 h-60 rounded-xl" />
                </div>

                <div className="grid grid-rows-2">
                  <div className="flex items-center justify-start gap-5 border-b border-gray-300">
                    <img src={memberIcon} alt="Member" className="w-20 h-20 ml-5" />
                    <div className="flex flex-col items-start">
                      <p className="text-2xl font-bold text-black">-</p>
                      <p className="text-2xl font-bold text-blue-600">-</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-start gap-5">
                    <img src={routeIcon} alt="Route" className="w-20 h-20 ml-5" />
                    <p className="text-2xl font-bold text-blue-600">-</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <div className="grid grid-cols-3 gap-x-5 gap-y-3 ml-2">
                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">වතුරට(KG)</p>
                  </div>

                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">ප්‍රතික්ෂේපිත(KG)</p>
                  </div>

                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">මුළු පෙට්ටි බර(KG)</p>
                  </div>

                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">තැම්බුණු(KG)</p>
                  </div>

                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">මෝරපුවට(KG)</p>
                  </div>

                  <div className="border rounded-lg py-3 px-12 flex flex-col items-center justify-center">
                    <p className="text-7xl font-bold text-black">0</p>
                    <p className="text-gray-500 text-3xl font-bold mt-2">මුළු ගෝනි බර(KG)</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      <p className="absolute bottom-3 left-6 text-lg text-gray-400">Syncing...</p>

    </div>
  );
}
