import { pool as db } from "../config/db.js";

export const createRecord = async (req, res) => {
  try {
    
    console.log("Frontend Data:", req.body);

    const {
      leaf_handover_date, factory, transportlinename, transportagent,
      leaf_weight_officer, supervisor, membernumber, premembernumber,
      bag_count, box_count, real_weight, total_weight, 
      nomal_leaf_weight, 
      normal_leaf_weight, 
      gold_leaf_weight, wathurata, morapuwata, thambimata, rejected,
      bag_weight, box_weight, final_green_leaf_count, final_gold_leaf_count,
      created_user, updated_user, line_id
    } = req.body;

   
    const final_nomal_weight = nomal_leaf_weight || normal_leaf_weight || 0;

    const query = `
      INSERT INTO greenleafposts (
        leaf_handover_date, factory, transportlinename, transportagent,
        leaf_weight_officer, supervisor, membernumber, premembernumber,
        bag_count, box_count, real_weight, total_weight, nomal_leaf_weight, 
        gold_leaf_weight, wathurata, morapuwata, thambimata, rejected,
        bag_weight, box_weight, final_green_leaf_count, final_gold_leaf_count,
        created_user, updated_user, line_id
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `;

    const values = [
      leaf_handover_date || "", factory || "", transportlinename || "", transportagent || "",
      leaf_weight_officer || "", supervisor || "", membernumber || "", premembernumber || null,
      bag_count || 0, box_count || 0, real_weight || 0, total_weight || 0, 
      final_nomal_weight, 
      gold_leaf_weight || 0, wathurata || 0, morapuwata || 0, thambimata || 0, rejected || 0,
      bag_weight || 0, box_weight || 0, final_green_leaf_count || 0, final_gold_leaf_count || 0,
      created_user || "", updated_user || "", line_id || ""
    ];

    const [result] = await db.execute(query, values);

    res.status(201).json({ 
        success: true, 
        data: { id: result.insertId } 
    });

  } catch (error) {
    console.error("Error saving record:", error);
    res.status(500).json({ success: false, message: "Failed to save record" });
  }
};

export const getRecords = async (req, res) => {
  try {
    const query = `SELECT * FROM greenleafposts ORDER BY id DESC`; 
    const [records] = await db.execute(query);

    res.status(200).json({
      success: true,
      data: records, 
    });

  } catch (err) {
    console.error("Error fetching records:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};