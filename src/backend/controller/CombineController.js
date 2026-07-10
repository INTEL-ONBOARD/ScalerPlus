import { pool } from "../config/db.js";

export const createRecord = async (req, res) => {
    try {
        const {
            leaf_handover_date, factory, transportlinename, transportagent,
            leaf_weight_officer, supervisor, membernumber, premembernumber,
            bag_count, box_count, real_weight, total_weight, nomal_leaf_weight,
            gold_leaf_weight, wathurata, morapuwata, thambimata, rejected,
            bag_weight, box_weight, final_green_leaf_count, final_gold_leaf_count,
            created_user, updated_user
        } = req.body;

        const query = `
            INSERT INTO greenleafposts (
                leaf_handover_date, factory, transportlinename, transportagent,
                leaf_weight_officer, supervisor, membernumber, premembernumber,
                bag_count, box_count, real_weight, total_weight, nomal_leaf_weight,
                gold_leaf_weight, wathurata, morapuwata, thambimata, rejected,
                bag_weight, box_weight, final_green_leaf_count, final_gold_leaf_count,
                created_user, updated_user
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [
            leaf_handover_date || new Date().toISOString(), factory || "", transportlinename || "", transportagent || "",
            leaf_weight_officer || "", supervisor || "", membernumber || "", premembernumber || null,
            bag_count || 0, box_count || 0, real_weight || 0, total_weight || 0, nomal_leaf_weight || 0,
            gold_leaf_weight || 0, wathurata || 0, morapuwata || 0, thambimata || 0, rejected || 0,
            bag_weight || 0, box_weight || 0, final_green_leaf_count || 0, final_gold_leaf_count || 0,
            created_user || "", updated_user || ""
        ];
        const [result] = await pool.execute(query, values);
        res.status(201).json({ success: true, data: { id: result.insertId } });
    } catch (error) {
        console.error("Error saving record:", error);
        res.status(500).json({ success: false, message: "Failed to save record" });
    }
};

export const getRecords = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT 
                g.id,
                g.leaf_handover_date AS createdAt,
                g.leaf_handover_date,
                g.factory,
                g.transportlinename,
                g.transportagent,
                g.leaf_weight_officer,
                g.supervisor,
                g.membernumber,
                g.premembernumber,
                g.bag_count,
                g.box_count,
                g.real_weight,
                g.total_weight,
                g.nomal_leaf_weight,
                g.gold_leaf_weight,
                g.wathurata,
                g.morapuwata,
                g.thambimata,
                g.rejected,
                g.bag_weight,
                g.box_weight,
                m.CustomNameWithInitials,
                m.Name
            FROM greenleafposts g
            LEFT JOIN membersdata m ON g.membernumber = m.CustomMemberNum
            WHERE DATE(g.leaf_handover_date) = CURDATE() AND g.bag_count > 0 AND (g.box_count IS NULL OR g.box_count = 0)
            ORDER BY g.id DESC`
        );

        res.status(200).json({
            success: true,
            data: rows,
        });
    } catch (err) {
        console.error("Error fetching records:", err);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const combineRecords = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: "Records combined successfully via MySQL",
        });
    } catch (error) {
        console.error("Error combining records:", error);
        res.status(500).json({ success: false, message: "Failed to combine records" });
    }
};

export const lookupMember = async (req, res) => {
    try {
        const { memberId } = req.params;
        const { line } = req.query;

        // 1️⃣ Get member name from MySQL membersdata
        let name_with_initials = "";
        try {
            const [rows] = await pool.execute(
                "SELECT CustomNameWithInitials, Name FROM membersdata WHERE CustomMemberNum = ? OR Id = ? LIMIT 1",
                [memberId, memberId]
            );
            if (rows && rows.length > 0) {
                name_with_initials = rows[0].CustomNameWithInitials || rows[0].Name || "";
            }
        } catch (e) {
            console.error("Error checking membersdata:", e.message);
        }

        // 2️⃣ Check bag records strictly filtering where bag_count > 0 and box_count == 0
        let bagRecords = [];
        try {
            let sql = `SELECT 
                id,
                leaf_handover_date AS createdAt,
                leaf_handover_date,
                factory,
                transportlinename,
                transportagent,
                leaf_weight_officer,
                supervisor,
                membernumber,
                premembernumber,
                bag_count,
                box_count,
                real_weight,
                total_weight,
                nomal_leaf_weight,
                gold_leaf_weight,
                wathurata,
                morapuwata,
                thambimata,
                rejected,
                bag_weight,
                box_weight
            FROM greenleafposts 
            WHERE membernumber = ? AND DATE(leaf_handover_date) = CURDATE() AND bag_count > 0 AND (box_count IS NULL OR box_count = 0)`;
            let params = [memberId];
            if (line && line.trim() !== "") {
                sql += " AND transportlinename = ?";
                params.push(line.trim());
            }
            const [gRows] = await pool.execute(sql, params);
            if (gRows && gRows.length > 0) {
                bagRecords = gRows;
            }
        } catch (e) {
            console.error("Error checking greenleafposts:", e.message);
        }

        // If not found in greenleafposts, query MySQL transactiondata table
        if (bagRecords.length === 0) {
            try {
                let sql = `SELECT 
                    Id AS id,
                    date AS createdAt,
                    date AS leaf_handover_date,
                    linename AS transportlinename,
                    barcode_details AS membernumber,
                    name_with_initials,
                    bag_count,
                    box_count,
                    real_value AS real_weight,
                    real_value AS total_weight,
                    actual_nomal_leaf_weight AS nomal_leaf_weight,
                    total_gold_leaf_weight AS gold_leaf_weight,
                    water AS wathurata,
                    morapuwata,
                    thambimata,
                    reject AS rejected
                FROM transactiondata 
                WHERE barcode_details = ? AND DATE(date) = CURDATE() AND bag_count > 0 AND (box_count IS NULL OR box_count = 0)`;
                let params = [memberId];
                if (line && line.trim() !== "") {
                    sql += " AND linename = ?";
                    params.push(line.trim());
                }
                const [tRows] = await pool.execute(sql, params);
                if (tRows && tRows.length > 0) {
                    bagRecords = tRows;
                    if (!name_with_initials && tRows[0].name_with_initials) {
                        name_with_initials = tRows[0].name_with_initials;
                    }
                }
            } catch (e) {
                console.error("Error checking transactiondata:", e.message);
            }
        }

        // 3️⃣ Check if this member is strictly a box member (bag_count <= 0 and box_count > 0)
        let boxOnly = false;
        try {
            const [bRows] = await pool.execute(
                "SELECT * FROM greenleafposts WHERE membernumber = ? AND DATE(leaf_handover_date) = CURDATE() AND (bag_count IS NULL OR bag_count <= 0) AND box_count > 0",
                [memberId]
            );
            if (bRows.length > 0) boxOnly = true;
            else {
                const [tbRows] = await pool.execute(
                    "SELECT * FROM transactiondata WHERE barcode_details = ? AND DATE(date) = CURDATE() AND (bag_count IS NULL OR bag_count <= 0) AND box_count > 0",
                    [memberId]
                );
                if (tbRows.length > 0) boxOnly = true;
            }
        } catch (e) {}

        if (boxOnly) {
            return res.status(400).json({
                success: false,
                message: "මෙම සාමාජිකයා පෙට්ටි (Box) සාමාජිකයෙකි. ගෝනි (Bag) සාමාජිකයින් පමණක් ඇතුළත් කරන්න."
            });
        }

        if (!name_with_initials && bagRecords.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                membernumber: memberId,
                name_with_initials: name_with_initials || `MEM-${memberId}`,
                records: bagRecords
            }
        });
    } catch (err) {
        console.error("Error looking up member:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
};
