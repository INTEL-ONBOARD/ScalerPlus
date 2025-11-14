import LeafStation1 from "../model/LeafStation1.js";
import CombinedLeaf from "../model/CombinedLeaf.js";

export const createRecord = async (req, res) => {
    try {
        const record = await CombinedLeaf.create(req.body);
        res.status(201).json({ success: true, data: record });
    } catch (error) {
        console.error("Error saving record:", error);
        res.status(500).json({ success: false, message: "Failed to save record" });
    }
};

export const getRecords = async (req, res) => {
    try {
        const records = await CombinedLeaf.find().lean(); // .lean() returns plain JS objects

        res.status(200).json({
            success: true,
            data: records,
        });
    } catch (err) {
        console.error("Error fetching records:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const combineRecords = async (req, res) => {
    try {
        const today = new Date().toISOString().split("T")[0];

        const records = await LeafStation1.find({
            createdAt: {
                $gte: new Date(`${today}T00:00:00.000Z`),
                $lte: new Date(`${today}T23:59:59.999Z`)
            }
        }).lean();

        if (!records || records.length === 0) {
            return res.status(200).json({ success: true, message: "No records to combine", data: [] });
        }

        const filtered = records.filter(r => r.bag_count > 0);

        if (filtered.length === 0) {
            return res.status(200).json({ success: true, message: "No valid records (bag_count > 0)", data: [] });
        }

        const grouped = {};

        for (const rec of filtered) {
            const key = `${rec.membernumber}_${rec.transportlinename}`;
            if (!grouped[key]) {
                grouped[key] = [];
            }
            grouped[key].push(rec);
        }

        const combinedDocs = Object.values(grouped).map(group => {
            const base = group[0];

            const sumField = field =>
                group.reduce((acc, r) => acc + (Number(r[field]) || 0), 0);

            return {
                leaf_handover_date: base.leaf_handover_date,
                factory: base.factory,
                transportlinename: base.transportlinename,
                transportagent: base.transportagent,
                leaf_weight_officer: base.leaf_weight_officer,
                supervisor: base.supervisor,
                membernumber: base.membernumber,
                premembernumber: base.premembernumber,
                bag_count: sumField("bag_count"),
                box_count: sumField("box_count"),
                real_weight: sumField("real_weight"),
                total_weight: sumField("total_weight"),
                nomal_leaf_weight: sumField("nomal_leaf_weight"),
                gold_leaf_weight: sumField("gold_leaf_weight"),
                wathurata: sumField("wathurata"),
                morapuwata: sumField("morapuwata"),
                thambimata: sumField("thambimata"),
                rejected: sumField("rejected"),
                bag_weight: sumField("bag_weight"),
                box_weight: sumField("box_weight"),
                final_green_leaf_count: sumField("final_green_leaf_count"),
                final_gold_leaf_count: sumField("final_gold_leaf_count"),
                updated_user: base.updated_user,
            };
        });

        await CombinedLeaf.deleteMany({});

        const saved = await CombinedLeaf.insertMany(combinedDocs);

        const usedRecordIds = filtered.map((r) => r._id);
        await LeafStation1.deleteMany({ _id: { $in: usedRecordIds } });

        res.status(201).json({
            success: true,
            message: "Combined records successfully saved",
            count: saved.length,
            data: saved,
        });
    } catch (error) {
        console.error("Error combining records:", error);
        res.status(500).json({ success: false, message: "Failed to combine records" });
    }
};
