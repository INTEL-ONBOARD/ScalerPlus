import React, { useState } from "react";
import { Settings, RefreshCcw } from "lucide-react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import qr from "../assets/qr_icon.png";
import { QrCode } from "lucide-react";

export default function Station2() {
  const [selectedOperator, setSelectedOperator] = useState("janiru");
  const [selectedProcess, setSelectedProcess] = useState("මෝල්ඩින්ග් ප්‍රමාණය");

  const table1 = [
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
    { id: 1, bags: 4, total: 40, rleaf: 0, nleaf: 40 },
  ];

  const table2 = [
    { id: "07218", name: "name", bags: 0, bbags: 0, total: 10, aleaf: 10, rleaf: 0 },
    { id: "07218", name: "name", bags: 0, bbags: 0, total: 10, aleaf: 10, rleaf: 0 },
    { id: "07218", name: "name", bags: 0, bbags: 0, total: 10, aleaf: 10, rleaf: 0 },
    { id: "07218", name: "name", bags: 0, bbags: 0, total: 10, aleaf: 10, rleaf: 0 },
  ];

  const sumTable1 = table1.reduce(
    (acc, cur) => ({
      id: "-",
      bags: acc.bags + cur.bags,
      total: acc.total + cur.total,
      rleaf: acc.rleaf + cur.rleaf,
      nleaf: acc.nleaf + cur.nleaf,
    }),
    { id: "-", bags: 0, total: 0, rleaf: 0, nleaf: 0 }
  );

  const sumTable2 = table2.reduce(
    (acc, cur) => ({
      id: "-",
      bags: acc.bags + cur.bags,
      boxes: acc.boxes + cur.boxes,
      rleaf: acc.rleaf + cur.rleaf,
      nleaf: acc.nleaf + cur.nleaf,
      total: acc.total + cur.total,
    }),
    { id: "-", bags: 0, boxes: 0, rleaf: 0, nleaf: 0, total: 0 }
  );

  return (
    <div className="w-full h-screen bg-white flex flex-col">
      <ExitHeader />
      <Header />

      <div className="grid grid-cols-[350px_500px_1fr] gap-4 m-8 flex-1 ">
        <div className="border rounded-xl flex flex-col justify-between bg-gray-50">
          <div className="space-y-4">
            <div className="px-4 mt-4">
              <label className="block text-gray-600 text-sm mb-1">
                දළු කිරීම් නිලධාරී
              </label>
              <p className="w-full rounded p-1 bg-gray-100">Gamage</p>
            </div>

            <div className="px-4">
              <label className="block text-gray-600 text-sm mb-1">
                අධීක්ෂණය
              </label>
              <select
                value={selectedOperator}
                onChange={(e) => setSelectedOperator(e.target.value)}
                className="w-full border rounded p-2 outline-none"
              >
                <option value="janiru">janiru</option>
                <option value="kamal">kamal</option>
                <option value="nimal">nimal</option>
              </select>
            </div>

            <div className="px-4">
              <label className="block text-gray-600 text-sm mb-1">
                ප්‍රවාහන මාර්ගය
              </label>
              <select
                value={selectedProcess}
                onChange={(e) => setSelectedProcess(e.target.value)}
                className="w-full border rounded p-2 outline-none"
              >
                <option>Colombo</option>
                <option>Kandy</option>
                <option>Galle</option>
              </select>
            </div>

            <div className="px-4 mt-4">
              <label className="block text-gray-600 text-sm mb-1">
                ප්‍රවාහන නියෝජිත
              </label>
              <p className="w-full rounded p-1 bg-gray-100">Gamage</p>
            </div>

          </div>

          <div className="flex flex-col items-centerw-full border-2 border-green-500 rounded-lg pt-10 pb-6 px-6">
            <div className="flex flex-row items-end gap-2">
              <p className="text-6xl font-bold text-black">23.0</p>
              <p className="text-2xl font-bold text-gray-500">KG</p>
            </div>

            <p className="text-green-600 text-4xl font-bold mt-1">සමබරයි</p>
            <button className="bg-gray-300 text-gray-700 font-semibold px-4 py-2 mt-8 rounded-lg hover:bg-gray-400 transition">
              Confirm
            </button>
          </div>
        </div>

        <div className="border rounded-xl p-4 bg-gray-50 w-[28rem] mx-auto space-y-4 shadow-sm">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">සාමාජික අංකය</label>
              <input
                type="text"
                value="4"
                className="w-28 h-14 border border-gray-300 rounded-xl p-2 text-center text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>

            <div className="flex flex-col items-center">
              <button className="w-12 h-12 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-xl mb-1">
                <img
                  src={qr}
                  alt="Barcode"
                  className="w-8 h-8"
                />
              </button>
            </div>

            <div className="flex flex-col flex-1">
              <label className="text-sm text-gray-700 mb-1">මුලකුරු සමග නම</label>
              <input
                type="text"
                value="-"
                className="w-full h-14 rounded-xl p-2 text-start text-xl bg-gray-200 outline-none "
                readOnly
              />
            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">පිළිගත් දළු බර</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">රන් දළු බර</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">සාමාන්‍ය දළු බර</label>
              <input
                type="text"
                value=""
                className="w-full h-14  rounded-xl p-2 text-start text-xl bg-gray-200 outline-none "
                readOnly
              />
            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">පිලිගත් ගෝනි බර(KG)</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">වතුරට</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">මෝරපුවට</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
          </div>
          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">ගෝනි ගණන</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">තැම්බුණු</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-700 mb-1">ප්‍රතික්ෂේපිත</label>
              <input
                type="text"
                value=""
                className="w-full h-14 border border-gray-300 rounded-xl p-2 text-start text-xl bg-gray-200 focus:border-green-600 outline-none "
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex h-40 items-end justify-evenly space-x-2 pt-2">
            <button className="w-1/3 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg mb-2">
              Confirm
            </button>
            <button className="w-1/3 bg-red-700 text-white px-4 py-2 rounded-lg hover:bg-red-800 mb-2">
              Add
            </button>
            <button className="w-1/3 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 mb-2">
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-col h-full space-y-4">
          <div className="border rounded-xl p-3 bg-gray-50 w-full h-64 relative">
            <div className="h-full overflow-y-auto">
              <table className="w-full text-sm text-center border-collapse table-fixed">
                <colgroup>
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>

                <thead className="sticky top-0 bg-white z-20">
                  <tr className="text-xs text-gray-700 font-semibold border-b">
                    <th className="py-2">වාර අංකය</th>
                    <th className="py-2">ගෝනි බර(KG)</th>
                    <th className="py-2">මුළු දළු බර(KG)</th>
                    <th className="py-2">රන් දළු බර(KG)</th>
                    <th className="py-2">සාමාන්‍ය දළු බර(KG)</th>
                  </tr>
                </thead>
                <tbody>
                  {table1.map((row) => (
                    <tr
                      key={row.id}
                      className="bg-white border-b hover:bg-gray-100 text-blue-600"
                    >
                      <td className="py-2">{row.id}</td>
                      <td className="py-2">{row.bags}</td>
                      <td className="py-2">{row.total}</td>
                      <td className="py-2">{row.rleaf}</td>
                      <td className="py-2">{row.nleaf}</td>
                    </tr>
                  ))}
                  {/* add some bottom padding so rows don't hide behind sticky footer */}
                  <tr className="h-12"><td colSpan={6} /></tr>
                </tbody>
              </table>
            </div>

            {/* Fixed bottom total row */}
            <div className="absolute left-0 right-0 bottom-0 z-30 p-3 rounded-xl">
              <table className="w-full text-sm text-center text-blue-600 border-collapse table-fixed bg-gray-200 font-semibold shadow-sm">
                <colgroup>
                  {/* same widths as above */}
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>

                <tbody>
                  <tr>
                    <td className="py-2">{sumTable1.id}</td>
                    <td className="py-2">{sumTable1.bags}</td>
                    <td className="py-2">{sumTable1.total}</td>
                    <td className="py-2">{sumTable1.rleaf}</td>
                    <td className="py-2">{sumTable1.nleaf}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>


          <div className="border rounded-xl p-3 bg-gray-50 w-full h-60 flex flex-1 flex-col overflow-y-auto">
            <table className="w-full text-sm text-center border-collapse">
              <thead className="sticky top-0 bg-white shadow-sm">
                <tr className="text-xs text-gray-700 font-semibold border-b">
                  <th className="py-2">සාමාජික අංකය</th>
                  <th className="py-2">නම</th>
                  <th className="py-2">ගෝනි ගණන(n)</th>
                  <th className="py-2">ඉතිරි ගෝනි ගණන</th>
                  <th className="py-2">මුළු දළු බර(KG)</th>
                  <th className="py-2">පිලිගත් දළු බර(KG)</th>
                  <th className="py-2">රන් දළු බර(KG)</th>
                </tr>
              </thead>
              <tbody>
                {table2.map((row) => (
                  <tr
                    key={row.id}
                    className="bg-green-100 border-b hover:bg-green-200 text-blue-600 my-1 shadow-sm"
                  >
                    <td className="py-2">{row.id}</td>
                    <td className="py-2">{row.name}</td>
                    <td className="py-2">{row.bags}</td>
                    <td className="py-2">{row.bbags}</td>
                    <td className="py-2">{row.total}</td>
                    <td className="py-2">{row.aleaf}</td>
                    <td className="py-2">{row.rleaf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border rounded-xl p-3 bg-gray-50 w-full h-16 flex flex-raw items-center justify-end">
            <button className="w-1/2 bg-green-500 text-white px-4 py-1 rounded-lg hover:bg-green-600 mb-2">
              ප්‍රවාහන මාර්ග වාර්ථාව
            </button>
          </div>
        </div>
      </div>
    </div >
  );
};