import React from "react";

export default function GeneralView() {
    return (
        <div className="w-full bg-white p-6">
            <h2 className="text-2xl font-bold mb-8">General View</h2>

            <div className="flex flex-col gap-6">
                {/* Header Actions */}
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-4">
                        <label className="text-lg font-semibold">Generate Reports</label>
                        <button className="bg-green-500 text-white px-8 py-2 rounded-lg hover:bg-green-600">View</button>
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="text-lg font-semibold">Bill Date:</label>
                        <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">Select Date</button>
                        <span className="text-lg text-blue-600 font-semibold">2026-06-30</span>
                    </div>
                </div>

                {/* Content Area */}
                <div>
                    <label className="block text-xl font-bold mb-2">මුර බිල්</label>
                    <div className="border border-gray-300 rounded-2xl w-full h-[400px] p-4 bg-gray-50">
                        {/* Table Header structure */}
                        <div className="flex gap-20 text-gray-700 font-bold border-b border-gray-300 pb-3 mb-2">
                            <span className="w-10">#</span>
                            <span className="w-48">මුර බිල් අං.</span>
                            <span className="w-48">ප්‍රවාහන මාර්ගය</span>
                        </div>
                        
                    </div>
                </div>
            </div>
        </div>
    );
}