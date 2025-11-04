import React from "react";

export default function GeneralSettings() {
    return (
        <div className="w-full">
            <h2 className="text-lg font-semibold mb-9">General Settings</h2>

            <div className="flex flex-col gap-4 w-1/2">
                <div className="flex flex-col gap-3 mt-4">
                    <div className="flex justify-between">
                        <span className="text-sm mb-1">Generate reports</span>
                        <button className="bg-green-500 text-white w-3/12 py-1 px-4 rounded-lg hover:bg-green-600 transition">
                            View
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
