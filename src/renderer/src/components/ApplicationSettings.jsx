import React from "react";
import { useNavigate } from "react-router-dom";

export default function ApplicationSettings() {
    const navigate = useNavigate();
    
    const Toggle = () => <div className="w-12 h-6 bg-gray-300 rounded-full cursor-pointer relative"><div className="w-6 h-6 bg-white rounded-full shadow absolute"></div></div>;

    return (
        <div className="w-full bg-white p-6">
            <h2 className="text-2xl font-bold mb-8">Application Settings</h2>

            <div className="space-y-6">
                {/* DB Config */}
                <div className="flex items-center gap-4">
                    <label className="w-48">DB Configuration Path</label>
                    <input type="text" placeholder="Select file path..." className="border border-gray-300 rounded-lg px-4 py-2 w-96" />
                    <button className="bg-green-500 text-white px-6 py-2 rounded-lg">Choose File</button>
                </div>

                {/* Toggles & Buttons */}
                {[ "Running on Background", "Enable Secondary Screen", "Generate Reports", "Automatic Updates" ].map(label => (
                    <div key={label} className="flex items-center gap-4">
                        <label className="w-48">{label}</label>
                        
                     
                        {label !== "Generate Reports" && label !== "Automatic Updates" && (
                            <Toggle />
                        )}
                        
                    
                        {label === "Generate Reports" && (
                            <button
                                onClick={() => navigate("/reports")}
                                className="bg-green-500 hover:bg-green-600 text-white px-6 py-1.5 rounded-lg transition"
                            >
                                View
                            </button>
                        )}

                        
                        {label === "Automatic Updates" && (
                            <button className="bg-green-500 hover:bg-green-600 text-white px-6 py-1.5 rounded-lg transition">
                                Update
                            </button>
                        )}
                    </div>
                ))}

                <hr className="my-4" />

                {/* Actions */}
                <div className="flex items-center gap-4">
                    <label className="w-48">Cloud synchronize transactions</label>
                    <button className="bg-green-500 text-white px-8 py-2 rounded-lg">Sync</button>
                    <span className="text-gray-500 ml-4">App version: v1.0.0</span>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="w-48"></div>
                    <button className="bg-green-500 text-white px-6 py-2 rounded-lg">Check for App Update</button>
                </div>

                <div className="flex items-center gap-4">
                    <label className="w-48">Verify databases</label>
                    <button className="bg-green-500 text-white px-8 py-2 rounded-lg">Verify DB</button>
                </div>

                <hr className="my-4" />

                {/* COM Port */}
                <div className="space-y-4">
                    <h3 className="font-bold text-lg">COM Port Settings</h3>
                    <div className="flex items-center gap-4">
                        <label className="w-48">Select COM Port:</label>
                        <select className="border border-gray-300 rounded-lg px-4 py-2 w-32"><option>COM3</option></select>
                        <button className="bg-blue-500 text-white px-6 py-2 rounded-lg">Refresh</button>
                        <button className="bg-purple-500 text-white px-6 py-2 rounded-lg">Test Port</button>
                        <button className="bg-orange-500 text-white px-6 py-2 rounded-lg">Auto Detect</button>
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-48">Connection Status:</label>
                        <span className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div> No COM ports available</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-48">Last Data Received:</label>
                        <input type="text" disabled placeholder="No data received yet" className="border border-gray-300 rounded-lg px-4 py-2 w-64 bg-gray-100" />
                    </div>
                </div>
            </div>
        </div>
    );
}