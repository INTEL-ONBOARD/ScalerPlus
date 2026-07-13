import React, { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import axios from "axios";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
// Bundled NotoSansSinhala TTF — converted to base64 at build time.
// Re-generate with: [Convert]::ToBase64String([IO.File]::ReadAllBytes("NotoSansSinhala-Regular.ttf"))
import { notoSansSinhalaB64 } from "../assets/NotoSansSinhalaFont.js";

const API_BASE = "http://localhost:5000";

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Format a JS Date → "YYYY-MM-DD" */
function toYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Random report issue index: IDX-XXXXXXXX */
function genReportIndex() {
  return "IDX-" + Math.random().toString(16).slice(2, 10).toUpperCase();
}

// ─── Sinhala font helper ───────────────────────────────────────────────────────
// We embed the TTF as a static base64 string bundled at build time (no network
// request, no CORS issues, works fully offline in Electron).
// jsPDF VFS registration is done ONCE per doc instance via applyFont().
//
// How jsPDF font embedding works:
//   1. addFileToVFS(filename, base64)  — registers the raw bytes in jsPDF's VFS
//   2. addFont(filename, family, style) — maps VFS file → a named font family
//   3. setFont(family)                 — makes that family the active font
//   4. autoTable styles: { font: family } — forces the table to use it too
//
const FONT_FAMILY = "NotoSansSinhala";
const FONT_FILE = "NotoSansSinhala-Regular.ttf";

// ─── DOM-to-PDF generators (Leveraging browser native HarfBuzz text shaping) ───

/** Helper to capture DOM element and convert to multi-page jsPDF */
async function captureDomToPdf(container, orientation, filename) {
  document.body.appendChild(container);
  try {
    // Allow browser layout engine & font renderer to completely ligate and shape Indic characters
    await new Promise((resolve) => setTimeout(resolve, 200));

    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const doc = new jsPDF({ orientation, unit: "mm", format: "a4" });
    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = doc.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position -= pdfHeight;
      doc.addPage();
      doc.addImage(canvas.toDataURL("image/png"), "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    doc.save(filename);
  } finally {
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}

/** Daily Report PDF: aggregated per line for a given date */
async function generateDailyPDF(dateStr, rows) {
  const reportIndex = genReportIndex();

  const container = document.createElement("div");
  container.style.cssText = "position: absolute; left: -9999px; top: 0; width: 1123px; background: #ffffff; color: #1e293b; font-family: 'NotoSansSinhalaDOM', sans-serif; padding: 40px; box-sizing: border-box;";

  const style = document.createElement("style");
  style.innerHTML = `
    @font-face {
      font-family: 'NotoSansSinhalaDOM';
      src: url('data:font/ttf;base64,${notoSansSinhalaB64}') format('truetype');
      font-weight: normal;
      font-style: normal;
    }
    @font-face {
      font-family: 'NotoSansSinhalaDOM';
      src: url('data:font/ttf;base64,${notoSansSinhalaB64}') format('truetype');
      font-weight: bold;
      font-style: normal;
    }
    .report-table { border-collapse: collapse; width: 100%; margin-top: 24px; font-size: 13px; }
    .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: center; }
    .report-table th { background-color: #16a34a; color: #ffffff; font-weight: bold; }
    .report-table tr:nth-child(even) { background-color: #f0fdf4; }
    .report-table tr.totals-row { font-weight: bold; background-color: #dcfce7; }
  `;
  container.appendChild(style);

  const sum = (key) => rows.reduce((a, r) => a + Number(r[key] || 0), 0);

  const tableRowsHtml = rows.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${r.lineName || ""}</td>
      <td>${r.bags || 0}</td>
      <td>${r.boxes || 0}</td>
      <td>${Number(r.totalKg || 0).toFixed(2)}</td>
      <td>${Number(r.gold || 0).toFixed(2)}</td>
      <td>${Number(r.green || 0).toFixed(2)}</td>
      <td>${Number(r.watered || 0).toFixed(2)}</td>
      <td>${Number(r.matured || 0).toFixed(2)}</td>
      <td>${Number(r.rotten || 0).toFixed(2)}</td>
      <td>${Number(r.rejected || 0).toFixed(2)}</td>
    </tr>
  `).join("");

  const content = document.createElement("div");
  content.innerHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <h1 style="font-size: 22px; margin: 0 0 6px 0; font-weight: bold; color: #0f172a;">සීමාසහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය</h1>
      <h2 style="font-size: 17px; margin: 0 0 6px 0; font-weight: normal; color: #334155;">සමූපකාර තේ කම්හල</h2>
      <h3 style="font-size: 16px; margin: 0; font-weight: bold; color: #16a34a;">දෛනික වාර්තාව</h3>
    </div>
    <div style="font-size: 13px; margin-bottom: 15px; color: #475569;">
      <div>Report Issue Index: <strong>${reportIndex}</strong></div>
      <div>Date Issued: <strong>${dateStr}</strong></div>
    </div>
    <table class="report-table">
      <thead>
        <tr>
          <th>අංකය</th>
          <th>ප්‍රවාහන මාර්ගය</th>
          <th>ගෝනි(n)</th>
          <th>පෙට්ටි(n)</th>
          <th>මුළු බර (KG)</th>
          <th>රන් (KG)</th>
          <th>කොළ (KG)</th>
          <th>වතුරට</th>
          <th>මෝරපුවට</th>
          <th>තැම්බුණු</th>
          <th>ප්‍රතික්ෂේපිත</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
        <tr class="totals-row">
          <td></td>
          <td>එකතුව</td>
          <td>${sum("bags")}</td>
          <td>${sum("boxes")}</td>
          <td>${sum("totalKg").toFixed(2)}</td>
          <td>${sum("gold").toFixed(2)}</td>
          <td>${sum("green").toFixed(2)}</td>
          <td>${sum("watered").toFixed(2)}</td>
          <td>${sum("matured").toFixed(2)}</td>
          <td>${sum("rotten").toFixed(2)}</td>
          <td>${sum("rejected").toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    <div style="display: flex; justify-content: space-between; margin-top: 60px; font-size: 13px; text-align: center;">
      <div style="width: 30%;">
        <div style="border-top: 1px solid #475569; padding-top: 6px;">Authorised By (Supervisor)</div>
      </div>
      <div style="width: 30%;">
        <div style="border-top: 1px solid #475569; padding-top: 6px;">Authorised By (Leaf Weighing Officer)</div>
      </div>
      <div style="width: 30%;">
        <div style="border-top: 1px solid #475569; padding-top: 6px;">Authorised By (Bag Weighing Officer)</div>
      </div>
    </div>
  `;
  container.appendChild(content);
  await captureDomToPdf(container, "landscape", `Daily-Report-${dateStr}.pdf`);
}

/** Route Report PDF: per-member detail for a given date + route */
async function generateRoutePDF(dateStr, lineName, rows) {
  const reportIndex = genReportIndex();

  const container = document.createElement("div");
  container.style.cssText = "position: absolute; left: -9999px; top: 0; width: 794px; background: #ffffff; color: #1e293b; font-family: 'NotoSansSinhalaDOM', sans-serif; padding: 40px; box-sizing: border-box;";

  const style = document.createElement("style");
  style.innerHTML = `
    @font-face {
      font-family: 'NotoSansSinhalaDOM';
      src: url('data:font/ttf;base64,${notoSansSinhalaB64}') format('truetype');
      font-weight: normal;
      font-style: normal;
    }
    @font-face {
      font-family: 'NotoSansSinhalaDOM';
      src: url('data:font/ttf;base64,${notoSansSinhalaB64}') format('truetype');
      font-weight: bold;
      font-style: normal;
    }
    .report-table { border-collapse: collapse; width: 100%; margin-top: 24px; font-size: 12px; }
    .report-table th, .report-table td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: center; }
    .report-table th { background-color: #16a34a; color: #ffffff; font-weight: bold; }
    .report-table tr:nth-child(even) { background-color: #f0fdf4; }
    .report-table tr.totals-row { font-weight: bold; background-color: #dcfce7; }
  `;
  container.appendChild(style);

  const sum = (key) => rows.reduce((a, r) => a + Number(r[key] || 0), 0);

  const tableRowsHtml = rows.map((r) => `
    <tr>
      <td>${r.no || ""}</td>
      <td>${r.memberId || ""}</td>
      <td>${r.memberName || ""}</td>
      <td>${r.bags || 0}</td>
      <td>${Number(r.totalWeight || 0).toFixed(2)}</td>
      <td>${Number(r.gold || 0).toFixed(2)}</td>
      <td>${Number(r.green || 0).toFixed(2)}</td>
      <td>${Number(r.water || 0).toFixed(2)}</td>
      <td>${Number(r.matured || 0).toFixed(2)}</td>
      <td>${Number(r.rotten || 0).toFixed(2)}</td>
      <td>${Number(r.rejected || 0).toFixed(2)}</td>
    </tr>
  `).join("");

  const content = document.createElement("div");
  content.innerHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <h1 style="font-size: 20px; margin: 0 0 6px 0; font-weight: bold; color: #0f172a;">සීමාසහිත මොරවක්කෝරළේ තේ නිපදවන්නන්ගේ සමූපකාර සමිතිය</h1>
      <h2 style="font-size: 16px; margin: 0 0 6px 0; font-weight: normal; color: #334155;">සමූපකාර තේ කම්හල</h2>
      <h3 style="font-size: 15px; margin: 0; font-weight: bold; color: #16a34a;">ප්‍රවාහන මාර්ගය: ${lineName}</h3>
    </div>
    <div style="font-size: 12px; margin-bottom: 15px; color: #475569;">
      <div>Report Issue Index: <strong>${reportIndex}</strong></div>
      <div>Date Issued: <strong>${dateStr}</strong></div>
    </div>
    <table class="report-table">
      <thead>
        <tr>
          <th>අං.</th>
          <th>සාමාජික අංකය</th>
          <th>නම</th>
          <th>ගෝනි(n)</th>
          <th>මුළු බර(KG)</th>
          <th>රන්(KG)</th>
          <th>කොළ(KG)</th>
          <th>වතුරට</th>
          <th>මෝරපු</th>
          <th>තැම්බු</th>
          <th>ප්‍ර.</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
        <tr class="totals-row">
          <td colspan="3">එකතුව</td>
          <td>${sum("bags")}</td>
          <td>${sum("totalWeight").toFixed(2)}</td>
          <td>${sum("gold").toFixed(2)}</td>
          <td>${sum("green").toFixed(2)}</td>
          <td>${sum("water").toFixed(2)}</td>
          <td>${sum("matured").toFixed(2)}</td>
          <td>${sum("rotten").toFixed(2)}</td>
          <td>${sum("rejected").toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    <div style="display: flex; justify-content: space-between; margin-top: 60px; font-size: 12px; text-align: center;">
      <div style="width: 42%;">
        <div style="border-top: 1px solid #475569; padding-top: 6px;">Authorised By (Supervisor)</div>
      </div>
      <div style="width: 42%;">
        <div style="border-top: 1px solid #475569; padding-top: 6px;">Authorised By (Officer)</div>
      </div>
    </div>
  `;
  container.appendChild(content);
  await captureDomToPdf(container, "portrait", `Route-Report-${lineName}-${dateStr}.pdf`);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ReportGeneration() {
  // ── auth ──────────────────────────────────────────────────────────────────
  const [loggedUser, setLoggedUser] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        setLoggedUser(u.email || u.name || "Unknown User");
      }
    } catch {
      setLoggedUser("Unknown User");
    }
  }, []);

  // ── date state ────────────────────────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = toYMD(selectedDate);

  // ── line names dropdown ───────────────────────────────────────────────────
  const [lineNames, setLineNames] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/transactions/distinct-lines`)
      .then((res) => {
        if (res.data?.success) {
          setLineNames(res.data.data);
          if (res.data.data.length > 0) setSelectedRoute(res.data.data[0]);
        }
      })
      .catch(() => { });
  }, []);

  // ── loading / status states ───────────────────────────────────────────────
  const [dailyLoading, setDailyLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const showStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 4000);
  };

  // ── Daily PDF handler ─────────────────────────────────────────────────────
  const handleDailyPrint = async () => {
    setDailyLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/transactions/line-summary`, {
        params: { date: dateStr },
      });
      if (!res.data?.success || !res.data.data?.length) {
        showStatus("⚠️ No data found for " + dateStr);
        return;
      }
      await generateDailyPDF(dateStr, res.data.data);
      showStatus("✅ Daily report saved.");
    } catch (err) {
      showStatus("❌ " + (err.response?.data?.message || err.message));
    } finally {
      setDailyLoading(false);
    }
  };

  // ── Route PDF handler ─────────────────────────────────────────────────────
  const handleRoutePrint = async () => {
    if (!selectedRoute) {
      showStatus("⚠️ Please select a transport route first.");
      return;
    }
    setRouteLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/transactions/line-route-report`, {
        params: { date: dateStr, linename: selectedRoute },
      });
      if (!res.data?.success || !res.data.data?.length) {
        showStatus(`⚠️ No data for "${selectedRoute}" on ${dateStr}`);
        return;
      }
      await generateRoutePDF(dateStr, selectedRoute, res.data.data);
      showStatus("✅ Route report saved.");
    } catch (err) {
      showStatus("❌ " + (err.response?.data?.message || err.message));
    } finally {
      setRouteLoading(false);
    }
  };

  // ─── render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800 flex flex-col">
      <ExitHeader />
      <Header />

      {/* Status toast */}
      {statusMsg && (
        <div className="fixed top-6 right-6 z-50 bg-white border border-slate-200 shadow-lg rounded-xl px-5 py-3 text-sm font-semibold text-slate-700 transition-all">
          {statusMsg}
        </div>
      )}

      {/* Main Content Layout */}
      <div className="flex flex-1 gap-6 mt-4">

        {/* ── Left Panel ───────────────────────────────────────────────── */}
        <div className="w-[30%] bg-white rounded-3xl shadow-md p-6 flex flex-col">

          {/* Officer Details */}
          <div className="mb-6">
            <label className="block text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">
              දළු කිරීමේ නිලධාරී
            </label>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-blue-600 font-semibold text-sm truncate">
              {loggedUser || "Loading…"}
            </div>
          </div>

          {/* react-calendar */}
          <div className="flex-1 flex flex-col justify-between">
            <div className="rounded-xl overflow-hidden shadow-sm report-calendar flex-1 flex flex-col">
              <Calendar
                onChange={setSelectedDate}
                value={selectedDate}
                locale="en-US"
                className="flex-1 flex flex-col"
              />
            </div>

            {/* Dynamic date display */}
            <div className="mt-auto pt-6 text-center">
              <p className="text-slate-500 font-bold mb-1 text-sm uppercase tracking-widest">
                දිනය
              </p>
              <p className="text-4xl font-extrabold text-slate-700 tabular-nums">
                {dateStr}
              </p>
            </div>
          </div>
        </div>

        {/* ── Right Panel ──────────────────────────────────────────────── */}
        <div className="w-[70%] bg-white rounded-3xl shadow-md p-10 flex gap-0">

          {/* Daily Report Section */}
          <div className="flex-1 pr-10 flex flex-col items-center text-center border-r-2 border-slate-100">
            <h2 className="text-3xl font-bold text-slate-700 mt-10 mb-6">
              දෛනික වාර්තාව
            </h2>
            <p className="text-slate-500 leading-relaxed font-medium px-4 mb-auto text-sm">
              දෙන ලද දිනයක් තුල සියලු ප්‍රවාහන මාර්ග කිරීම් තොරතුරු
              මෙහිදී ලබා ගත හැක.
            </p>

            <div className="w-full px-4 mt-6 mb-2 text-left text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Selected Date
            </div>
            <div className="w-[80%] bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-bold text-lg mb-6 tabular-nums">
              {dateStr}
            </div>

            <button
              onClick={handleDailyPrint}
              disabled={dailyLoading}
              className="w-[80%] bg-[#2fdc71] hover:bg-[#25c060] disabled:opacity-60 text-white py-4 rounded-xl font-bold tracking-widest text-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-lg mt-auto flex items-center justify-center gap-2"
            >
              {dailyLoading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Generating…
                </>
              ) : (
                "PRINT"
              )}
            </button>
          </div>

          {/* Transport Route Report Section */}
          <div className="flex-1 pl-10 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold text-slate-700 mt-10 mb-6">
              ප්‍රවාහන මාර්ග වාර්තාව
            </h2>
            <p className="text-slate-500 leading-relaxed font-medium px-4 mb-6 text-sm">
              දෙන ලද දිනයක් තුල එක ප්‍රවාහන මාර්ගයක සිදු වූ සියලු
              සාමාජිකයින්ගේ කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
            </p>

            {/* Route dropdown */}
            <div className="w-[80%] text-left mb-auto">
              <label className="block text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">
                ප්‍රවාහන මාර්ගය
              </label>
              <div className="relative">
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-3 pr-10 text-slate-700 font-semibold shadow-sm focus:outline-none focus:border-[#2fdc71] transition-colors cursor-pointer"
                >
                  {lineNames.length === 0 && (
                    <option value="">Loading…</option>
                  )}
                  {lineNames.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                {/* custom chevron */}
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                  <svg
                    className="w-5 h-5 text-[#2fdc71]"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <button
              onClick={handleRoutePrint}
              disabled={routeLoading || !selectedRoute}
              className="w-[80%] bg-[#2fdc71] hover:bg-[#25c060] disabled:opacity-60 text-white py-4 rounded-xl font-bold tracking-widest text-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-lg mt-6 flex items-center justify-center gap-2"
            >
              {routeLoading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Generating…
                </>
              ) : (
                "PRINT"
              )}
            </button>
          </div>

        </div>
      </div>

      {/* calendar style overrides — matches the app's green brand colour */}
      <style>{`
        .report-calendar {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .report-calendar .react-calendar {
          width: 100%;
          border: none;
          border-radius: 0.75rem;
          overflow: hidden;
          font-family: inherit;
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 380px;
        }
        .report-calendar .react-calendar__viewContainer,
        .report-calendar .react-calendar__month-view,
        .report-calendar .react-calendar__month-view > div,
        .report-calendar .react-calendar__month-view > div > div {
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .report-calendar .react-calendar__navigation {
          background: #38a169;
          margin-bottom: 0;
          height: 48px;
          flex-shrink: 0;
        }
        .report-calendar .react-calendar__navigation button {
          color: #fff;
          font-weight: 700;
          font-size: 15px;
          min-width: 44px;
        }
        .report-calendar .react-calendar__navigation button:hover,
        .report-calendar .react-calendar__navigation button:focus {
          background: #2f855a;
        }
        .report-calendar .react-calendar__navigation button:disabled {
          background: #38a169;
        }
        .report-calendar .react-calendar__month-view__weekdays {
          background: #f0fff4;
          font-size: 11px;
          text-transform: uppercase;
          color: #276749;
          flex-shrink: 0;
          padding: 6px 0;
        }
        .report-calendar .react-calendar__month-view__days {
          display: grid !important;
          grid-template-columns: repeat(7, 1fr);
          flex: 1;
          align-items: center;
          justify-items: center;
          padding: 8px 4px;
        }
        .report-calendar .react-calendar__tile {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 0 !important;
          font-size: 13px;
          width: 36px !important;
          height: 36px !important;
          aspect-ratio: 1 / 1 !important;
          border-radius: 50% !important;
          margin: auto !important;
          flex: none !important;
        }
        .report-calendar .react-calendar__tile--now {
          background: #c6f6d5 !important;
          border-radius: 50% !important;
          color: #276749 !important;
          font-weight: 700 !important;
        }
        .report-calendar .react-calendar__tile--active,
        .report-calendar .react-calendar__tile--active:enabled:hover {
          background: #e53e3e !important;
          border-radius: 50% !important;
          color: #fff !important;
          font-weight: 700 !important;
        }
        .report-calendar .react-calendar__tile:enabled:hover {
          background: #9ae6b4 !important;
          border-radius: 50% !important;
        }
        .report-calendar .react-calendar__month-view__days__day--neighboringMonth {
          color: #cbd5e0;
        }
      `}</style>
    </div>
  );
}