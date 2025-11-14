import React, { useState, useEffect, useContext } from "react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import LineService from "../../../main/services/LineService";
import CustomAlert from "../components/CustomAlert";
import MemberService from "../../../main/services/MemberService";
import SessionContext from "../contexts/UserContext";

export default function AdminScreen() {
    const { user } = useContext(SessionContext);
    const [date, setDate] = useState(new Date());
    const [error, setError] = useState("");
    const [lines, setLines] = useState([]);
    const [selectedProcess, setSelectedProcess] = useState([]);
    const [alertMessage, setAlertMessage] = useState("");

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

    const handleLineReportGenerate = async () => {
        const data = {
            createdAt: date,
            transportlinename: selectedProcess,
        };
        //console.log(data);

        const res = await fetch("http://localhost:5000/generatelinereport", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        const result = await res.json();
        if (result.success) {
            window.open(`http://localhost:5000/${result.file}`, "_blank");
        } else {
            setAlertMessage("Error generating report: " + result.message);
        }
    };

    const handleDailyReportGenerate = async () => {
        const data = {
            createdAt: date
        };
        //console.log(data);

        const res = await fetch("http://localhost:5000/generatedailyreport", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        const result = await res.json();
        if (result.success) {
            window.open(`http://localhost:5000/${result.file}`, "_blank");
        } else {
            setAlertMessage("Error generating report: " + result.message);
        }
    };


    return (
        <div className="w-full h-screen bg-white flex flex-col">
            <ExitHeader />
            <Header />

            <div className="grid grid-cols-[410px_1fr] gap-6 m-12 flex-1">
                <div className="border rounded-xl flex flex-col justify-between bg-gray-50 p-6 mb-20 shadow-sm">
                    <div>
                        <label className="block text-black text-2xl mb-2">
                            දළු කිරීම් නිලධාරී
                        </label>
                        <p className="w-full rounded mt-2 bg-gray-100 text-blue-500 text-xl font-semibold">{user?.name}</p>

                        <div className="mt-36 flex justify-center">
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
                        <p className="text-gray-700 text-2xl font-semibold">දිනය</p>
                        <p className="text-4xl font-bold text-gray-500">
                            {date.toLocaleDateString("en-CA")}
                        </p>
                    </div>
                </div>

                <div className="border rounded-xl p-6 bg-gray-50 shadow-sm mb-20 flex justify-between">
                    <div className="w-[48%] flex flex-col items-center text-center">
                        <h2 className="text-4xl font-bold text-gray-700 mb-2 mt-10">
                            දෛනික වාර්තාව
                        </h2>
                        <p className="text-black text-xl mb-6 mt-10 mx-10">
                            දෙන ලද දිනයක් තුල සියලු ප්‍රවාහන මාර්ග කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
                        </p>
                        <button className="bg-green-500 text-white font-semibold w-2/3 py-2 text-lg rounded-lg hover:bg-green-600 transition mt-52"
                            onClick={handleDailyReportGenerate}>
                            PRINT
                        </button>
                    </div>

                    <div className="w-px bg-gray-300 my-24"></div>

                    <div className="w-[48%] flex flex-col items-center text-center">
                        <h2 className="text-4xl font-bold text-gray-700 mb-2 mt-10">
                            ප්‍රවාහන මාර්ග වාර්තාව
                        </h2>
                        <p className="text-black text-xl mb-4 mt-10 mx-10">
                            දෙන ලද දිනයක් තුල එක ප්‍රවාහන මාර්ගයක සිදු වූ සියලු සාමාජිකයන්ගේ කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
                        </p>

                        <div className="flex flex-col items-start mb-6 mt-5 mx-10 w-2/3">
                            <label className="block text-black text-2xl mb-1">
                                ප්‍රවාහන මාර්ගය
                            </label>
                            {error && <p className="text-red-600 mt-2">{error}</p>}
                            <select
                                name="selectedProcess"
                                value={selectedProcess}
                                onChange={handleLineChange}
                                className="w-full border rounded-xl px-2 py-3 text-xl outline-none"
                            >
                                <option value=""></option>
                                {lines.map((line) => (
                                    <option key={line.id} value={line.line_name}>{line.line_name}</option>
                                ))}
                            </select>
                        </div>

                        <button className="bg-green-500 text-white font-semibold w-2/3 py-2 text-lg rounded-lg hover:bg-green-600 transition mt-20"
                            onClick={handleLineReportGenerate}>
                            PRINT
                        </button>
                    </div>
                </div>
            </div>
            <CustomAlert message={alertMessage} onClose={() => setAlertMessage("")} />
        </div>
    );
}
