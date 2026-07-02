import React from "react";

export default function LineSummary() {
    return (
        <div className="w-full h-full bg-white p-4">
            <h2 className="text-2xl font-bold mb-6">Line Summary</h2>
            
            {/* Filter */}
            <div className="flex gap-4 items-end mb-6 bg-gray-50 p-4 rounded-lg">
                <div className="flex flex-col">
                    <label className="text-sm font-semibold mb-1">Date</label>
                    <input type="date" className="border rounded px-2 py-2 w-40" />
                </div>
                <button className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">Search</button>
                <button className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600">Clear</button>
            </div>

            {/* Table */}
            <div className="border rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-sm text-center border-collapse">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="p-3 border">Line Name</th>
                            <th className="p-3 border">Total(KG)</th>
                            <th className="p-3 border">Boxes(n)</th>
                            <th className="p-3 border">Bags(n)</th>
                            <th className="p-3 border">Gold (KG)</th>
                            <th className="p-3 border">Green (KG)</th>
                            <th className="p-3 border">Net (KG)</th>
                            <th className="p-3 border">Watered</th>
                            <th className="p-3 border">Matured</th>
                            <th className="p-3 border">Rotten</th>
                            <th className="p-3 border">Rejected</th>
                        </tr>
                    </thead>
                    <tbody>
                        
                        <tr className="h-64">
                            <td colSpan="11" className="text-gray-400">No data available</td>
                        </tr>
                    </tbody>
                    <tfoot className="bg-gray-200 font-bold">
                        <tr>
                            <td className="p-3 border">Total</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-blue-600">0</td>
                            <td className="p-3 border text-red-600">0</td>
                            <td className="p-3 border text-red-600">0</td>
                            <td className="p-3 border text-red-600">0</td>
                            <td className="p-3 border text-red-600">0</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}