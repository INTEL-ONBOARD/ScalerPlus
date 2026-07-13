import React, { useRef, useState, useEffect, useContext } from "react";
import axios from "axios";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import qr from "../assets/qr_icon.png";
import MemberService from "../../../main/services/MemberService";
import CustomAlert from "../components/CustomAlert";
import { WeightRec } from "../../../main/data/WeightRec";
import { WeightContext } from "../contexts/WeightContext";

export default function Station2() {
  const [records, setRecords] = useState([]);


  const [loggedUser, setLoggedUser] = useState("Loading...");

  const [leftForm, setLeftForm] = useState({
    selectedOperator: "",
    selectedProcess: "",
    selectedAgent: "",
    weight: 0.00,
    weightStatus: true,
  });

  const [weights, setWeights] = useState({
    acceptedO: "",
    goldO: "",
    normalO: "",
    accepted: "",
    gold: "",
    normal: "",
    water: "",
    mora: "",
    wet: "",
    rejected: "",
    subTotal: "",
    bagCount: "",
    bagKg: "",
  });

  const [supervisors, setSupervisors] = useState([]);
  const [error, setError] = useState("");
  const [lines, setLines] = useState([]);
  const [memberDet, setMemberDet] = useState({
    id: "",
    name: "",
    error: "",
  });
  const [memberSummary, setMemberSummary] = useState([]);
  const [memberRecords, setMemberRecords] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [focusIndex, setFocusIndex] = useState(0);

  const leftConfirmRef = useRef(null);
  const memberIdRef = useRef(null);
  const waterRef = useRef(null);
  const middleConfirmRef = useRef(null);
  const addRef = useRef(null);

  const enterPath = [
    memberIdRef,
    leftConfirmRef,
    waterRef,
    addRef,
    middleConfirmRef,
  ];

  const escPath = [
    middleConfirmRef,
    addRef,
    waterRef,
    leftConfirmRef,
    memberIdRef,
  ];


  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        setLoggedUser(userObj.email || "Unknown User");
      } else {
        setLoggedUser("No User");
      }
    } catch (error) {
      setLoggedUser("Error");
    }
  }, []);

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:5000/api/weight/stream");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const numericWeight = parseFloat(data.value.replace("kg", "")) || 0;
        const stable = data.stable === "true";

        setLeftForm(prev => ({
          ...prev,
          weight: numericWeight,
          weightStatus: stable,
        }));
      } catch (err) {
        console.error("Error parsing SSE data:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("SSE error:", err);
      eventSource.close();
    };

    return () => eventSource.close();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const currentEl = enterPath[focusIndex].current;

        if (currentEl.tagName === "INPUT") {
          currentEl.select();
        } else if (currentEl.tagName === "BUTTON") {
          currentEl.click();
        }

        const nextIndex = (focusIndex + 1) % enterPath.length;
        setFocusIndex(nextIndex);
        enterPath[nextIndex].current.focus();
      } else if (e.key === "Escape") {
        e.preventDefault();

        const escIndex = escPath.findIndex((ref) => ref.current === enterPath[focusIndex].current);

        if (escIndex !== -1) {
          const prevIndex = Math.max(0, escIndex - 1);
          setFocusIndex(prevIndex);
          escPath[prevIndex].current.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusIndex]);


  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const userRes = await axios.get("http://localhost:5000/api/dropdown/users");
        if (userRes.data.success) {
          setSupervisors(userRes.data.data);
        }

        let linesData = [];
        try {
          const lineDetailsRes = await axios.get("http://localhost:5000/api/dropdown/lines-details");
          if (lineDetailsRes.data.success) {
            linesData = lineDetailsRes.data.data;
          }
        } catch (e) {
          const lineRes = await axios.get("http://localhost:5000/api/dropdown/lines");
          if (lineRes.data.success) {
            linesData = lineRes.data.data;
          }
        }
        setLines(linesData);
      } catch (err) {
        setError("Dropdown දත්ත ලබා ගැනීමේ ගැටළුවක්.");
        console.error(err);
      }
    };

    fetchDropdownData();
  }, []);

  const today = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"

  useEffect(() => {
    const fetchCombinedRecords = async () => {
      try {
        await axios.post("http://localhost:5000/api/combinedleaf/combine");

        const res = await axios.get("http://localhost:5000/api/combinedleaf/");
        if (!res.data.success) {
          console.error("Failed to fetch combined records");
          return;
        }

        const records = res.data.data;

        // Station 2 is bag-only: exclude any record that has no bags OR is
        // a box-only delivery (bag_count === 0 with box_count > 0).
        const filteredData = records.filter(
          (item) =>
            item.transportlinename === leftForm.selectedProcess &&
            item.createdAt.split("T")[0] === today &&
            item.bag_count > 0 &&
            item.box_count === 0
        );

        const combinedByMember = Object.values(
          filteredData.reduce((acc, curr) => {
            const membernumber = curr.membernumber;

            if (!acc[membernumber]) {
              acc[membernumber] = {
                membernumber,
                name: curr.CustomNameWithInitials || curr.name_with_initials || curr.Name || `MEM-${membernumber}`,
                bag_count: 0,
                real_weight: 0,
                total_weight: 0,
                nomal_leaf_weight: 0,
                gold_leaf_weight: 0,
                wathurata: 0,
                morapuwata: 0,
                thambimata: 0,
                rejected: 0,
              };
            }

            acc[membernumber].bag_count += Number(curr.bag_count) || 0;
            acc[membernumber].real_weight += Number(curr.real_weight) || 0;
            acc[membernumber].total_weight += Number(curr.total_weight) || Number(curr.real_weight) || 0;
            acc[membernumber].accepted_weight = (acc[membernumber].accepted_weight || 0) + (Number(curr.total_weight) || Number(curr.real_weight) || 0);
            acc[membernumber].nomal_leaf_weight += Number(curr.nomal_leaf_weight) || 0;
            acc[membernumber].gold_leaf_weight += Number(curr.gold_leaf_weight) || 0;
            acc[membernumber].wathurata += Number(curr.wathurata) || 0;
            acc[membernumber].morapuwata += Number(curr.morapuwata) || 0;
            acc[membernumber].thambimata += Number(curr.thambimata) || 0;
            acc[membernumber].rejected += Number(curr.rejected) || 0;

            return acc;
          }, {})
        );

        setMemberSummary(combinedByMember);
      } catch (err) {
        console.error("Error fetching combined records:", err);
      }
    };

    if (leftForm.selectedProcess) {
      fetchCombinedRecords();
    }
  }, [leftForm.selectedProcess]);


  const handleLeftFormChange = (e) => {
    const { name, value } = e.target;
    if (name === "selectedProcess") {
      const found = lines.find(l => (typeof l === "string" ? l : l.LineName) === value);
      const agent = found ? (typeof found === "string" ? "" : (found.LineMaster || "")) : "";
      setLeftForm(prev => ({
        ...prev,
        selectedProcess: value,
        selectedAgent: agent || (value ? "පෞද්ගලික ප්‍රවාහනය" : "")
      }));
    } else {
      setLeftForm(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const weightValidate =
    leftForm.selectedOperator !== "" &&
    leftForm.selectedProcess !== "" &&
    leftForm.weight > 0 &&
    leftForm.weightStatus == true;

  // ── Live Authoritative Calculation (ComputeNetLeafSt2 blueprint) ──
  useEffect(() => {
    const n = Number(weights.normalO) || 0;
    const g = Number(weights.goldO) || 0;
    const b = Number(weights.bagKg) || 0;

    if (weights.acceptedO === "" && weights.normalO === "" && weights.goldO === "") return;

    const totalDeductions = b;
    let final_green_leaf, final_gold_leaf;

    if (totalDeductions <= n) {
      final_green_leaf = n - totalDeductions;
      final_gold_leaf = g;
    } else {
      final_green_leaf = 0;
      final_gold_leaf = g - (totalDeductions - n);
    }

    final_green_leaf = Math.max(0, final_green_leaf);
    final_gold_leaf = Math.max(0, final_gold_leaf);
    const final_accepted = Math.max(0, (Number(weights.acceptedO) || 0) - totalDeductions);

    setWeights(prev => {
      const newSubTotal = totalDeductions.toString();
      const newNormal = final_green_leaf.toString();
      const newGold = final_gold_leaf.toString();
      const newAccepted = final_accepted.toString();

      if (
        prev.subTotal === newSubTotal &&
        prev.normal === newNormal &&
        prev.gold === newGold &&
        prev.accepted === newAccepted
      ) {
        return prev;
      }

      return {
        ...prev,
        subTotal: newSubTotal,
        normal: newNormal,
        gold: newGold,
        accepted: newAccepted
      };
    });
  }, [weights.bagKg, weights.normalO, weights.goldO, weights.acceptedO]);

  const handleLeftConfirm = () => {
    if (!weightValidate) return;
    const numericWeight = Math.round(leftForm.weight);
    if (numericWeight < 0) return;

    setWeights(prev => ({
      ...prev,
      bagKg: numericWeight.toString()
    }));
  };

  const fetchMemberData = async (memberIdInput) => {
    const id = (memberIdInput !== undefined && typeof memberIdInput === "string" ? memberIdInput : memberDet.id || "").trim();
    if (!id) {
      setWeights({
        acceptedO: "",
        goldO: "",
        normalO: "",
        accepted: "",
        gold: "",
        normal: "",
        water: "",
        mora: "",
        wet: "",
        rejected: "",
        subTotal: "",
        bagCount: "",
        bagKg: "",
      });
      setMemberRecords([]);
      return;
    }

    try {
      const targetLine = leftForm.selectedProcess || "";
      const targetDate = today || new Date().toISOString().split("T")[0];

      const lookupRes = await axios.get(
        `http://localhost:5000/api/station2/lookup/${encodeURIComponent(id)}?line=${encodeURIComponent(targetLine)}&transportlinename=${encodeURIComponent(targetLine)}&date=${encodeURIComponent(targetDate)}`
      );

      if (lookupRes.data.success && lookupRes.data.data) {
        const memberData = lookupRes.data.data;
        const fetchedName = memberData.CustomNameWithInitials || memberData.name_with_initials || memberData.Name || "";
        const lookupRecords = memberData.records || [];

        setMemberDet(prev => ({
          ...prev,
          id: id,
          name: fetchedName,
          error: "",
        }));

        const totalWeight = Number(memberData.total_leaf_weight ?? memberData.total_weight ?? memberData.real_weight ?? 0);
        const goldWeight = Number(memberData.total_gold_leaf_weight ?? memberData.gold_leaf_weight ?? 0);
        const normalWeight = Number(memberData.actual_nomal_leaf_weight ?? memberData.nomal_leaf_weight) || Math.max(0, totalWeight - goldWeight);
        const waterVal = Number(memberData.water ?? memberData.wathurata ?? 0);
        const moraVal = Number(memberData.morapuwata ?? 0);
        const wetVal = Number(memberData.thambimata ?? 0);
        const rejectedVal = Number(memberData.reject ?? memberData.rejected ?? 0);
        const bagCountVal = Number(memberData.bag_count ?? 0);

        const fetchedWater = waterVal > 0 ? waterVal.toString() : "";
        const fetchedMora = moraVal > 0 ? moraVal.toString() : "";
        const fetchedWet = wetVal > 0 ? wetVal.toString() : "";
        const fetchedRejected = rejectedVal > 0 ? rejectedVal.toString() : "";
        const totalFetchedDeductions = waterVal + moraVal + wetVal + rejectedVal;

        setWeights(prev => ({
          ...prev,
          acceptedO: totalWeight > 0 ? totalWeight.toString() : "",
          goldO: goldWeight > 0 ? goldWeight.toString() : "",
          normalO: normalWeight > 0 ? normalWeight.toString() : "",
          accepted: totalWeight > 0 ? totalWeight.toString() : "",
          gold: goldWeight > 0 ? goldWeight.toString() : "",
          normal: normalWeight > 0 ? normalWeight.toString() : "",
          water: fetchedWater,
          mora: fetchedMora,
          wet: fetchedWet,
          rejected: fetchedRejected,
          subTotal: totalFetchedDeductions > 0 ? totalFetchedDeductions.toString() : "",
          bagCount: bagCountVal > 0 ? bagCountVal.toString() : "",
          bagKg: prev.bagKg || ""
        }));

        // Fetch all records for member summary table asynchronously
        let records = lookupRecords;
        try {
          const res = await axios.get("http://localhost:5000/api/combinedleaf/");
          if (res.data.success && res.data.data) {
            records = res.data.data;
          }
        } catch (e) {
          console.error("Could not fetch combinedleaf list:", e);
        }

        // Fetch previous Station 2 logs from finaltransactiondata
        try {
          const logsRes = await axios.get(
            `http://localhost:5000/api/station2/logs?memberId=${encodeURIComponent(id)}&linename=${encodeURIComponent(targetLine)}&date=${encodeURIComponent(targetDate)}`
          );
          if (logsRes.data.success && logsRes.data.data) {
            setMemberRecords(logsRes.data.data);
          } else {
            setMemberRecords([]);
          }
        } catch (logErr) {
          console.error("Could not fetch Station 2 logs:", logErr);
          setMemberRecords([]);
        }

        const allBagMembers = records.filter(
          (item) =>
            (!leftForm.selectedProcess || item.transportlinename === leftForm.selectedProcess) &&
            (item.createdAt || item.leaf_handover_date || "").split("T")[0] === targetDate &&
            item.bag_count > 0 &&
            (!item.box_count || item.box_count === 0)
        );

        const combinedByMemberMap = {};
        allBagMembers.forEach(curr => {
          const mNum = String(curr.membernumber);
          if (!combinedByMemberMap[mNum]) {
            combinedByMemberMap[mNum] = {
              membernumber: mNum,
              name: mNum === String(id) ? fetchedName : (curr.CustomNameWithInitials || curr.name_with_initials || curr.Name || `MEM-${mNum}`),
              bag_count: 0,
              real_weight: 0,
              total_weight: 0,
              nomal_leaf_weight: 0,
              gold_leaf_weight: 0,
              wathurata: 0,
              morapuwata: 0,
              thambimata: 0,
              rejected: 0,
            };
          }
          combinedByMemberMap[mNum].bag_count += Number(curr.bag_count) || 0;
          combinedByMemberMap[mNum].real_weight += Number(curr.real_weight) || 0;
          combinedByMemberMap[mNum].total_weight += Number(curr.total_weight) || Number(curr.real_weight) || 0;
          combinedByMemberMap[mNum].accepted_weight = (combinedByMemberMap[mNum].accepted_weight || 0) + (Number(curr.total_weight) || Number(curr.real_weight) || 0);
          combinedByMemberMap[mNum].nomal_leaf_weight += Number(curr.nomal_leaf_weight) || 0;
          combinedByMemberMap[mNum].gold_leaf_weight += Number(curr.gold_leaf_weight) || 0;
          combinedByMemberMap[mNum].wathurata += Number(curr.wathurata) || 0;
          combinedByMemberMap[mNum].morapuwata += Number(curr.morapuwata) || 0;
          combinedByMemberMap[mNum].thambimata += Number(curr.thambimata) || 0;
          combinedByMemberMap[mNum].rejected += Number(curr.rejected) || 0;
        });

        if (!combinedByMemberMap[String(id)]) {
          combinedByMemberMap[String(id)] = {
            membernumber: String(id),
            name: fetchedName,
            bag_count: bagCountVal,
            remaining_bag_count: bagCountVal,
            total_weight: totalWeight,
            accepted_weight: totalWeight,
            net_weight: normalWeight + goldWeight,
            gold_leaf_weight: goldWeight,
            nomal_leaf_weight: normalWeight,
          };
        } else {
          combinedByMemberMap[String(id)].name = fetchedName;
          if (combinedByMemberMap[String(id)].remaining_bag_count === undefined) {
            combinedByMemberMap[String(id)].remaining_bag_count = combinedByMemberMap[String(id)].bag_count;
          }
          if (combinedByMemberMap[String(id)].net_weight === undefined) {
            combinedByMemberMap[String(id)].net_weight = (Number(combinedByMemberMap[String(id)].nomal_leaf_weight) || 0) + (Number(combinedByMemberMap[String(id)].gold_leaf_weight) || 0);
          }
        }

        setMemberSummary(Object.values(combinedByMemberMap));

      } else {
        setMemberDet(prev => ({
          ...prev,
          error: "Member not found.",
        }));
        setMemberRecords([]);
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || "Error fetching member data.";
      setMemberDet(prev => ({
        ...prev,
        error: errMsg,
      }));
      setMemberRecords([]);
    }
  };

  const handleMemberIdChange = (e) => {
    const id = e.target.value.trim();
    setMemberDet(prev => ({
      ...prev,
      id: id,
      name: id ? prev.name : "",
      error: "",
    }));

    if (!id) {
      setWeights({
        acceptedO: "",
        goldO: "",
        normalO: "",
        accepted: "",
        gold: "",
        normal: "",
        water: "",
        mora: "",
        wet: "",
        rejected: "",
        subTotal: "",
        bagCount: "",
        bagKg: "",
      });
      setMemberRecords([]);
      return;
    }

    fetchMemberData(id);
  };

  const handleMiddleChange = (field, value) => {
    if (!memberDet.id || memberDet.id.trim() === "") {
      setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
      return;
    }
    if (value === "" || /^[0-9]+(\.[0-9]*)?$/.test(value)) {
      setWeights(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const inputValidate =
    memberDet.id && memberDet.id.trim() !== "" &&
    weights.bagKg !== "" &&
    weights.accepted !== "" &&
    weights.normal !== "";

  const confirmValidate =
    memberDet.id && memberDet.id.trim() !== "" &&
    weights.accepted !== "" &&
    weights.normal !== "";

  const handleAdd = (weights) => {
    // --- Validation
    if (!memberDet.id || memberDet.id.trim() === "") {
      setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
      return;
    }
    if (!weights.bagKg || weights.bagKg === "") {
      setAlertMessage("කරුණාකර ගෝනි බර ඇතුළත් කරන්න.");
      return;
    }

    const addedBagKg = Number(weights.bagKg || 0);
    const waterVal = Number(weights.water || 0);
    const moraVal = Number(weights.mora || 0);
    const thambiVal = Number(weights.wet || 0);
    const rejectVal = Number(weights.rejected || 0);

    // Directly use the already-correct state value for normal leaf:
    const finalNet = Number(weights.normal || 0);

    const record = {
      leaf_handover_date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      factory: leftForm.selectedFactory || "",
      transportlinename: leftForm.selectedProcess,
      transportagent: leftForm.selectedAgent || leftForm.selectedOperator || "",
      leaf_weight_officer: loggedUser,
      supervisor: leftForm.selectedOperator,
      membernumber: memberDet.id,
      premembernumber: memberDet.previousId || "",
      bag_count: Number(weights.bagCount || 0),
      box_count: 0,
      real_weight: Number(weights.acceptedO || weights.accepted || 0),
      total_weight: Number(weights.acceptedO || weights.accepted || 0),
      nomal_leaf_weight: finalNet,
      normalLeaf: finalNet,
      normal: finalNet,
      net_weight: finalNet,
      gold_leaf_weight: Number(weights.goldO || weights.gold || 0),
      wathurata: waterVal,
      morapuwata: moraVal,
      thambimata: thambiVal,
      rejected: rejectVal,
      bag_weight: addedBagKg,
      bagKg: addedBagKg,
      box_weight: 0,
      final_green_leaf_count: finalNet,
      final_gold_leaf_count: Number(weights.gold || 0),
      updated_user: loggedUser || "",
    };

    setMemberRecords((prev) => [...prev, record]);

    setMemberSummary(prevSummary => {
      const existing = prevSummary.find(r => String(r.membernumber) === String(memberDet.id));
      if (existing) {
        return prevSummary.map(r => {
          if (String(r.membernumber) === String(memberDet.id)) {
            const currentProcessedBags = (r.processed_bags || 0) + 1;
            const remaining = Math.max(0, (Number(r.bag_count) || 0) - currentProcessedBags);
            const netWeight = (parseInt(weights.normal) || 0) + (parseInt(weights.gold) || 0);
            return {
              ...r,
              name: r.name || memberDet.name,
              processed_bags: currentProcessedBags,
              remaining_bag_count: remaining,
              accepted_weight: parseInt(weights.accepted) || r.total_weight,
              net_weight: netWeight
            };
          }
          return r;
        });
      } else {
        const netWeight = (parseInt(weights.normal) || 0) + (parseInt(weights.gold) || 0);
        return [
          ...prevSummary,
          {
            membernumber: String(memberDet.id),
            name: memberDet.name || `MEM-${memberDet.id}`,
            bag_count: parseInt(weights.bagCount) || 0,
            processed_bags: 1,
            remaining_bag_count: Math.max(0, (parseInt(weights.bagCount) || 0) - 1),
            total_weight: parseInt(weights.acceptedO) || parseInt(weights.accepted) || 0,
            accepted_weight: parseInt(weights.accepted) || 0,
            net_weight: netWeight,
            gold_leaf_weight: parseInt(weights.gold) || 0,
            nomal_leaf_weight: parseInt(weights.normal) || 0,
          }
        ];
      }
    });
  };

  const handleMiddleConfirm = async (weights) => {
    // --- Validation
    if (!memberDet.id || memberDet.id.trim() === "") {
      setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
      return;
    }

    const totalBagKg = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.bagKg || rec.bag_weight) || 0), 0)
      : (Number(weights.bagKg) || 0);

    const totalBagCount = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.bag_count) || 0), 0)
      : (Number(weights.bagCount) || 0);

    const totalWater = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.wathurata || rec.water) || 0), 0)
      : (Number(weights.water) || 0);

    const totalMora = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.morapuwata || rec.mora) || 0), 0)
      : (Number(weights.mora) || 0);

    const totalWet = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.thambimata || rec.wet) || 0), 0)
      : (Number(weights.wet) || 0);

    const totalReject = memberRecords.length > 0
      ? memberRecords.reduce((sum, rec) => sum + (Number(rec.rejected || rec.reject) || 0), 0)
      : (Number(weights.rejected) || 0);

    const totalAccepted = Number(weights.acceptedO || weights.accepted) || 0;
    const totalGold = Number(weights.goldO || weights.gold) || 0;

    // If bags were added via handleAdd, the last record holds the authoritative final green leaf after all bags/deductions
    const totalNetGreen = memberRecords.length > 0
      ? Number(
        memberRecords[memberRecords.length - 1].final_green_leaf_count ??
        memberRecords[memberRecords.length - 1].nomal_leaf_weight ??
        weights.normal ??
        0
      )
      : Number(weights.normal || 0);

    const record = {
      leaf_handover_date: new Date().toISOString().split("T")[0],
      date: new Date().toISOString().split("T")[0],
      factory: leftForm.selectedFactory || "",
      company: leftForm.selectedFactory || "",
      transportlinename: leftForm.selectedProcess || "",
      linename: leftForm.selectedProcess || "",
      transportagent: leftForm.selectedAgent || leftForm.selectedOperator || "",
      leaf_weight_officer: loggedUser || "",
      supervisor: leftForm.selectedOperator || "",
      superviosr: leftForm.selectedOperator || "",
      membernumber: memberDet.id || "",
      premembernumber: memberDet.previousId || "",
      barcode_details: memberDet.id || "",
      name_with_initials: memberDet.name || "",
      phone_number: memberDet.phone || "",
      bag_count: totalBagCount || 0,
      box_count: 0,
      real_weight: totalAccepted || 0,
      total_weight: totalAccepted || 0,
      total_leaf_weight: totalAccepted || 0,
      real_value: totalAccepted || 0,
      nomal_leaf_weight: Number(weights.normalO) || totalNetGreen || 0,
      maximum_nomal_leaf_weight: Number(weights.normalO) || totalNetGreen || 0,
      actual_nomal_leaf_weight: Number(weights.normalO) || totalNetGreen || 0,
      gold_leaf_weight: totalGold || 0,
      total_gold_leaf_weight: totalGold || 0,
      wathurata: totalWater || 0,
      water: totalWater || 0,
      morapuwata: totalMora || 0,
      thambimata: totalWet || 0,
      rejected: totalReject || 0,
      reject: totalReject || 0,
      bag_weight: totalBagKg || 0,
      bagKg: totalBagKg || 0,
      box_weight: 0,
      final_green_leaf_count: totalNetGreen || 0,
      final_gold_leaf_count: totalGold || 0,
      updated_user: loggedUser || "",
    };

    try {
      const res = await axios.post("http://localhost:5000/api/station2/", record);

      if (res.data.success) {
        setAlertMessage("ගෝනි කිරීම සාර්ථකයි!");
        setMemberRecords([]);
        setMemberSummary(prev =>
          prev.filter(r => String(r.membernumber) !== String(memberDet.id))
        );
      } else {
        console.error("Backend Failier");
      }
    } catch (err) {
      console.error("Error saving to backend:", err);
    }

    setWeights({
      acceptedO: "",
      goldO: "",
      normalO: "",
      accepted: "",
      gold: "",
      normal: "",
      water: "",
      mora: "",
      wet: "",
      rejected: "",
      subTotal: "",
      bagCount: "",
      boxCount: "",
      bagKg: "",
    });

    setMemberDet({
      id: "",
      name: "",
    });
  };

  const handleClear = () => {
    setMemberRecords((prevRecords) => {
      if (prevRecords.length > 0) {
        // --- Remove last record
        const lastRecord = prevRecords[prevRecords.length - 1];
        const updatedRecords = prevRecords.slice(0, -1);

        // --- Restore values from last record
        setWeights((prev) => {
          const restoredAccepted = (parseInt(prev.accepted) || 0) + (parseInt(lastRecord.bag_weight) || 0);
          const restoredNormal = (parseInt(prev.normal) || 0) + (parseInt(lastRecord.bag_weight) || 0);
          const restoredSubTotal = Math.max((parseInt(prev.subTotal) || 0) - (parseInt(lastRecord.bag_weight) || 0), 0);

          return {
            ...prev,
            accepted: restoredAccepted.toString(),
            normal: restoredNormal.toString(),
            subTotal: restoredSubTotal.toString(),
            bagKg: "",
          };
        });

        return updatedRecords;
      } else {
        // --- No records: clear everything
        setWeights({
          acceptedO: "",
          goldO: "",
          normalO: "",
          accepted: "",
          gold: "",
          normal: "",
          subTotal: "",
          water: "",
          mora: "",
          wet: "",
          rejected: "",
          bagKg: "",
          bagCount: "",
          boxCount: "",
        });
        setMemberDet({
          id: "",
          name: "",
        });
        return [];
      }
    });
  };

  const handleGenerate = async () => {
    const data = {
      createdAt: new Date().toISOString(),
      transportlinename: leftForm.selectedProcess,
    };

    const res = await fetch("http://localhost:5000/generatelinereport", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (result.success) {
      window.open(`http://localhost:5000/${result.file}`, "_blank");
    } else {
      setAlertMessage("Error generating report: " + result.message);
    }
  };


  const filteredMemberRecords = memberRecords.filter((r) => {
    const recordDate = r.createdAt ? r.createdAt.split("T")[0] : null;
    const matchesMember = memberDet.id ? r.membernumber === memberDet.id : false;
    const matchesLine = leftForm.selectedProcess ? r.transportlinename.includes(leftForm.selectedProcess) : false;
    const matchesToday = recordDate === today;
    return matchesMember && matchesLine && matchesToday;
  });

  const sumTable1 = filteredMemberRecords.reduce(
    (acc, cur) => ({
      id: "-",
      bagKg: acc.bagKg + cur.bagKg,
      accepted: acc.accepted + cur.accepted,
      gold: acc.gold + cur.gold,
      normal: acc.normal + cur.normal,
    }),
    { id: "-", bagKg: 0, accepted: 0, gold: 0, normal: 0 }
  );

  const sumTable2 = memberSummary.reduce(
    (acc, cur) => ({
      bag_count: acc.bag_count + (Number(cur.bag_count) || 0),
      total_weight: acc.total_weight + (Number(cur.total_weight || cur.real_weight) || 0),
      accepted_weight: acc.accepted_weight + (Number(cur.accepted_weight !== undefined ? cur.accepted_weight : (cur.total_weight || cur.real_weight || 0)) || 0),
      gold_leaf_weight: acc.gold_leaf_weight + (Number(cur.gold_leaf_weight) || 0),
    }),
    { bag_count: 0, total_weight: 0, accepted_weight: 0, gold_leaf_weight: 0 }
  );

  return (
    <div className="w-full h-screen bg-white flex flex-col">
      <ExitHeader />
      <Header />

      <div className="grid grid-cols-[410px_600px_1fr] gap-1 m-12 flex-1 ">
        <div className="border rounded-2xl flex flex-col justify-between bg-gray-50 mb-20">
          <div className="mx-5">
            <div className="px-4 mt-6">
              <label className="block text-black text-2xl mb-1">
                දළු කිරීම් නිලධාරී
              </label>

              <p className="w-full rounded mt-2 bg-gray-100 text-blue-500 text-xl font-semibold">{loggedUser}</p>
            </div>

            <div className="px-4">
              <label className="block text-black text-2xl mt-2 mb-1">
                අධීක්ෂණය
              </label>
              {error && <p className="text-red-600 mt-2">{error}</p>}
              <div className="relative">
                <select
                  name="selectedOperator"
                  value={leftForm.selectedOperator}
                  onChange={handleLeftFormChange}
                  className="w-full border rounded-xl px-3 py-3 text-xl outline-none appearance-none pr-12 bg-white"
                >
                  <option value=""></option>
                  {supervisors.map((supervisor, index) => (
                    <option key={index} value={supervisor}>{supervisor}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4">
              <label className="block text-black text-2xl mt-2 mb-1">
                ප්‍රවාහන මාර්ගය
              </label>
              {error && <p className="text-red-600 mt-2">{error}</p>}
              <div className="relative">
                <select
                  name="selectedProcess"
                  value={leftForm.selectedProcess}
                  onChange={handleLeftFormChange}
                  className="w-full border rounded-xl px-3 py-3 text-xl outline-none appearance-none pr-12 bg-white"
                >
                  <option value=""></option>
                  {/* අලුත් Line mapping එක */}
                  {lines.map((item, index) => {
                    const lineName = typeof item === "string" ? item : item.LineName;
                    return <option key={index} value={lineName}>{lineName}</option>;
                  })}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 mt-4">
              <label className="block text-black text-2xl mt-2">
                ප්‍රවාහන නියෝජිත
              </label>
              <p className="w-full rounded-xl p-1 bg-gray-50 text-xl ml-2 font-semibold text-blue-600">
                {leftForm.selectedAgent || "පෞද්ගලික ප්‍රවාහනය"}
              </p>
            </div>

          </div>

          <div className="flex flex-col items-center justify-center text-center flex-1 min-h-[350px] w-full border-2 border-green-500 rounded-2xl p-4 pb-20 mt-4 mb-2">
            <div className="flex flex-row items-end justify-center gap-2">
              <p className="text-5xl font-bold text-black">{leftForm.weight.toFixed(2)}</p>
              <p className="text-2xl font-bold text-gray-500 mb-1">KG</p>
            </div>

            <p
              className={`text-4xl font-bold mt-2 ${leftForm.weightStatus ? "text-[#008000]" : "text-red-600"
                }`}
            >
              {leftForm.weightStatus ? "සමබරයි" : "අසමබරයි"}
            </p>
            <button
              ref={leftConfirmRef}
              onClick={handleLeftConfirm}
              disabled={!weightValidate}
              className={`font-medium w-full max-w-xs py-2 mt-6 rounded-lg transition text-white text-2xl ${weightValidate
                ? "bg-green-600 hover:bg-green-700 ring-2 ring-green-500"
                : "bg-gray-400 ring-2 ring-gray-500 cursor-not-allowed"
                }`}
            >
              Confirm
            </button>
          </div>
        </div>

        <div className="border ring-1 border-gray-500 rounded-xl p-4 bg-gray-50 mx-3 space-y-4 shadow-sm mb-20">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">සාමාජික අංකය</label>
              <input
                ref={memberIdRef}
                type="text"
                value={memberDet.id}
                onChange={handleMemberIdChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    fetchMemberData(memberDet.id);
                  }
                }}
                onBlur={() => {
                  if (memberDet.id && memberDet.id.trim() !== "") {
                    fetchMemberData(memberDet.id);
                  }
                }}
                className="w-40 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>

            <div className="flex flex-col items-center">
              <button className="w-16 h-16 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-lg mb-1">
                <img
                  src={qr}
                  alt="Barcode"
                  className="w-10 h-10"
                />
              </button>
            </div>

            <div className="flex flex-col flex-1">
              <label className="text-2xl text-black mb-1">මුලකුරු සමග නම</label>
              {memberDet.error && <p className="text-red-600 mt-1">{memberDet.error}</p>}
              <input
                type="text"
                value={memberDet.name}
                className="w-full h-20 p-2 text-start text-gray-400 font-semibold text-xl bg-gray-50 outline-none "
                readOnly
              />

            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">පිළිගත් දළු බර</label>
              <input
                type="text"
                value={weights.accepted}
                onChange={(e) => handleMiddleChange("accepted", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">රන් දළු බර</label>
              <input
                type="text"
                value={weights.gold}
                onChange={(e) => handleMiddleChange("gold", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">සාමාන්‍ය දළු බර</label>
              <input
                type="text"
                value={weights.normal}
                onChange={(e) => handleMiddleChange("normal", e.target.value)}
                className="w-36 h-20 rounded-xl p-2 text-start text-3xl bg-gray-100 outline-none "
                readOnly
              />

            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">පිලිගත් ගෝනි බර</label>
              <input
                type="text"
                value={weights.bagKg}
                onChange={(e) => handleMiddleChange("bagKg", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>

            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">වතුරට(KG)</label>
              <input
                ref={waterRef}
                type="text"
                value={weights.water}
                onChange={(e) => handleMiddleChange("water", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">මෝරපුවට(KG)</label>
              <input
                type="text"
                value={weights.mora}
                onChange={(e) => handleMiddleChange("mora", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>
          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">ගෝනි ගණන</label>
              <input
                type="text"
                value={weights.bagCount}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col ml-6">
              <label className="text-2xl text-black mb-1">තැම්බුණු(KG)</label>
              <input
                type="text"
                value={weights.wet}
                onChange={(e) => handleMiddleChange("wet", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-2xl text-black mb-1">ප්‍රතික්ෂේපිත(KG)</label>
              <input
                type="text"
                value={weights.rejected}
                onChange={(e) => handleMiddleChange("rejected", e.target.value)}
                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-end justify-evenly space-x-2 pt-14">
            <button
              ref={middleConfirmRef}
              onClick={() => handleMiddleConfirm(weights)}
              className={`w-1/3 font-medium text-white text-2xl px-4 py-2 rounded-lg mb-2 outline-none ${confirmValidate
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 hover:bg-gray-600"
                }`}>
              Confirm
            </button>
            <button
              ref={addRef}
              onClick={() => handleAdd(weights)}
              className={`w-1/3 font-medium text-white text-2xl px-4 py-2 rounded-lg mb-2 outline-none ${inputValidate
                ? "bg-[#E1702F] hover:bg-orange-600"
                : "bg-gray-400 hover:bg-gray-600"
                }`}>
              Add
            </button>
            <button
              onClick={() => handleClear()}
              className="w-1/3 bg-[#616161] font-medium text-white text-2xl px-4 py-2 rounded-lg hover:bg-gray-800 mb-2">
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-col space-y-4 mb-20">
          <div className="border rounded-xl p-3 bg-gray-50 w-full h-52 relative">
            <div className="h-full overflow-y-auto">
              <table className="w-full text-lg text-center border-separate border-spacing-y-2 table-fixed">
                <colgroup>
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>

                <thead className="sticky top-0 bg-gray-50 z-20">
                  <tr className="text-sm text-black font-semibold border-b">
                    <th className="py-2">වාර අංකය</th>
                    <th className="py-2">ගෝනි බර(KG)</th>
                    <th className="py-2">මුළු දළු බර(KG)</th>
                    <th className="py-2">රන් දළු බර(KG)</th>
                    <th className="py-2">සාමාන්‍ය දළු බර(KG)</th>
                  </tr>
                </thead>
                <tbody>
                  {memberRecords.map((row, index) => {
                    const normalLeafValue =
                      row.final_green_leaf_count ??
                      row.nomal_leaf_weight ??
                      row.net_weight ??
                      row.normalLeaf ??
                      row.normal ??
                      0;

                    return (
                      <tr
                        key={index}
                        className="bg-gray-100 hover:bg-gray-200 text-blue-600 shadow-md rounded-2xl border border-gray-300 py-1"
                      >
                        <td className="py-2">{index + 1}</td>
                        <td className="py-2">{row.bag_weight ?? row.bagKg ?? 0}</td>
                        <td className="py-2">{row.total_weight || row.real_weight || 0}</td>
                        <td className="py-2">{row.gold_leaf_weight || row.gold || 0}</td>
                        <td className="py-2">{normalLeafValue}</td>
                      </tr>
                    );
                  })}
                  {/* add some bottom padding so rows don't hide behind sticky footer */}
                  <tr className="h-12"><td colSpan={6} /></tr>
                </tbody>
              </table>
            </div>
          </div>


          <div className="border rounded-xl p-3 bg-gray-50 w-full h-60 flex flex-1 flex-col relative">
            <div className="flex-1 overflow-y-auto pb-14">
              <table className="w-full text-lg text-center border-separate border-spacing-y-2 table-fixed">
                <colgroup>
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "25%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                </colgroup>
                <thead className="sticky top-0 bg-gray-50 shadow-sm z-20">
                  <tr className="text-sm text-black font-semibold border-b">
                    <th className="py-2">සාමාජික අංකය</th>
                    <th className="py-2">නම</th>
                    <th className="py-2">ගෝනි ගණන</th>
                    <th className="py-2">මුළු දළු බර(KG)</th>
                    <th className="py-2">පිළිගත් දළු බර(KG)</th>
                    <th className="py-2">රන් දළු බර(KG)</th>
                  </tr>
                </thead>
                <tbody>
                  {memberSummary.map((row) => (
                    <tr
                      key={row.membernumber}
                      className="bg-[#D8FFD3] hover:bg-green-200 text-blue-600 shadow-md rounded-2xl border border-gray-300 py-1"
                    >
                      <td className="py-2">{row.membernumber}</td>
                      <td className="py-2">{row.name || (String(row.membernumber) === String(memberDet.id) ? memberDet.name : `MEM-${row.membernumber}`)}</td>
                      <td className="py-2">{row.bag_count || 0}</td>
                      <td className="py-2">{row.total_weight || row.real_weight || 0}</td>
                      <td className="py-2">{row.accepted_weight !== undefined ? row.accepted_weight : (row.total_weight || row.real_weight || 0)}</td>
                      <td className="py-2">{row.gold_leaf_weight || 0}</td>
                    </tr>
                  ))}
                  <tr className="h-12"><td colSpan={6} /></tr>
                </tbody>
              </table>
            </div>

            <div className="absolute left-0 right-0 bottom-0 z-30 p-3">
              <table className="w-full text-lg text-center text-blue-700 border-collapse table-fixed shadow-md rounded-lg bg-[#ffcc00] font-bold overflow-hidden">
                <colgroup>
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "25%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                </colgroup>
                <tbody>
                  <tr className="py-1">
                    <td className="py-2 text-sm text-gray-700" colSpan={2}>සම්පූර්ණ තොරතුරු</td>
                    <td className="py-2">{sumTable2.bag_count}</td>
                    <td className="py-2">{sumTable2.total_weight}</td>
                    <td className="py-2">{sumTable2.accepted_weight}</td>
                    <td className="py-2">{sumTable2.gold_leaf_weight}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="border rounded-xl p-2 bg-gray-50 w-full h-20 flex flex-raw items-center justify-end">
            <button className="w-1/3 bg-green-500 text-white text-2xl px-4 py-2 rounded-lg hover:bg-green-600 mb-2 mr-1"
              onClick={handleGenerate}
            >
              ප්‍රවාහන මාර්ග වාර්ථාව
            </button>
          </div>
        </div>
      </div>
      <CustomAlert message={alertMessage} onClose={() => setAlertMessage("")} />
    </div >
  );
};