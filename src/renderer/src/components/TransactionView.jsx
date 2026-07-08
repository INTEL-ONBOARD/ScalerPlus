import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000";

// Helper — compute column totals from rows array
function sumField(rows, key) {
  return rows.reduce((acc, r) => acc + (Number(r[key]) || 0), 0);
}

export default function TransactionView() {
  // ── today as default date ──────────────────────────────────────────────────
  const todayStr = new Date().toISOString().slice(0, 10);

  // ── filter state ──────────────────────────────────────────────────────────
  const [filters, setFilters] = useState({
    line:     "all",
    memberId: "",
    date:     todayStr,
  });

  // ── data state ────────────────────────────────────────────────────────────
  const [rows,      setRows]      = useState([]);
  const [lines,     setLines]     = useState([]);   // dropdown options
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState(null);
  const [searched,  setSearched]  = useState(false); // has user clicked Search?

  // ── fetch line dropdown on mount ──────────────────────────────────────────
  useEffect(() => {
    axios
      .get(`${API_BASE}/api/dropdown/lines`)
      .then((res) => {
        if (res.data?.success) setLines(res.data.data);
      })
      .catch(() => {}); // fail silently — dropdown still works with "All Lines"
  }, []);

  // ── fetch transactions ─────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!filters.date) {
      setError("Please select a date before searching.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = { date: filters.date };
      if (filters.line && filters.line !== "all") params.linename  = filters.line;
      if (filters.memberId.trim())                params.memberid  = filters.memberId.trim();

      const res = await axios.get(`${API_BASE}/api/transactions`, { params });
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
  }, [filters]);

  // ── clear filters ─────────────────────────────────────────────────────────
  const handleClear = () => {
    setFilters({ line: "all", memberId: "", date: todayStr });
    setRows([]);
    setError(null);
    setSearched(false);
  };

  // ── derived totals ────────────────────────────────────────────────────────
  const totals = {
    boxes:    sumField(rows, "boxes"),
    bags:     sumField(rows, "bags"),
    gold:     sumField(rows, "gold"),
    normal:   sumField(rows, "normal"),
    total:    sumField(rows, "total"),
    watered:  sumField(rows, "watered"),
    matured:  sumField(rows, "matured"),
    rotten:   sumField(rows, "rotten"),
    rejected: sumField(rows, "rejected"),
  };

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full h-full bg-white p-4">
      <h2 className="text-2xl font-bold mb-6">Transaction View</h2>

      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-4 items-end mb-6 bg-gray-50 p-4 rounded-lg">
        {/* Line Name */}
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Line Name</label>
          <select
            className="border rounded px-2 py-2 w-44"
            value={filters.line}
            onChange={(e) => setFilters((f) => ({ ...f, line: e.target.value }))}
          >
            <option value="all">All Lines</option>
            {lines.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Member ID */}
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Member ID</label>
          <input
            type="text"
            placeholder="Member ID…"
            className="border rounded px-2 py-2 w-40"
            value={filters.memberId}
            onChange={(e) => setFilters((f) => ({ ...f, memberId: e.target.value }))}
          />
        </div>

        {/* Date */}
        <div className="flex flex-col">
          <label className="text-sm font-semibold mb-1">Date</label>
          <input
            type="date"
            className="border rounded px-2 py-2 w-40"
            value={filters.date}
            onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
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
              <th className="p-3 border">Member</th>
              <th className="p-3 border">Name</th>
              <th className="p-3 border">Line</th>
              <th className="p-3 border">Boxes(n)</th>
              <th className="p-3 border">Bags(n)</th>
              <th className="p-3 border">Gold</th>
              <th className="p-3 border">Normal</th>
              <th className="p-3 border">Total</th>
              <th className="p-3 border">Watered</th>
              <th className="p-3 border">Matured</th>
              <th className="p-3 border">Rotten</th>
              <th className="p-3 border">Rejected</th>
              <th className="p-3 border">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr className="h-40">
                <td colSpan="13" className="text-gray-400">Loading…</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr className="h-40">
                <td colSpan="13" className="text-gray-400">
                  {searched ? "No records found for the selected filters." : "No data available"}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="odd:bg-white even:bg-gray-50 hover:bg-green-50 transition-colors">
                  <td className="p-2 border">{row.member}</td>
                  <td className="p-2 border text-left">{row.name}</td>
                  <td className="p-2 border">{row.line}</td>
                  <td className="p-2 border text-blue-700 font-medium">{row.boxes}</td>
                  <td className="p-2 border text-blue-700 font-medium">{row.bags}</td>
                  <td className="p-2 border text-blue-700 font-medium">{row.gold}</td>
                  <td className="p-2 border text-blue-700 font-medium">{row.normal}</td>
                  <td className="p-2 border text-blue-700 font-bold">{row.total}</td>
                  <td className="p-2 border text-red-600">{row.watered}</td>
                  <td className="p-2 border text-red-600">{row.matured}</td>
                  <td className="p-2 border text-red-600">{row.rotten}</td>
                  <td className="p-2 border text-red-600">{row.rejected}</td>
                  <td className="p-2 border">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">Done</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot className="bg-gray-200 font-bold sticky bottom-0">
            <tr>
              <td className="p-3 border" colSpan="3">Total: {rows.length}</td>
              <td className="p-3 border text-blue-600">{totals.boxes}</td>
              <td className="p-3 border text-blue-600">{totals.bags}</td>
              <td className="p-3 border text-blue-600">{totals.gold}</td>
              <td className="p-3 border text-blue-600">{totals.normal}</td>
              <td className="p-3 border text-blue-600">{totals.total}</td>
              <td className="p-3 border text-red-600">{totals.watered}</td>
              <td className="p-3 border text-red-600">{totals.matured}</td>
              <td className="p-3 border text-red-600">{totals.rotten}</td>
              <td className="p-3 border text-red-600">{totals.rejected}</td>
              <td className="p-3 border"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}