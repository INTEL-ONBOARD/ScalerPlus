import React from "react";

export default function ApplicationSettings() {
    return (
        <div className="w-full">
            <h2 className="text-2xl font-semibold mb-10">Application Settings</h2>

            <div className="flex flex-col gap-4 w-1/2">
                <div>
                    <label className="block text-lg mb-1">
                        DB Configuration Path
                    </label>
                    <div className="flex justify-between">
                        <input
                            type="text"
                            className="border border-gray-300 rounded-lg px-3 text-lg py-1 w-3/4 outline-none"
                            placeholder="Select file path..."
                        />
                        <button className="bg-green-500 text-white text-lg px-4 rounded-lg">
                            Choose File
                        </button>
                    </div>
                </div>

                {[
                    "Running on Background",
                    "Enable Secondary Screen",
                    "Allow Notifications",
                    "Automatic Updates",
                ].map((label, index) => (
                    <div
                        key={index}
                        className="flex justify-between items-center pb-2"
                    >
                        <span className="text-lg mb-1">{label}</span>
                        <input type="checkbox" className="toggle-checkbox" />
                    </div>
                ))}

                {/* Buttons */}
                <div className="flex flex-col gap-3 mt-4">
                    <div className="flex justify-between">
                        <span className="text-lg mb-1">Cloud synchronize transactions</span>
                        <button className="bg-green-500 text-white text-lg w-3/12 py-1 px-4 rounded-lg hover:bg-green-600 transition">
                            Sync
                        </button>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-lg mb-1">Check for cloud updates</span>
                        <button className="bg-green-500 text-white text-lg w-3/12 py-1 px-4 rounded-lg hover:bg-green-600 transition">
                            Update
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
