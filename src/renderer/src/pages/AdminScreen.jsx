import React, { useState, useEffect } from "react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import LineService from "../../../main/services/LineService";
import MemberService from "../../../main/services/MemberService";

export default function AdminScreen() {
    const [date, setDate] = useState(new Date());
    const [error, setError] = useState("");
    const [lines, setLines] = useState([]);
    const [selectedProcess, setSelectedProcess] = useState([]);

    useEffect(() => {
        const fetchLines = async () => {
            const data = await LineService.getAllLines();
            if (data.length === 0) {
                setError("No lines found or an error occurred.");
            }
            setLines(data);
        }

        fetchLines();
    }, []);

    const handleLineChange = (e) => {
        const value = e.target.value;
        setSelectedProcess(value);
    };


    return (
        <div className="w-full h-screen bg-white flex flex-col">
            <ExitHeader />
            <Header />

            <div className="grid grid-cols-[340px_1fr] gap-4 m-9 flex-1">
                <div className="border rounded-xl flex flex-col justify-between bg-gray-50 p-6 mb-20 shadow-sm">
                    <div>
                        <label className="block text-gray-700 font-bold text-lg mb-2">
                            දළු කිරීම් නිලධාරී
                        </label>
                        <p className="w-full rounded bg-gray-100 text-blue-500 font-semibold py-1 px-2">
                            pos
                        </p>

                        <div className="mt-14 flex justify-center">
                            <div className="overflow-hidden">
                                <Calendar
                                    onChange={setDate}
                                    value={date}
                                    className="custom-calendar"
                                    tileClassName={() => "text-white"}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="text-center mt-4 mb-4">
                        <p className="text-gray-600 text-lg font-semibold">දිනය</p>
                        <p className="text-2xl font-bold text-gray-500">
                            {date.toLocaleDateString("en-CA")}
                        </p>
                    </div>
                </div>

                <div className="border rounded-xl p-6 bg-gray-50 shadow-sm mb-20 flex justify-between">
                    <div className="w-[48%] flex flex-col items-center text-center">
                        <h2 className="text-3xl font-bold text-gray-700 mb-2 mt-10">
                            දෛනික වාර්තාව
                        </h2>
                        <p className="text-gray-600 font-semibold mb-6 mt-10 mx-10">
                            දෙන ලද දිනයක් තුල සියලු ප්‍රවාහන මාර්ග කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
                        </p>
                        <button className="bg-green-500 text-white font-semibold w-2/3 py-1 rounded-lg hover:bg-green-600 transition mt-44">
                            PRINT
                        </button>
                    </div>

                    <div className="w-px bg-gray-300 my-10"></div>

                    <div className="w-[48%] flex flex-col items-center text-center">
                        <h2 className="text-3xl font-bold text-gray-700 mb-2 mt-10">
                            ප්‍රවාහන මාර්ග වාර්තාව
                        </h2>
                        <p className="text-gray-600 font-semibold mb-4 mt-10 mx-10">
                            දෙන ලද දිනයක් තුල එක ප්‍රවාහන මාර්ගයක සිදු වූ සියලු සාමාජිකයන්ගේ කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
                        </p>

                        <div className="flex flex-col items-start mb-6 mt-5 mx-10 w-2/3">
                            <label className="block text-gray-700 font-bold text-lg mb-1">
                                ප්‍රවාහන මාර්ගය
                            </label>
                            {error && <p className="text-red-600 mt-2">{error}</p>}
                            <select
                                name="selectedProcess"
                                value={selectedProcess}
                                onChange={handleLineChange}
                                className="w-full border rounded p-2 outline-none"
                            >
                                <option value=""></option>
                                {lines.map((line) => (
                                    <option key={line.id} value={line.name}>{line.name}</option>
                                ))}
                            </select>
                        </div>

                        <button className="bg-green-500 text-white font-semibold w-2/3 py-1 rounded-lg hover:bg-green-600 transition mt-16">
                            PRINT
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
