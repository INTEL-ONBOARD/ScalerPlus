import React, { useRef, useState, useEffect, useContext } from "react";
import axios from "axios";
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
import qr from "../assets/qr_icon.png";
import CustomAlert from "../components/CustomAlert";
import { num, handleAcceptedOrGoldChange, handleSubfieldChange } from "../../../main/utils/WeightUtil";
import { WeightRec } from "../../../main/data/WeightRec";
import { WeightContext } from "../contexts/WeightContext";

export default function Station1() {
    const [records, setRecords] = useState([]);
    const [loggedUser, setLoggedUser] = useState("Loading...");

    const [leftForm, setLeftForm] = useState({
        selectedOperator: "",
        selectedProcess: "",
        weight: 0.00,
        weightStatus: undefined,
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
        boxCount: "",
    });
    const [supervisors, setSupervisors] = useState([]);
    const [error, setError] = useState("");
    const [lines, setLines] = useState([]);
    const [focusIndex, setFocusIndex] = useState(0);
    const [recordsChanged, setRecordsChanged] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [memberDet, setMemberDet] = useState({
        id: "",
        name: "",
        error: "",
    });

    const leftConfirmRef = useRef(null);
    const memberIdRef = useRef(null);
    const bagCountRef = useRef(null);
    const waterRef = useRef(null);
    const middleConfirmRef = useRef(null);

    const enterPath = [
        leftConfirmRef,
        memberIdRef,
        bagCountRef,
        waterRef,
        middleConfirmRef,
    ];

    const escPath = [
        memberIdRef, // last index for backward
        bagCountRef,
        waterRef,
        middleConfirmRef,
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


                const lineRes = await axios.get("http://localhost:5000/api/dropdown/lines");
                if (lineRes.data.success) {
                    setLines(lineRes.data.data);
                }
            } catch (err) {
                setError("Dropdown දත්ත ලබා ගැනීමේ ගැටළුවක්.");
                console.error(err);
            }
        };

        fetchDropdownData();
    }, []);
    // =========================================================

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/station1/");
                if (res.data.success) {
                    setRecords(res.data.data);
                }
            } catch (err) {
                console.error("Error fetching records:", err);
            }
        };

        fetchRecords();
    }, [recordsChanged]);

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
        leftForm.weight > 0 &&
        leftForm.weightStatus == true;

    const handleLeftConfirm = () => {
        if (!weightValidate) return;
        setWeights({
            ...weights,
            acceptedO: Math.floor(leftForm.weight).toString(),
            goldO: "0",
            normalO: Math.floor(leftForm.weight).toString(),
            accepted: Math.floor(leftForm.weight).toString(),
            normal: Math.floor(leftForm.weight).toString(),
        });
    }

    const handleMiddleChange = (field, value) => {
        if (!weights.acceptedO || weights.acceptedO.trim() === "") {
            setAlertMessage("කරුණාකර අදාල දළු බර ඇතුළත් කරන්න.");
            return;
        }
        if (!memberDet.id || memberDet.id.trim() === "") {
            setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
            return;
        }
        if ((!weights.bagCount || weights.bagCount === "") && (!weights.boxCount || weights.boxCount === "")) {
            setAlertMessage("කරුණාකර ගෝනි හෝ පෙට්ටි ගණන ඇතුළත් කරන්න.");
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

                // --- safety guard: no negatives
                if ([accepted, gold, normal, water, mora, wet, rejected].some(v => v < 0))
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

                    return newWeights;
                }

                if (["water", "mora", "wet", "rejected"].includes(field)) {
                    subTotal = water + mora + wet + rejected;
                    newWeights.subTotal = subTotal.toString();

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


    const handleMemberIdChange = async (e) => {
        const id = e.target.value;
        setMemberDet(prev => ({
            ...prev,
            id: id,
            name: "",
            error: "",
        }));

        if (!id) return;

        try {

            const res = await axios.get(`http://localhost:5000/api/members/${id}`);

            if (res.data.success && res.data.data) {

                setMemberDet(prev => ({
                    ...prev,
                    name: res.data.data.CustomNameWithInitials,
                }));
            }
        } catch (error) {
            console.error("Error fetching member data:", error);


            if (error.response && error.response.status === 404) {
                setMemberDet(prev => ({
                    ...prev,
                    error: "සාමාජිකයා සොයාගත නොහැක",
                }));
            } else {
                setMemberDet(prev => ({
                    ...prev,
                    error: "Error fetching member data.",
                }));
            }
        }
    }

    const handleBagCount = (value) => {
        if (value !== "" && !/^[0-9]+$/.test(value)) return;

        let newWeights = { ...weights, bagCount: value };

        if (!memberDet.id || memberDet.id.trim() === "") {
            setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
            return;
        }

        const bagCount = parseInt(value) || 0;
        const acceptedO = parseInt(newWeights.acceptedO) || 0;
        let accepted = parseInt(newWeights.accepted) || 0;

        newWeights.gold = "";
        newWeights.water = "";
        newWeights.mora = "";
        newWeights.wet = "";
        newWeights.rejected = "";

        const maxAccepted = bagCount * 23;

        if (bagCount === 0) {
            newWeights.accepted = acceptedO.toString();
            newWeights.normal = acceptedO.toString();
        } else if (accepted > maxAccepted) {
            newWeights.accepted = maxAccepted.toString();
            newWeights.normal = maxAccepted.toString();
        } else {
            newWeights.accepted = accepted.toString();
        }

        setWeights(newWeights);
    };

    const handleBoxCount = (value) => {
        if (value !== "" && !/^[0-9]+$/.test(value)) return;

        let newWeights = { ...weights, boxCount: value };

        if (!memberDet.id || memberDet.id.trim() === "") {
            setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
            return;
        }

        const boxCount = parseInt(value) || 0;
        const acceptedO = parseInt(newWeights.acceptedO) || 0;

        newWeights.gold = "";
        newWeights.water = "";
        newWeights.mora = "";
        newWeights.wet = "";
        newWeights.rejected = "";

        if (boxCount === 0) {
            // reset to original accepted
            newWeights.accepted = acceptedO.toString();
            newWeights.normal = acceptedO.toString();
        } else {
            // calculate total reduction
            const reduction = Math.ceil(boxCount * 3.5); // round up to nearest integer
            const updatedAccepted = Math.max(acceptedO - reduction, 0); // avoid negative values

            newWeights.accepted = updatedAccepted.toString();
            newWeights.normal = updatedAccepted.toString();
        }

        setWeights(newWeights);
    };


    const inputValidate =
        memberDet.id && memberDet.id.trim() !== "" &&
        (weights.bagCount || weights.boxCount) &&
        weights.accepted &&
        weights.normal;

    const handleMiddleConfirm = async (weights) => {
        // --- Validation
        if (!memberDet.id || memberDet.id.trim() === "") {
            setAlertMessage("කරුණාකර සාමාජික අංකය ඇතුළත් කරන්න.");
            return;
        }
        if ((!weights.bagCount || weights.bagCount === "") && (!weights.boxCount || weights.boxCount === "")) {
            setAlertMessage("කරුණාකර ගෝනි හෝ පෙට්ටි ගණන ඇතුළත් කරන්න.");
            return;
        }
        if (!weights.accepted || weights.accepted === "") {
            setAlertMessage("කරුණාකර අදාල දළු බර ඇතුළත් කරන්න.");
            return;
        }
        if (!weights.normal || weights.normal === "") {
            setAlertMessage("සාමාන්‍ය දළු බර ඇතුළත් කරන්න.");
            return;
        }

        const record = {
            leaf_handover_date: new Date().toISOString(),
            factory: leftForm.selectedFactory || "",
            transportlinename: leftForm.selectedProcess,
            transportagent: leftForm.selectedOperator,
            leaf_weight_officer: loggedUser,
            supervisor: leftForm.selectedOperator,
            membernumber: memberDet.id,
            premembernumber: memberDet.previousId || "",
            bag_count: parseInt(weights.bagCount) || 0,
            box_count: parseInt(weights.boxCount) || 0,
            real_weight: parseFloat(leftForm.weight) || 0,
            total_weight: parseInt(weights.accepted) || 0,
            nomal_leaf_weight: parseInt(weights.normal) || 0,
            gold_leaf_weight: parseInt(weights.gold) || 0,
            wathurata: parseInt(weights.water) || 0,
            morapuwata: parseInt(weights.mora) || 0,
            thambimata: parseInt(weights.wet) || 0,
            rejected: parseInt(weights.rejected) || 0,
            bag_weight: 0,
            box_weight: 0,
            final_green_leaf_count: parseInt(weights.normal) || 0,
            final_gold_leaf_count: parseInt(weights.gold) || 0,
            updated_user: loggedUser || "",
        };
        try {
            // --- Send record to backend
            const res = await axios.post("http://localhost:5000/api/station1/", record);

            if (res.data.success) {
                setAlertMessage("දළු කිරීම සාර්ථකයි!");
                setRecordsChanged(prev => !prev);
            } else {
                console.error("Backend Failure");
                setAlertMessage("දත්ත ඇතුළත් කිරීමට නොහැකි විය.");
                return;
            }
        } catch (err) {
            console.error("Error saving to backend:", err);
            const errMsg = err.response?.data?.message || err.message || "Unknown error";
            setAlertMessage("දත්ත ඇතුළත් කිරීමට නොහැකි විය: " + errMsg);
            return;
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
        });

        setMemberDet({
            id: "",
            name: "",
        });
    };

    const handleClear = () => {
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
        });

        setMemberDet({
            id: "",
            name: "",
        });
    }

    const today = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"


    const filteredRecords = records.filter((r) => {

        const dateString = r.leaf_handover_date || r.createdAt;
        const recordDate = dateString ? dateString.split("T")[0] : null;
        return recordDate === today;
    });


    const filteredMemberRecords = records.filter((r) => {
        const dateString = r.leaf_handover_date || r.createdAt;
        const recordDate = dateString ? dateString.split("T")[0] : null;


        const matchesMember = memberDet.id ? String(r.membernumber) === String(memberDet.id) : false;

        return matchesMember && recordDate === today;
    });

    const sumTable1 = filteredMemberRecords.reduce(
        (acc, cur) => ({
            membernumber: "-",
            bag_count: acc.bag_count + cur.bag_count,
            box_count: acc.box_count + cur.box_count,
            gold_leaf_weight: acc.gold_leaf_weight + cur.gold_leaf_weight,
            nomal_leaf_weight: acc.nomal_leaf_weight + cur.nomal_leaf_weight,
            total_weight: acc.total_weight + cur.total_weight,
        }),
        { membernumber: "-", bag_count: 0, box_count: 0, gold_leaf_weight: 0, nomal_leaf_weight: 0, total_weight: 0 }
    );

    const sumTable2 = filteredRecords.reduce(
        (acc, cur) => ({
            membernumber: "-",
            bag_count: acc.bag_count + cur.bag_count,
            box_count: acc.box_count + cur.box_count,
            gold_leaf_weight: acc.gold_leaf_weight + cur.gold_leaf_weight,
            nomal_leaf_weight: acc.nomal_leaf_weight + cur.nomal_leaf_weight,
            total_weight: acc.total_weight + cur.total_weight,
        }),
        { membernumber: "-", bag_count: 0, box_count: 0, gold_leaf_weight: 0, nomal_leaf_weight: 0, total_weight: 0 }
    );

    return (
        <div className="w-full h-screen bg-white flex flex-col">
            <ExitHeader />
            <Header />

            <div className="grid grid-cols-[410px_600px_1fr] gap-2 m-12 flex-1 ">
                <div className="border rounded-2xl flex flex-col justify-between bg-gray-50 mb-24">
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
                            <div className="relative w-full">
                                <select
                                    name="selectedOperator"
                                    value={leftForm.selectedOperator}
                                    onChange={handleLeftFormChange}
                                    className="w-full border rounded-xl px-2 py-3 text-xl outline-none appearance-none pr-12"
                                >
                                    <option value=""></option>
                                    {supervisors.map((supervisor, index) => (
                                        <option key={index} value={supervisor}>{supervisor}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                                    <div className="w-8 h-8 bg-[#16a34a] rounded-lg flex items-center justify-center">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="px-4 mt-3">
                            <label className="block text-black text-2xl mt-2 mb-1">
                                ප්‍රවාහන මාර්ගය
                            </label>
                            {error && <p className="text-red-600 mt-2">{error}</p>}
                            <div className="relative w-full">
                                <select
                                    name="selectedProcess"
                                    value={leftForm.selectedProcess}
                                    onChange={handleLeftFormChange}
                                    className="w-full border rounded-xl px-2 py-3 text-xl outline-none appearance-none pr-12"
                                >
                                    <option value=""></option>
                                    {lines.map((lineName, index) => (
                                        <option key={index} value={lineName}>{lineName}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                                    <div className="w-8 h-8 bg-[#16a34a] rounded-lg flex items-center justify-center">
                                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-full border-2 border-green-500 rounded-2xl pt-20 p-6 b-6">
                        <div className="flex flex-row items-end justify-center gap-2 mr-6">
                            <p className="text-6xl font-bold text-black">{leftForm.weight.toFixed(2)}</p>
                            <p className="text-3xl font-bold text-gray-500">KG</p>
                        </div>

                        <p
                            className={`text-5xl font-bold mt-1 flex items-center justify-center ${leftForm.weightStatus ? "text-[#008000]" : "text-red-600"
                                }`}
                        >
                            {leftForm.weightStatus ? "සමබරයි" : "අසමබරයි"}
                        </p>
                        <button
                            ref={leftConfirmRef}
                            onClick={handleLeftConfirm}
                            disabled={!weightValidate}
                            className={`font-medium px-4 mx-4 py-2 mt-8 rounded-lg transition text-white text-2xl ${weightValidate
                                ? "bg-green-600 hover:bg-green-700 ring-2 ring-green-500"
                                : "bg-gray-400 ring-2 ring-gray-500 cursor-not-allowed"
                                }`}>
                            Confirm
                        </button>
                    </div>
                </div>

                <div className="border-2 border-green-500 rounded-xl p-4 bg-gray-50 mx-3 space-y-4 shadow-sm mb-24 outline-none">
                    <div className="flex items-end justify-between gap-3">
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">සාමාජික අංකය</label>
                            <input
                                type="text"
                                ref={memberIdRef}
                                value={memberDet.id}
                                onChange={handleMemberIdChange}
                                className="w-40 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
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
                                className="w-full h-20 p-2 text-start text-blue-500 text-xl font-semibold bg-gray-50 outline-none "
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
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                                readOnly
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">රන් දළු බර</label>
                            <input
                                type="text"
                                value={weights.gold}
                                onChange={(e) => handleMiddleChange("gold", e.target.value)}
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">සාමාන්‍ය දළු බර</label>
                            <input
                                type="text"
                                value={weights.normal}
                                className="w-36 h-20 rounded-xl p-2 text-start text-4xl bg-gray-100 outline-none "
                                readOnly
                            />

                        </div>
                    </div>

                    <hr className="border-t border-gray-300 my-3" />

                    <div className="flex items-end justify-evenly gap-1">
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">ගෝනි ගණන</label>
                            <input
                                ref={bagCountRef}
                                type="text"
                                value={weights.bagCount}
                                onChange={(e) => handleBagCount(e.target.value)}
                                className={`w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none 
                                    ${weights.boxCount ? "opacity-50 cursor-not-allowed" : ""}`}
                            />
                        </div>

                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">වතුරට</label>
                            <input
                                type="text"
                                ref={waterRef}
                                value={weights.water}
                                onChange={(e) => handleMiddleChange("water", e.target.value)}
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">මෝරපුවට</label>
                            <input
                                type="text"
                                value={weights.mora}
                                onChange={(e) => handleMiddleChange("mora", e.target.value)}
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                            />
                        </div>
                    </div>
                    <div className="flex items-end justify-evenly gap-1">
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">පෙට්ටි ගණන</label>
                            <input
                                type="text"
                                value={weights.boxCount}
                                onChange={(e) => handleBoxCount(e.target.value)}
                                className={`w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none 
                                    ${weights.bagCount ? "opacity-50 cursor-not-allowed" : ""}`}
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">තැම්බුණු</label>
                            <input
                                type="text"
                                value={weights.wet}
                                onChange={(e) => handleMiddleChange("wet", e.target.value)}
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-2xl text-black mb-1">ප්‍රතික්ෂේපිත</label>
                            <input
                                type="text"
                                value={weights.rejected}
                                onChange={(e) => handleMiddleChange("rejected", e.target.value)}
                                className="w-36 h-20 border border-gray-400 rounded-xl p-2 text-start text-4xl bg-gray-100 focus:border-green-600 focus:border-2 outline-none "
                            />
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex items-end justify-evenly space-x-2 pt-10">
                        <button
                            ref={middleConfirmRef}
                            onClick={() => handleMiddleConfirm(weights)}
                            className={`w-1/2  font-medium text-2xl text-white px-4 py-2 mx-3 rounded-lg  mb-2 outline-none ${inputValidate
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-gray-400 hover:bg-gray-600"
                                }`}>
                            Confirm
                        </button>
                        <button
                            onClick={() => handleClear()}
                            className="w-1/2 bg-[#616161] font-medium text-white text-2xl px-4 py-2 mx-3 rounded-lg hover:bg-gray-800 mb-2">
                            Clear
                        </button>
                    </div>
                </div>

                <div className="flex flex-col h-full space-y-4 mb-24 gap-1">
                    <div className="border rounded-xl p-3 bg-gray-50 w-full h-72 relative">
                        <div className="h-full overflow-y-auto">
                            <table className="w-full text-lg text-center border-separate border-spacing-y-2 table-fixed">
                                <colgroup>
                                    <col style={{ width: "8%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                </colgroup>

                                <thead className="sticky top-0 bg-gray-50 z-20">
                                    <tr className="text-sm text-black font-semibold border-b">
                                        <th className="py-2">වාර අංකය</th>
                                        <th className="py-2">ගෝනි ගණන(n)</th>
                                        <th className="py-2">පෙට්ටි ගණන(n)</th>
                                        <th className="py-2">රන් දළු බර(KG)</th>
                                        <th className="py-2">සාමාන්‍ය දළු බර(KG)</th>
                                        <th className="py-2">මුළු දළු බර(KG)</th>
                                    </tr>
                                </thead>

                                <tbody className="gap-2">
                                    {filteredMemberRecords.map((row, index) => (
                                        <tr
                                            key={index}

                                            className="bg-[#f0f6ff] hover:bg-blue-100 text-blue-600 font-medium shadow-sm transition-colors"
                                        >

                                            <td className="py-3 first:rounded-l-lg">{index + 1}</td>
                                            <td className="py-3">{row.bag_count}</td>
                                            <td className="py-3">{row.box_count}</td>
                                            <td className="py-3">{row.gold_leaf_weight}</td>
                                            <td className="py-3">{row.nomal_leaf_weight}</td>
                                            <td className="py-3 last:rounded-r-lg">{row.total_weight}</td>
                                        </tr>
                                    ))}
                                    <tr className="h-12"><td colSpan={6} /></tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="absolute left-0 right-0 bottom-0 z-30 p-3">
                            <table className="w-full text-lg text-center text-blue-600 border-collapse table-fixed shadow-md rounded-lg bg-gray-300 font-bold overflow-hidden">
                                <colgroup>
                                    <col style={{ width: "8%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                </colgroup>
                                <tbody>
                                    <tr className="py-1">
                                        <td className="py-2 text-sm text-gray-500">මාර්ග තොරතුරු</td>
                                        <td className="py-2">{sumTable1.bag_count}</td>
                                        <td className="py-2">{sumTable1.box_count}</td>
                                        <td className="py-2">{sumTable1.gold_leaf_weight}</td>
                                        <td className="py-2">{sumTable1.nomal_leaf_weight}</td>
                                        <td className="py-2">{sumTable1.total_weight}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="border rounded-xl p-3 bg-gray-50 w-full h-96 flex flex-col relative">
                        <div className="h-full overflow-y-auto">
                            <table className="w-full text-lg text-center border-separate border-spacing-y-2 table-fixed">
                                <colgroup>
                                    <col style={{ width: "8%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                </colgroup>

                                <thead className="sticky top-0 bg-gray-50 z-20">
                                    <tr className="text-sm text-black font-semibold border-b">
                                        <th className="py-2">සාමාජික අංකය</th>
                                        <th className="py-2">ගෝනි ගණන(n)</th>
                                        <th className="py-2">පෙට්ටි ගණන(n)</th>
                                        <th className="py-2">රන් දළු බර(KG)</th>
                                        <th className="py-2">සාමාන්‍ය දළු බර(KG)</th>
                                        <th className="py-2">මුළු දළු බර(KG)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRecords.map((row, index) => (
                                        <tr
                                            key={index}

                                            className="bg-[#f0f6ff] hover:bg-blue-100 text-blue-600 font-medium shadow-sm transition-colors"
                                        >
                                            <td className="py-3 first:rounded-l-lg">{row.membernumber}</td>
                                            <td className="py-3">{row.bag_count}</td>
                                            <td className="py-3">{row.box_count}</td>
                                            <td className="py-3">{row.gold_leaf_weight}</td>
                                            <td className="py-3">{row.nomal_leaf_weight}</td>
                                            <td className="py-3 last:rounded-r-lg">{row.total_weight}</td>
                                        </tr>
                                    ))}
                                    <tr className="h-12"><td colSpan={6} /></tr>
                                </tbody>
                            </table>
                        </div>


                        <div className="absolute left-0 right-0 bottom-0 z-30 p-3">
                            <table className="w-full text-lg text-center text-blue-700 border-collapse table-fixed shadow-md rounded-lg bg-[#ffcc00] font-bold overflow-hidden">
                                <colgroup>
                                    <col style={{ width: "12%" }} />
                                    <col style={{ width: "12%" }} />
                                    <col style={{ width: "16%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                    <col style={{ width: "20%" }} />
                                </colgroup>
                                <tbody>
                                    <tr className="py-1">
                                        <td className="py-2 text-sm text-gray-700">සම්පූර්ණ තොරතුරු</td>
                                        <td className="py-2">{sumTable2.bag_count}</td>
                                        <td className="py-2">{sumTable2.box_count}</td>
                                        <td className="py-2">{sumTable2.gold_leaf_weight}</td>
                                        <td className="py-2">{sumTable2.nomal_leaf_weight}</td>
                                        <td className="py-2">{sumTable2.total_weight}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            <CustomAlert message={alertMessage} onClose={() => setAlertMessage("")} />
        </div >
    );
};