import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

// ─── Toast notification ────────────────────────────────────────────────────────
function Toast({ message, type }) {
  if (!message) return null;
  const colours = {
    success: "bg-green-500",
    error:   "bg-red-500",
    info:    "bg-blue-500",
    warning: "bg-yellow-500",
  };
  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-semibold transition-all animate-bounce-once ${colours[type] ?? "bg-gray-700"}`}
    >
      {type === "success" && "✅"}
      {type === "error"   && "❌"}
      {type === "info"    && "ℹ️"}
      {type === "warning" && "⚠️"}
      {message}
    </div>
  );
}

// ─── Toggle Switch ─────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, id }) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${
        checked ? "bg-green-500" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}

// ─── Section Row ──────────────────────────────────────────────────────────────
function Row({ label, children }) {
  return (
    <div className="flex items-center gap-4 min-h-[38px]">
      <label className="w-52 text-sm text-gray-700 font-medium flex-shrink-0">
        {label}
      </label>
      {children}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function ApplicationSettings() {
  const navigate = useNavigate();

  // ── Toast helper ─────────────────────────────────────────────────────────
  const [toast, setToast] = useState({ message: "", type: "info" });
  const toastTimer = useRef(null);

  const showToast = (message, type = "info", duration = 3000) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast({ message: "", type: "info" }), duration);
  };

  // ── 1. DB Configuration Path ──────────────────────────────────────────────
  const [dbPath, setDbPath] = useState("");
  const fileInputRef = useRef(null);

  /** Opens a hidden <input type="file"> to let the user pick a real file path. */
  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // In Electron the full path is available; in a browser only the name is.
      const path = file.path || file.name;
      setDbPath(path);
      console.log("[DB Config] Path selected:", path);
      showToast(`DB path set: ${path}`, "success");
    }
  };

  // ── 2. Toggle switches ────────────────────────────────────────────────────
  const [runInBackground,      setRunInBackground]      = useState(false);
  const [enableSecondaryScreen, setEnableSecondaryScreen] = useState(false);

  const handleToggle = (key, value) => {
    console.log(`[Toggle] ${key}:`, value);
    showToast(`${key}: ${value ? "Enabled" : "Disabled"}`, value ? "success" : "warning");
  };

  // ── 3. Action buttons ─────────────────────────────────────────────────────
  const handleCheckForUpdate = () => {
    console.log("[Update] Checking for app update…");
    showToast("Checking for updates…", "info");
    // Simulate a network check
    setTimeout(() => showToast("App is up to date! (v1.0.0)", "success"), 1500);
  };

  const handleVerifyDB = () => {
    console.log("[DB] Verifying database…");
    showToast("Verifying Database…", "info");
    setTimeout(() => showToast("Database verified successfully!", "success"), 1800);
  };

  const handleSync = () => {
    console.log("[Sync] Syncing transactions…");
    showToast("Syncing transactions…", "info");
    setTimeout(() => showToast("Sync complete!", "success"), 2000);
  };

  const handleAutoUpdates = () => {
    console.log("[AutoUpdate] Triggered");
    showToast("Automatic update initiated…", "info");
    setTimeout(() => showToast("App updated to latest version!", "success"), 2000);
  };

  // ── 4. COM Port settings ──────────────────────────────────────────────────
  const MOCK_PORTS = ["COM1", "COM2", "COM3", "COM4", "COM5"];

  const [availablePorts,    setAvailablePorts]    = useState(["COM3"]);
  const [selectedPort,      setSelectedPort]      = useState("COM3");
  // connectionStatus: "offline" | "connected" | "testing"
  const [connectionStatus,  setConnectionStatus]  = useState("offline");
  const [lastDataReceived,  setLastDataReceived]  = useState("");

  /** Simulates a port scan — populates the list with mock COM ports. */
  const handleRefreshPorts = () => {
    console.log("[COM] Refreshing port list…");
    showToast("Scanning for COM ports…", "info");
    setConnectionStatus("offline");
    setLastDataReceived("");
    setTimeout(() => {
      setAvailablePorts(MOCK_PORTS);
      setSelectedPort(MOCK_PORTS[0]);
      showToast(`Found ${MOCK_PORTS.length} COM port(s)`, "success");
    }, 800);
  };

  /** Simulates opening and testing the currently selected port. */
  const handleTestPort = () => {
    if (!selectedPort) {
      showToast("No port selected.", "warning");
      return;
    }
    console.log("[COM] Testing port:", selectedPort);
    setConnectionStatus("testing");
    showToast(`Testing ${selectedPort}…`, "info");
    setTimeout(() => {
      setConnectionStatus("connected");
      showToast(`${selectedPort} is connected and responding!`, "success");
    }, 1200);
  };

  /** Simulates auto-detecting a COM port with live data. */
  const handleAutoDetect = () => {
    console.log("[COM] Auto-detecting port…");
    setConnectionStatus("testing");
    showToast("Auto-detecting COM port…", "info");
    setTimeout(() => {
      const detected = "COM3";
      setAvailablePorts(MOCK_PORTS);
      setSelectedPort(detected);
      setConnectionStatus("connected");
      setLastDataReceived("Weight: 2.45 kg  |  Stable: Yes");
      showToast(`Auto-detected: ${detected}`, "success");
      console.log("[COM] Auto-detected:", detected);
    }, 1500);
  };

  // ── Connection status display ────────────────────────────────────────────
  const statusConfig = {
    offline:   { dot: "bg-red-500",    text: "No COM ports available",  textColor: "text-red-600" },
    testing:   { dot: "bg-yellow-400 animate-pulse", text: "Testing…",  textColor: "text-yellow-600" },
    connected: { dot: "bg-green-500",  text: "Connected",               textColor: "text-green-600" },
  };
  const status = statusConfig[connectionStatus] ?? statusConfig.offline;

  // ─── render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-full bg-white p-6 relative">
      <Toast message={toast.message} type={toast.type} />

      <h2 className="text-2xl font-bold mb-8">Application Settings</h2>

      <div className="space-y-5">

        {/* ── DB Configuration Path ── */}
        <Row label="DB Configuration Path">
          {/* Hidden real file picker */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".db,.sqlite,.json,.conf,.env"
            className="hidden"
            onChange={handleFileSelected}
          />
          <input
            type="text"
            readOnly
            value={dbPath}
            placeholder="Select file path…"
            className="border border-gray-300 rounded-lg px-4 py-2 w-80 bg-gray-50 text-gray-700 cursor-default focus:outline-none"
          />
          <button
            onClick={handleChooseFile}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-6 py-2 rounded-lg transition-all font-medium"
          >
            Choose File
          </button>
        </Row>

        {/* ── Running on Background toggle ── */}
        <Row label="Running on Background">
          <Toggle
            id="toggle-background"
            checked={runInBackground}
            onChange={(v) => {
              setRunInBackground(v);
              handleToggle("Running on Background", v);
            }}
          />
          <span className={`text-xs font-semibold ${runInBackground ? "text-green-600" : "text-gray-400"}`}>
            {runInBackground ? "Enabled" : "Disabled"}
          </span>
        </Row>

        {/* ── Enable Secondary Screen toggle ── */}
        <Row label="Enable Secondary Screen">
          <Toggle
            id="toggle-secondary-screen"
            checked={enableSecondaryScreen}
            onChange={(v) => {
              setEnableSecondaryScreen(v);
              handleToggle("Enable Secondary Screen", v);
            }}
          />
          <span className={`text-xs font-semibold ${enableSecondaryScreen ? "text-green-600" : "text-gray-400"}`}>
            {enableSecondaryScreen ? "Enabled" : "Disabled"}
          </span>
        </Row>

        {/* ── Generate Reports ── */}
        <Row label="Generate Reports">
          <button
            onClick={() => navigate("/reports")}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-6 py-1.5 rounded-lg transition-all font-medium"
          >
            View
          </button>
        </Row>

        {/* ── Automatic Updates ── */}
        <Row label="Automatic Updates">
          <button
            onClick={handleAutoUpdates}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-6 py-1.5 rounded-lg transition-all font-medium"
          >
            Update
          </button>
        </Row>

        <hr className="my-2" />

        {/* ── Cloud Sync ── */}
        <Row label="Cloud synchronize transactions">
          <button
            onClick={handleSync}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-8 py-2 rounded-lg transition-all font-medium"
          >
            Sync
          </button>
          <span className="text-gray-400 text-sm ml-2">App version: v1.0.0</span>
        </Row>

        {/* ── Check for App Update ── */}
        <Row label="">
          <button
            onClick={handleCheckForUpdate}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-6 py-2 rounded-lg transition-all font-medium"
          >
            Check for App Update
          </button>
        </Row>

        {/* ── Verify DB ── */}
        <Row label="Verify databases">
          <button
            onClick={handleVerifyDB}
            className="bg-green-500 hover:bg-green-600 active:scale-95 text-white px-8 py-2 rounded-lg transition-all font-medium"
          >
            Verify DB
          </button>
        </Row>

        <hr className="my-2" />

        {/* ── COM Port Settings ── */}
        <div className="space-y-4 bg-gray-50 border border-gray-200 rounded-xl p-5">
          <h3 className="font-bold text-lg text-gray-800">COM Port Settings</h3>

          {/* Port selector + action buttons */}
          <div className="flex items-center gap-3 flex-wrap">
            <label className="w-40 text-sm text-gray-700 font-medium flex-shrink-0">
              Select COM Port:
            </label>
            <select
              value={selectedPort}
              onChange={(e) => {
                setSelectedPort(e.target.value);
                setConnectionStatus("offline");
                setLastDataReceived("");
              }}
              className="border border-gray-300 rounded-lg px-3 py-2 w-28 text-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
            >
              {availablePorts.length === 0 ? (
                <option value="">No ports</option>
              ) : (
                availablePorts.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))
              )}
            </select>

            <button
              onClick={handleRefreshPorts}
              className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all"
            >
              Refresh
            </button>
            <button
              onClick={handleTestPort}
              disabled={connectionStatus === "testing"}
              className="bg-purple-500 hover:bg-purple-600 active:scale-95 disabled:opacity-60 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all"
            >
              {connectionStatus === "testing" ? "Testing…" : "Test Port"}
            </button>
            <button
              onClick={handleAutoDetect}
              disabled={connectionStatus === "testing"}
              className="bg-orange-500 hover:bg-orange-600 active:scale-95 disabled:opacity-60 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all"
            >
              Auto Detect
            </button>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-4">
            <label className="w-40 text-sm text-gray-700 font-medium flex-shrink-0">
              Connection Status:
            </label>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className={`w-3 h-3 rounded-full flex-shrink-0 ${status.dot}`} />
              <span className={status.textColor}>{status.text}</span>
            </span>
          </div>

          {/* Last Data Received */}
          <div className="flex items-center gap-4">
            <label className="w-40 text-sm text-gray-700 font-medium flex-shrink-0">
              Last Data Received:
            </label>
            <input
              type="text"
              readOnly
              value={lastDataReceived}
              placeholder="No data received yet"
              className={`border rounded-lg px-4 py-2 w-72 text-sm focus:outline-none ${
                lastDataReceived
                  ? "border-green-400 bg-green-50 text-green-800 font-semibold"
                  : "border-gray-300 bg-gray-100 text-gray-400"
              }`}
            />
          </div>
        </div>

      </div>
    </div>
  );
}