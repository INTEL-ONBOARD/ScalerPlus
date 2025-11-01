import React, { useRef, useState, useEffect, useContext } from "react";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import qr from "../assets/qr_icon.png";
import SupervisorService from "../../../main/services/SupervisorService";
import LineService from "../../../main/services/LineService";
import MemberService from "../../../main/services/MemberService";
import { WeightRec } from "../../../main/data/WeightRec";
import { WeightContext } from "../contexts/WeightContext";

export default function Station2() {
  const { bagRecords, addBagRecord } = useContext(WeightContext);

  const [leftForm, setLeftForm] = useState({
    selectedOperator: "",
    selectedProcess: "",
    selectedAgent: "",
    weight: 10.8,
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
    setLeftForm(prev => ({
      ...prev,
      weightStatus: false
    }));
  }, [leftForm.weight]);

  useEffect(() => {
    //localStorage.removeItem("bagRecords");  //DONT REMOVE THIS YET!!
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

  const storedData = JSON.parse(localStorage.getItem("weightRecords")) || [];
  const today = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"

  useEffect(() => {
    {/** 
      setLeftForm(prev => ({
      ...prev,
      selectedAgent: selectedProcess.agent
    }));
      */}



    const Data = storedData.filter(
      (item) =>
        item.line === leftForm.selectedProcess &&
        item.timestamp.startsWith(today) &&
        item.bagCount > 0
    );

    const combinedByMember = Object.values(
      Data.reduce((acc, curr) => {
        const memberId = curr.memberId;
        const memberName = curr.memberName;

        if (!acc[memberId]) {
          acc[memberId] = {
            memberId,
            memberName,
            acceptedO: 0,
            goldO: 0,
            normalO: 0,
            accepted: 0,
            gold: 0,
            normal: 0,
            water: 0,
            mora: 0,
            wet: 0,
            rejected: 0,
            subTotal: 0,
            bagCount: 0,
          };
        }

        acc[memberId].memberName = memberName;
        acc[memberId].acceptedO += Number(curr.acceptedO) || 0;
        acc[memberId].goldO += Number(curr.goldO) || 0;
        acc[memberId].normalO += Number(curr.normalO) || 0;
        acc[memberId].accepted += Number(curr.accepted) || 0;
        acc[memberId].gold += Number(curr.gold) || 0;
        acc[memberId].normal += Number(curr.normal) || 0;
        acc[memberId].water += Number(curr.water) || 0;
        acc[memberId].mora += Number(curr.mora) || 0;
        acc[memberId].wet += Number(curr.wet) || 0;
        acc[memberId].rejected += Number(curr.rejected) || 0;
        acc[memberId].subTotal += Number(curr.subTotal) || 0;
        acc[memberId].bagCount += Number(curr.bagCount) || 0;

        return acc;
      }, {})
    );
    setMemberSummary(combinedByMember);

  }, [leftForm.selectedProcess]);

  const handleLeftFormChange = (e) => {
    const { name, value } = e.target;
    setLeftForm({
      ...leftForm,
      [name]: value,
    });
  }

  const weightValidate =
    leftForm.selectedOperator !== "" &&
    leftForm.selectedProcess !== "" &&
    leftForm.weight > 0;
  leftForm.weightStatus = true;

  const handleLeftConfirm = () => {
    if (!weightValidate) return;
    if (leftForm.weight > weights.accepted) return;

    const newBagKg = Math.ceil(leftForm.weight);
    const newSubTotal = parseInt(weights.subTotal) + newBagKg;
    const newNormal = parseInt(weights.normal) - newBagKg;
    const newAccepted = parseInt(weights.accepted) - newBagKg;
    setWeights({
      ...weights,
      accepted: newAccepted.toString(),
      normal: newNormal.toString(),
      subTotal: newSubTotal.toString(),
      bagKg: newBagKg.toString(),
    });
  }

  const handleMemberIdChange = async (e) => {
    const id = e.target.value;
    setMemberDet(prev => ({
      ...prev,
      id: id,
      name: "",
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
      return;
    }
    try {
      const member = await MemberService.getMemberNameById(Number(id));
      if (member) {
        setMemberDet(prev => ({
          ...prev,
          name: member.name,
        }));

        const Data = storedData.filter((item) =>
          item.line === leftForm.selectedProcess &&
          item.timestamp.startsWith(today) &&
          item.memberId == Number(id) &&
          item.bagCount > 0);

        const combinedData = Data.reduce((acc, curr) => ({
          acceptedO: acc.acceptedO + (Number(curr.acceptedO) || 0),
          goldO: acc.goldO + (Number(curr.goldO) || 0),
          normalO: acc.normalO + (Number(curr.normalO) || 0),
          accepted: acc.accepted + (Number(curr.accepted) || 0),
          gold: acc.gold + (Number(curr.gold) || 0),
          normal: acc.normal + (Number(curr.normal) || 0),
          water: acc.water + (Number(curr.water) || 0),
          mora: acc.mora + (Number(curr.mora) || 0),
          wet: acc.wet + (Number(curr.wet) || 0),
          rejected: acc.rejected + (Number(curr.rejected) || 0),
          subTotal: acc.subTotal + (Number(curr.subTotal) || 0),
          bagCount: acc.bagCount + (Number(curr.bagCount) || 0),
        }),
          { acceptedO: 0, goldO: 0, normalO: 0, accepted: 0, gold: 0, normal: 0, water: 0, mora: 0, wet: 0, rejected: 0, subTotal: 0, bagCount: 0 });
        setWeights(prev => ({
          ...prev,
          acceptedO: combinedData.acceptedO,
          goldO: combinedData.goldO,
          normalO: combinedData.normalO,
          accepted: combinedData.accepted,
          gold: combinedData.gold,
          normal: combinedData.normal,
          water: combinedData.water,
          mora: combinedData.mora,
          wet: combinedData.wet,
          rejected: combinedData.rejected,
          subTotal: combinedData.subTotal,
          bagCount: combinedData.bagCount
        }));

      }
      else {
        setMemberDet(prev => ({
          ...prev,
          error: "Member not found.",
        }));
      }
    } catch (error) {
      setMemberDet(prev => ({
        ...prev,
        error: "Error fetching member data.",
      }));

    }
  }

  const handleMiddleChange = (field, value) => {
    if (!memberDet.id || memberDet.id.trim() === "") {
      window.setTimeout(() => alert("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න."), 0);
      return;
    }
    if (!weights.bagCount || weights.bagCount === "") {
      window.setTimeout(() => alert("කරුණාකර ගෝනි ගණන ඇතුළත් කරන්න."), 0);
      return;
    }
    if (!weights.bagKg || weights.bagKg === "") {
      window.setTimeout(() => alert("කරුණාකර ගෝනි බර ඇතුළත් කරන්න."), 0);
      return;
    }
    if (value === "" || /^[0-9]+$/.test(value)) {
      setWeights(prev => {
        let newWeights = { ...prev, [field]: value };

        const acceptedO = parseInt(newWeights.acceptedO) || 0;
        let goldO = parseInt(newWeights.goldO) || 0;
        const normalO = parseInt(newWeights.normalO) || 0;
        let accepted = parseInt(newWeights.accepted) || 0;
        let gold = parseInt(newWeights.gold) || 0;
        let normal = parseInt(newWeights.normal) || 0;
        let water = parseInt(newWeights.water) || 0;
        let mora = parseInt(newWeights.mora) || 0;
        let wet = parseInt(newWeights.wet) || 0;
        let rejected = parseInt(newWeights.rejected) || 0;
        let subTotal = parseInt(newWeights.subTotal) || 0;
        let bagKg = parseInt(newWeights.bagKg) || 0;

        // --- safety guard: no negatives
        if ([accepted, gold, normal, water, mora, wet, rejected, bagKg].some(v => v < 0))
          return prev;

        if (field === "gold" && gold > accepted) return prev;

        if (["accepted", "gold"].includes(field)) {
          if (goldO === 0) {
            goldO = gold;
            newWeights.goldO = gold.toString();
          }

          const newNormal = accepted - gold >= 0 ? accepted - gold : 0;
          newWeights.normal = newNormal.toString();

          newWeights.water = "";
          newWeights.mora = "";
          newWeights.wet = "";
          newWeights.rejected = "";
          newWeights.bagKg = "";

          return newWeights;
        }

        if (["water", "mora", "wet", "rejected", "bagKg"].includes(field)) {
          //accepted = accepted - bagKg;
          //newWeights.accepted = accepted.toString();
          subTotal = water + mora + wet + rejected + bagKg;
          newWeights.subTotal = subTotal.toString();

          if (!bagKg || bagKg === 0) {
            newWeights.accepted = acceptedO.toString(); // restore accepted
            subTotal = water + mora + wet + rejected + bagKg;
            const restoredNormal = acceptedO - gold - subTotal;
            newWeights.normal = restoredNormal.toString();
            return newWeights;
          }

          if (subTotal > accepted) return prev;

          let newNormal = accepted - gold - subTotal;
          let overflow = 0;

          if (newNormal < 0) {
            overflow = Math.abs(newNormal);
            newNormal = 0;
            gold = Math.max(0, gold - overflow);
          } else {
            const remaining = accepted - subTotal;
            const goldUsed = goldO - gold;

            if (goldUsed > 0) {
              const restoreToGold = Math.min(goldUsed, remaining);
              gold += restoreToGold;
              newNormal = accepted - gold - subTotal;
            } else {
              newNormal = accepted - gold - subTotal;
            }
          }

          if (newNormal < 0) newNormal = 0;
          if (gold < 0) gold = 0;
          if (subTotal == 0) {
            gold = goldO;
            newNormal = accepted - gold;
          }
          if (subTotal + gold + newNormal > accepted) {
            const diff = (subTotal + gold + newNormal) - accepted;
            if (newNormal >= diff) newNormal -= diff;
            else gold = Math.max(0, gold - diff);
          }

          newWeights.normal = newNormal.toString();
          newWeights.gold = gold.toString();
        }

        return newWeights;
      });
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
      window.setTimeout(() => alert("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න."), 0);
      return;
    }
    if (!weights.bagKg || weights.bagKg === "") {
      window.setTimeout(() => alert("කරුණාකර ගෝනි බර ඇතුළත් කරන්න."), 0);
      return;
    }

    const record = new WeightRec({
      supervisor: leftForm.selectedOperator,
      line: leftForm.selectedProcess,
      memberId: memberDet.id,
      memberName: memberDet.name,
      bagCount: parseInt(weights.bagCount) || 0,
      bagKg: parseInt(weights.bagKg) || 0,
      boxCount: parseInt(weights.boxCount) || 0,
      acceptedO: parseInt(weights.acceptedO) || 0,
      goldO: parseInt(weights.goldO) || 0,
      normalO: parseInt(weights.normalO) || 0,
      accepted: parseInt(weights.accepted) || 0,
      gold: parseInt(weights.gold) || 0,
      normal: parseInt(weights.normal) || 0,
      subTotal: parseInt(weights.subTotal) || 0,
      water: parseInt(weights.water) || 0,
      mora: parseInt(weights.mora) || 0,
      wet: parseInt(weights.wet) || 0,
      rejected: parseInt(weights.rejected) || 0,
      timestamp: new Date().toISOString(),
    });

    setMemberRecords((prev) => [...prev, record]);
    setWeights((prev) => ({
      ...prev,
      bagKg: "",
    }));
  };

  const handleMiddleConfirm = (weights) => {
    // --- Validation
    if (!memberDet.id || memberDet.id.trim() === "") {
      window.setTimeout(() => alert("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න."), 0);
      return;
    }

    const totalBagKg = memberRecords.reduce(
      (sum, rec) => sum + (parseInt(rec.bagKg) || 0),
      0
    );

    const record = new WeightRec({
      supervisor: leftForm.selectedOperator,
      line: leftForm.selectedProcess,
      memberId: memberDet.id,
      memberName: memberDet.name,
      bagCount: parseInt(weights.bagCount) || 0,
      bagKg: totalBagKg,
      boxCount: parseInt(weights.boxCount) || 0,
      acceptedO: parseInt(weights.acceptedO) || 0,
      goldO: parseInt(weights.goldO) || 0,
      normalO: parseInt(weights.normalO) || 0,
      accepted: parseInt(weights.accepted) || 0,
      gold: parseInt(weights.gold) || 0,
      normal: parseInt(weights.normal) || 0,
      subTotal: parseInt(weights.subTotal) || 0,
      water: parseInt(weights.water) || 0,
      mora: parseInt(weights.mora) || 0,
      wet: parseInt(weights.wet) || 0,
      rejected: parseInt(weights.rejected) || 0,
      timestamp: new Date().toISOString(),
    });

    // --- Add to context (and localStorage)
    addBagRecord(record);
    //console.log(record);

    // --- Show confirmation alert asynchronously
    window.setTimeout(() => alert("ගෝනි කිරීම සාර්ථකයි!"), 0);
    setMemberRecords([]);
    setMemberSummary(prev =>
      prev.filter(r => r.memberId !== memberDet.id)
    );

    const allBagRecords = JSON.parse(localStorage.getItem("bagRecords")) || [];
    console.log("📦 All Bag Records:", allBagRecords);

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
          const restoredAccepted = (parseInt(prev.accepted) || 0) + (parseInt(lastRecord.bagKg) || 0);
          const restoredNormal = (parseInt(prev.normal) || 0) + (parseInt(lastRecord.bagKg) || 0);
          const restoredSubTotal = Math.max((parseInt(prev.subTotal) || 0) - (parseInt(lastRecord.bagKg) || 0), 0);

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


  const filteredMemberRecords = bagRecords.filter((r) => {
    const recordDate = r.timestamp.split("T")[0]; // extract date part
    const matchesMember = memberDet.id ? r.memberId.includes(memberDet.id) : false;
    const matchesLine = leftForm.selectedProcess ? r.line.includes(leftForm.selectedProcess) : false;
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
                name="selectedOperator"
                value={leftForm.selectedOperator}
                onChange={handleLeftFormChange}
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
                name="selectedProcess"
                value={leftForm.selectedProcess}
                onChange={handleLeftFormChange}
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
              <p className="w-full rounded p-1 bg-gray-50 text-xl ml-2 text-gray-500">පෞද්ගලික ප්‍රවාහනය</p>  {/*පෞද්ගලික ප්‍රවාහනය*/}{/*selectedAgent*/}
            </div>

          </div>

          <div className="flex flex-col w-full border-2 border-green-500 rounded-xl pt-8 p-6 b-6">
            <div className="flex flex-row items-end justify-start gap-2 mr-6">
              <p className="text-7xl font-bold text-black">{leftForm.weight.toFixed(1)}</p>
              <p className="text-3xl font-bold text-gray-500">KG</p>
            </div>

            <p
              className={`text-5xl font-bold mt-1 ${leftForm.weightStatus ? "text-[#008000]" : "text-red-600"
                }`}>{leftForm.weightStatus ? "සමබරයි" : "අසමබරයි"}
            </p>
            <button
              ref={leftConfirmRef}
              onClick={handleLeftConfirm}
              disabled={!weightValidate}
              className={`font-medium px-1 mx-4 py-1 mt-8 rounded-lg transition text-white text-lg ${weightValidate
                ? "bg-green-600 hover:bg-green-700 ring-2 ring-green-500"
                : "bg-gray-400 ring-2 ring-gray-500 cursor-not-allowed"
                }`}>

              Confirm
            </button>
          </div>
        </div>

        <div className="border rounded-xl p-4 bg-gray-50 mx-3 space-y-4 shadow-sm mb-20">
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">සාමාජික අංකය</label>
              <input
                ref={memberIdRef}
                type="text"
                value={memberDet.id}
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
              {memberDet.error && <p className="text-red-600 mt-1">{memberDet.error}</p>}
              <input
                type="text"
                value={memberDet.name}
                className="w-full h-14 p-2 text-start text-gray-400 font-semibold bg-gray-50 outline-none "
                readOnly
              />

            </div>
          </div>

          <hr className="border-t border-gray-300 my-3" />

          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">පිළිගත් දළු බර</label>
              <input
                type="text"
                value={weights.accepted}
                onChange={(e) => handleMiddleChange("accepted", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">රන් දළු බර</label>
              <input
                type="text"
                value={weights.gold}
                onChange={(e) => handleMiddleChange("gold", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">සාමාන්‍ය දළු බර</label>
              <input
                type="text"
                value={weights.normal}
                onChange={(e) => handleMiddleChange("normal", e.target.value)}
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
                value={weights.bagKg}
                onChange={(e) => handleMiddleChange("bagKg", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>

            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">වතුරට(KG)</label>
              <input
                ref={waterRef}
                type="text"
                value={weights.water}
                onChange={(e) => handleMiddleChange("water", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">මෝරපුවට(KG)</label>
              <input
                type="text"
                value={weights.mora}
                onChange={(e) => handleMiddleChange("mora", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>
          <div className="flex items-end justify-evenly gap-1">
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">ගෝනි ගණන</label>
              <input
                type="text"
                value={weights.bagCount}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">තැම්බුණු(KG)</label>
              <input
                type="text"
                value={weights.wet}
                onChange={(e) => handleMiddleChange("wet", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
            <div className="flex flex-col">
              <label className="text-lg text-gray-700 font-bold mb-1">ප්‍රතික්ෂේපිත(KG)</label>
              <input
                type="text"
                value={weights.rejected}
                onChange={(e) => handleMiddleChange("rejected", e.target.value)}
                className="w-32 h-16 border border-gray-400 rounded-xl p-2 text-start text-3xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-end justify-evenly space-x-2 pt-5">
            <button
              ref={middleConfirmRef}
              onClick={() => handleMiddleConfirm(weights)}
              className={`w-1/3 font-medium text-white px-4 py-2 rounded-lg mb-2 outline-none ${confirmValidate
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 hover:bg-gray-600"
                }`}>
              Confirm
            </button>
            <button
              ref={addRef}
              onClick={() => handleAdd(weights)}
              className={`w-1/3 font-medium text-white px-4 py-2 rounded-lg mb-2 outline-none ${inputValidate
                ? "bg-[#E1702F] hover:bg-orange-600"
                : "bg-gray-400 hover:bg-gray-600"
                }`}>
              Add
            </button>
            <button
              onClick={() => handleClear()}
              className="w-1/3 bg-[#616161] font-medium text-white px-4 py-2 rounded-lg hover:bg-gray-800 mb-2">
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
                  {memberRecords.map((row, index) => (
                    <tr
                      key={index}
                      className="bg-gray-100 hover:bg-gray-200 text-blue-600 shadow-md rounded-2xl border border-gray-300"
                    >
                      <td className="py-2">{index + 1}</td>
                      <td className="py-2">{row.bagKg}</td>
                      <td className="py-2">{row.accepted}</td>
                      <td className="py-2">{row.gold}</td>
                      <td className="py-2">{row.normal}</td>
                    </tr>
                  ))}
                  {/* add some bottom padding so rows don't hide behind sticky footer */}
                  <tr className="h-12"><td colSpan={6} /></tr>
                </tbody>
              </table>
            </div>

            {/* Fixed bottom total row */}
            {/**
            <div className="absolute left-0 right-0 bottom-0 z-30 p-3 rounded-xl">
              <table className="w-full text-sm text-center text-blue-600 border-collapse table-fixed shadow-md rounded-lg bg-gray-400 font-semibold">
                <colgroup>
                  //same widths as above
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "20%" }} />
                </colgroup>

                <tbody>
                  <tr>
                    <td className="py-2">{sumTable1.id}</td>
                    <td className="py-2">{sumTable1.bagKg}</td>
                    <td className="py-2">{sumTable1.accepted}</td>
                    <td className="py-2">{sumTable1.gold}</td>
                    <td className="py-2">{sumTable1.normal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
             */}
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
                {memberSummary.map((row) => (
                  <tr
                    key={row.memberId}
                    className="bg-[#D8FFD3] hover:bg-green-200 text-blue-600 shadow-md rounded-2xl border border-gray-300"
                  >
                    <td className="py-2">{row.memberId}</td>
                    <td className="py-2">{row.memberName}</td>
                    <td className="py-2">{row.bagCount}</td>
                    <td className="py-2">{row.bagCount}</td>
                    <td className="py-2">{row.acceptedO}</td>
                    <td className="py-2">{row.accepted}</td>
                    <td className="py-2">{row.gold}</td>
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