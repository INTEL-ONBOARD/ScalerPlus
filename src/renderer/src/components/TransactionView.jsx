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
      <div className="w-full overflow-hidden rounded-xl shadow-sm border border-gray-200">
        <table className="w-full text-sm text-center border-collapse">
          <thead className="bg-gray-200 text-gray-700 text-sm font-bold">
            <tr>
              <th className="py-3 px-4">Member</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Line</th>
              <th className="py-3 px-4">Boxes(n)</th>
              <th className="py-3 px-4">Bags(n)</th>
              <th className="py-3 px-4">Gold</th>
              <th className="py-3 px-4">Normal</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Watered</th>
              <th className="py-3 px-4">Matured</th>
              <th className="py-3 px-4">Rotten</th>
              <th className="py-3 px-4">Rejected</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr className="h-40 bg-white">
                <td colSpan="13" className="text-gray-400">Loading…</td>
              </tr>
            ) : rows.length === 0 ? (
              <tr className="h-40 bg-white">
                <td colSpan="13" className="text-gray-400">
                  {searched ? "No records found for the selected filters." : "No data available"}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="bg-orange-50 border-b border-orange-100 text-sm text-gray-800 hover:bg-orange-100 transition-colors">
                  <td className="py-3 px-4">{row.member}</td>
                  <td className="py-3 px-4 text-left">{row.name}</td>
                  <td className="py-3 px-4">{row.line}</td>
                  <td className="py-3 px-4">{row.boxes}</td>
                  <td className="py-3 px-4">{row.bags}</td>
                  <td className="py-3 px-4">{row.gold}</td>
                  <td className="py-3 px-4">{row.normal}</td>
                  <td className="py-3 px-4 font-semibold">{row.total}</td>
                  <td className="py-3 px-4">{row.watered}</td>
                  <td className="py-3 px-4">{row.matured}</td>
                  <td className="py-3 px-4">{row.rotten}</td>
                  <td className="py-3 px-4">{row.rejected}</td>
                  <td className="py-3 px-4">
                    {row.status === "Pending" ? (
                      <span className="bg-orange-500 text-white px-3 py-1 rounded-md text-xs font-semibold">Pending</span>
                    ) : (
                      <span className="bg-green-500 text-white px-3 py-1 rounded-md text-xs font-semibold">{row.status || "Done"}</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot className="sticky bottom-0">
            <tr className="bg-gray-300 font-bold text-sm">
              <td className="py-3 px-4 text-gray-800 text-left" colSpan="3">Total: {rows.length}</td>
              <td className="py-3 px-4 text-blue-600">{totals.boxes}</td>
              <td className="py-3 px-4 text-blue-600">{totals.bags}</td>
              <td className="py-3 px-4 text-blue-600">{totals.gold}</td>
              <td className="py-3 px-4 text-blue-600">{totals.normal}</td>
              <td className="py-3 px-4 text-blue-600">{totals.total}</td>
              <td className="py-3 px-4 text-blue-600">{totals.watered}</td>
              <td className="py-3 px-4 text-blue-600">{totals.matured}</td>
              <td className="py-3 px-4 text-blue-600">{totals.rotten}</td>
              <td className="py-3 px-4 text-blue-600">{totals.rejected}</td>
              <td className="py-3 px-4"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}