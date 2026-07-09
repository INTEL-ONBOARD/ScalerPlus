import React, { useState, useCallback, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000";

// Helper — compute column totals from rows array
function sumField(rows, key) {
  return rows.reduce((acc, r) => acc + (Number(r[key]) || 0), 0);
}

export default function LineSummary() {
  // ── today as default date ──────────────────────────────────────────────────
  const todayStr = new Date().toISOString().slice(0, 10);

  // ── filter state ──────────────────────────────────────────────────────────
  const [date,     setDate]     = useState(todayStr);

  // ── data state ────────────────────────────────────────────────────────────
  const [rows,     setRows]     = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);
  const [searched, setSearched] = useState(false);

  // ── fetch aggregated line summary ─────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!date) {
      setError("Please select a date before searching.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_BASE}/api/transactions/line-summary`, {
        params: { date },
      });
      if (res.data?.success) {
        setRows(res.data.data);
      } else {
        setError(res.data?.message || "Unknown error from server.");
        setRows([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Network error.");
      setRows([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }, [date]);

  // ── auto-fetch on mount with today's date ─────────────────────────────────
  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── clear ─────────────────────────────────────────────────────────────────
  const handleClear = () => {
    setDate(todayStr);
    setRows([]);
    setError(null);
    setSearched(false);
  };

  // ── number formatting helpers ─────────────────────────────────────────────
  // KG columns: 2 decimal places. Count columns: integer (no decimals).
  const fmtKg  = (v) => Number(v).toFixed(2);
  const fmtInt = (v) => Number(v).toFixed(0);

  // ── derived totals ────────────────────────────────────────────────────────
  const totals = {
    totalKg:  sumField(rows, "totalKg"),
    boxes:    sumField(rows, "boxes"),
    bags:     sumField(rows, "bags"),
    gold:     sumField(rows, "gold"),
    green:    sumField(rows, "green"),
    net:      sumField(rows, "net"),
    watered:  sumField(rows, "watered"),
    matured:  sumField(rows, "matured"),
    rotten:   sumField(rows, "rotten"),
    rejected: sumField(rows, "rejected"),
  };

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full h-full bg-white p-4">
      <h2 className="text-2xl font-bold mb-6">Line Summary</h2>

      {/* ── Filter ── */}
      <div className="flex flex-wrap gap-4 items-end mb-6 bg-gray-50 p-4 rounded-lg">
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Date</label>
          <input
            type="date"
            className="border rounded px-2 py-2 w-40"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-60"
        >
          {loading ? "Loading…" : "Search"}
        </button>
        <button
          onClick={handleClear}
          disabled={loading}
          className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 disabled:opacity-60"
        >
          Clear
        </button>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div className="mb-4 px-4 py-2 bg-red-50 border border-red-300 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      {/* ── Table ── */}
      <div className="border rounded-xl overflow-auto shadow-sm">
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
            {loading ? (
              <tr className="h-40">
                <td colSpan="11" className="text-gray-400">Loading…</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr className="h-40">
                <td colSpan="11" className="text-gray-400">
                  {searched ? "No records found for the selected date." : "No data available"}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx} className="odd:bg-white even:bg-gray-50 hover:bg-green-50 transition-colors">
                  <td className="p-2 border font-medium text-left">{row.lineName}</td>
                  <td className="p-2 border text-blue-700 font-bold">{fmtKg(row.totalKg)}</td>
                  <td className="p-2 border text-blue-700">{fmtInt(row.boxes)}</td>
                  <td className="p-2 border text-blue-700">{fmtInt(row.bags)}</td>
                  <td className="p-2 border text-blue-700">{fmtKg(row.gold)}</td>
                  <td className="p-2 border text-blue-700">{fmtKg(row.green)}</td>
                  <td className="p-2 border text-blue-700">{fmtInt(row.net)}</td>
                  <td className="p-2 border text-red-600">{fmtKg(row.watered)}</td>
                  <td className="p-2 border text-red-600">{fmtKg(row.matured)}</td>
                  <td className="p-2 border text-red-600">{fmtKg(row.rotten)}</td>
                  <td className="p-2 border text-red-600">{fmtKg(row.rejected)}</td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot className="bg-gray-200 font-bold sticky bottom-0">
            <tr>
              <td className="p-3 border">Total</td>
              <td className="p-3 border text-blue-600">{fmtKg(totals.totalKg)}</td>
              <td className="p-3 border text-blue-600">{fmtInt(totals.boxes)}</td>
              <td className="p-3 border text-blue-600">{fmtInt(totals.bags)}</td>
              <td className="p-3 border text-blue-600">{fmtKg(totals.gold)}</td>
              <td className="p-3 border text-blue-600">{fmtKg(totals.green)}</td>
              <td className="p-3 border text-blue-600">{fmtInt(totals.net)}</td>
              <td className="p-3 border text-red-600">{fmtKg(totals.watered)}</td>
              <td className="p-3 border text-red-600">{fmtKg(totals.matured)}</td>
              <td className="p-3 border text-red-600">{fmtKg(totals.rotten)}</td>
              <td className="p-3 border text-red-600">{fmtKg(totals.rejected)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}