import React from "react";

export default function GeneralSettings() {
    return (
        <div className="w-full py-6">
            <h2 className="text-2xl font-semibold mb-9">General Settings</h2>

            <div className="flex flex-col gap-4 w-1/2">
                <div className="flex flex-col gap-3 mt-4">
                    <div className="flex justify-between">
                        <span className="text-lg mb-1">Generate reports</span>
                        <button className="bg-green-500 text-white text-lg w-3/12 py-1 px-2 rounded-lg hover:bg-green-600 transition">
                            View
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
