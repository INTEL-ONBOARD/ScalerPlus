import React, { useState, useEffect } from "react";
import { Settings, RefreshCcw } from "lucide-react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import qr from "../assets/qr_icon.png";
import { QrCode } from "lucide-react";
import SupervisorService from "../../../main/services/SupervisorService";
import LineService from "../../../main/services/LineService";
import MemberService from "../../../main/services/MemberService";

export default function Station2() {
  const [selectedOperator, setSelectedOperator] = useState("");
  const [supervisors, setSupervisors] = useState([]);
  const [error, setError] = useState("");
  const [selectedProcess, setSelectedProcess] = useState("");
  const [lines, setLines] = useState([]);
  const [memberId, setMemberId] = useState("");
  const [memberName, setMemberName] = useState("");

  useEffect(() => {
    const fetchSupervisors = async () => {
      const data = await SupervisorService.getAllSupervisorsAlphebetic();
      if (data.length === 0) {
        setError("No supervisors found or an error occurred.");
      }
      setSupervisors(data);
    }

    const fetchLines = async () => {
      const data = await LineService.getAllLines();
      if (data.length === 0) {
        setError("No lines found or an error occurred.");
      }
      setLines(data);
    }

    fetchSupervisors();
    fetchLines();
  }, []);

  const handleMemberIdChange = async (e) => {
    const id = e.target.value;
    setMemberId(id);
    setMemberName("");
    setError("");

    if (!id) return;
    try {
      const member = await MemberService.getMemberNameById(Number(id));
      if (member) {
        setMemberName(member.name);
      }
      else {
        setError("Member not found.");
      }
    } catch (error) {
      setError("Error fetching member data.");

    }
  }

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
  )

  return (
    <div className="w-full h-screen bg-white flex flex-col">
      <ExitHeader />
      <Header />

      <div className="grid grid-cols-[340px_500px_1fr] gap-1 m-9 flex-1 ">
        <div className="border rounded-xl flex flex-col justify-between bg-gray-50 mb-20">
          <div className="mx-5">
            <div className="px-4 mt-6">
              <label className="block text-gray-700 font-bold text-lg mb-1">
                දළු කිරීම් නිලධාරී
              </label>
              <p className="w-full rounded mt-2 bg-gray-100 text-blue-500 font-semibold">pos</p>
            </div>

            <div className="px-4">
              <label className="block text-gray-700 font-bold text-lg mt-2 mb-1">
                අධීක්ෂණය
              </label>
              {error && <p className="text-red-600 mt-2">{error}</p>}
              <select
                value={selectedOperator}
                onChange={(e) => setSelectedOperator(e.target.value)}
                className="w-full border rounded p-2 outline-none"
              >
                <option value=""></option>
                {supervisors.map((supervisor, index) => (
                  <option key={index} value={supervisor}>{supervisor}</option>
                ))}
              </select>
            </div>

            <div className="px-4">
              <label className="block text-gray-700 font-bold text-lg mt-2 mb-1">
                ප්‍රවාහන මාර්ගය
              </label>
              {error && <p className="text-red-600 mt-2">{error}</p>}
              <select
                value={selectedProcess}
                onChange={(e) => setSelectedProcess(e.target.value)}
                className="w-full border rounded p-2 outline-none"
              >
                <option value=""></option>
                {lines.map((line) => (
                  <option key={line.id} value={line.name}>{line.name}</option>
                ))}
              </select>
            </div>

            <div className="px-4 mt-4">
              <label className="block text-gray-700 font-bold text-lg mt-2">
                ප්‍රවාහන නියෝජිත
              </label>
              <p className="w-full rounded p-1 bg-gray-50 text-xl ml-2 text-gray-500">පෞද්ගලික ප්‍රවාහනය</p>
            </div>

          </div>

          <div className="flex flex-col w-full border-2 border-green-500 rounded-xl pt-8 p-6 b-6">
            <div className="flex flex-row items-end justify-start gap-2 mr-6">
              <p className="text-7xl font-bold text-black">23.0</p>
              <p className="text-3xl font-bold text-gray-500">KG</p>
            </div>

            <p className="text-[#008000] text-5xl font-bold mt-1">සමබරයි</p>
            <button className="bg-gray-400 font-medium px-1 mx-4 py-1 mt-8 ring-2 ring-gray-500 rounded-lg hover:bg-gray-500 transition text-white text-lg">
              Confirm
            </button>
          </div>
        </div>

        <div className="border rounded-xl p-4 bg-gray-50 mx-3 space-y-4 shadow-sm mb-20">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">සාමාජික අංකය</label>
              <input
                type="text"
                value={memberId}
                onChange={handleMemberIdChange}
                className="w-36 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>

            <div className="flex flex-col items-center">
              <button className="w-12 h-12 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-lg mb-1">
                <img
                  src={qr}
                  alt="Barcode"
                  className="w-8 h-8"
                />
              </button>
            </div>

            <div className="flex flex-col flex-1">
              <label className="text-lg text-gray-700 font-bold mb-1">මුලකුරු සමග නම</label>
              <input
                type="text"
                value={memberName}
                className="w-full h-14 p-2 text-start text-gray-400 font-semibold bg-gray-50 outline-none "
                readOnly
              />
              {error && <p className="text-red-600 mt-1">{error}</p>}
            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">පිළිගත් දළු බර</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">රන් දළු බර</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">සාමාන්‍ය දළු බර</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 rounded-xl p-2 text-start text-3xl bg-gray-100 outline-none "
                readOnly
              />

            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">පිලිගත් ගෝනි බර</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>

            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">වතුරට(KG)</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">මෝරපුවට(KG)</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>
          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">ගෝනි ගණන</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">තැම්බුණු(KG)</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">ප්‍රතික්ෂේපිත(KG)</label>
              <input
                type="text"
                value=""
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-end justify-evenly space-x-2 pt-5">
            <button className="w-1/3 bg-gray-400 font-medium text-white px-4 py-2 rounded-lg mb-2">
              Confirm
            </button>
            <button className="w-1/3 bg-[#E1702F] font-medium text-white px-4 py-2 rounded-lg hover:bg-orange-600 mb-2">
              Add
            </button>
            <button className="w-1/3 bg-[#616161] font-medium text-white px-4 py-2 rounded-lg hover:bg-gray-800 mb-2">
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-col space-y-4 mb-20">
          <div className="border rounded-xl p-3 bg-gray-50 w-full h-52 relative">
            <div className="h-full overflow-y-auto">
              <table className="w-full text-sm text-center border-separate border-spacing-y-2 table-fixed">
                <colgroup>
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>

                <thead className="sticky top-0 bg-gray-50 z-20">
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
                      className="bg-gray-100 hover:bg-gray-200 text-blue-600 shadow-md rounded-2xl border border-gray-300"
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
              <table className="w-full text-sm text-center text-blue-600 border-collapse table-fixed shadow-md rounded-lg bg-gray-400 font-semibold">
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
            <table className="w-full text-sm text-center border-separate border-spacing-y-2 table-fixed">
              <thead className="sticky top-0 bg-gray-50 shadow-sm">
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
                    className="bg-[#D8FFD3] hover:bg-green-200 text-blue-600 shadow-md rounded-2xl border border-gray-300"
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
          <div className="border rounded-xl p-3 bg-gray-50 w-full h-20 flex flex-raw items-center justify-end">
            <button className="w-1/3 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 mb-2">
              ප්‍රවාහන මාර්ග වාර්ථාව
            </button>
          </div>
        </div>
      </div>
    </div >
  );
};