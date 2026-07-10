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

    // 1. Strictly format leaf_handover_date to YYYY-MM-DD
    let formattedDate = "";
    if (leaf_handover_date) {
      if (typeof leaf_handover_date === "string" && leaf_handover_date.includes("T")) {
        formattedDate = leaf_handover_date.split("T")[0];
      } else if (typeof leaf_handover_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(leaf_handover_date)) {
        formattedDate = leaf_handover_date;
      } else {
        const d = new Date(leaf_handover_date);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toISOString().split("T")[0];
        } else {
          formattedDate = String(leaf_handover_date).split("T")[0];
        }
      }
    }
    if (!formattedDate) {
      formattedDate = new Date().toISOString().split("T")[0];
    }

    // 2. Fetch LineMaster (transportagent) and lineid (line_id) from linedblog
    let final_transportagent = transportagent || "";
    let final_line_id = line_id || "";

    if (transportlinename) {
      try {
        const [lineRows] = await db.execute(
          "SELECT LineMaster, lineid FROM linedblog WHERE TRIM(LineName) = TRIM(?) LIMIT 1",
          [transportlinename]
        );
        if (lineRows && lineRows.length > 0) {
          if (lineRows[0].LineMaster !== undefined && lineRows[0].LineMaster !== null) {
            final_transportagent = lineRows[0].LineMaster;
          }
          if (lineRows[0].lineid !== undefined && lineRows[0].lineid !== null) {
            final_line_id = lineRows[0].lineid;
          }
        }
      } catch (err) {
        console.error("Error fetching line details from linedblog:", err);
      }
    }

    // 3. Fetch member details from membersdata for transactiondata insertion if missing from req.body
    let final_name_with_initials = req.body.name_with_initials || "";
    let final_phone_number = req.body.phone_number || "";

    if (membernumber && (!final_name_with_initials || !final_phone_number)) {
      try {
        const [memRows] = await db.execute(
          "SELECT * FROM membersdata WHERE CustomMemberNum = ? OR Id = ? LIMIT 1",
          [membernumber, membernumber]
        );
        if (memRows && memRows.length > 0) {
          const m = memRows[0];
          if (!final_name_with_initials) {
            final_name_with_initials = m.CustomNameWithInitials || m.nameWithInitials || m.Name || "";
          }
          if (!final_phone_number) {
            final_phone_number = m.Phone || m.Telephone || m.phone_number || m.ContactNumber || m.Mobile || "";
          }
        }
      } catch (memErr) {
        console.error("Error fetching member details from membersdata:", memErr);
      }
    }

    const final_nomal_weight = nomal_leaf_weight || normal_leaf_weight || 0;

    // Table 1 Query: greenleafposts
    const greenLeafQuery = `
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

    const greenLeafValues = [
      formattedDate, factory || "", transportlinename || "", final_transportagent,
      leaf_weight_officer || "", supervisor || "", membernumber || "", premembernumber || null,
      Number(bag_count) || 0, Number(box_count) || 0, Number(real_weight) || 0, Number(total_weight) || 0, 
      Number(final_nomal_weight) || 0, 
      Number(gold_leaf_weight) || 0, Number(wathurata) || 0, Number(morapuwata) || 0, Number(thambimata) || 0, Number(rejected) || 0,
      Number(bag_weight) || 0, Number(box_weight) || 0, Number(final_green_leaf_count) || 0, Number(final_gold_leaf_count) || 0,
      created_user || "", updated_user || "", final_line_id
    ];

    // Table 2 Query: transactiondata
    const transactionQuery = `
      INSERT INTO transactiondata (
        linename, transportagent, company, leaf_weight_officer, superviosr,
        barcode_details, name_with_initials, phone_number, date, box_count,
        bag_count, real_value, maximum_nomal_leaf_weight, total_leaf_weight, actual_nomal_leaf_weight,
        total_gold_leaf_weight, water, morapuwata, thambimata, reject,
        box_weight, final_green_leaf_count, final_gold_leaf_count
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `;

    const transactionValues = [
      transportlinename || "", final_transportagent, req.body.company || factory || "", leaf_weight_officer || "", supervisor || "",
      membernumber || "", final_name_with_initials, final_phone_number, formattedDate, Number(box_count) || 0,
      Number(bag_count) || 0, Number(real_weight) || 0, Number(final_nomal_weight) || 0, Number(total_weight) || 0, Number(final_nomal_weight) || 0,
      Number(gold_leaf_weight) || 0, Number(wathurata) || 0, Number(morapuwata) || 0, Number(thambimata) || 0, Number(rejected) || 0,
      Number(box_weight) || 0, Number(final_green_leaf_count) || 0, Number(final_gold_leaf_count) || 0
    ];

    // Execute dual insertion inside a database transaction
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [greenLeafResult] = await connection.execute(greenLeafQuery, greenLeafValues);
      const [transactionResult] = await connection.execute(transactionQuery, transactionValues);

      await connection.commit();

      res.status(201).json({ 
        success: true, 
        data: { 
          id: greenLeafResult.insertId,
          transactionId: transactionResult.insertId
        } 
      });
    } catch (insertError) {
      await connection.rollback();
      console.error("SQL Transaction Error:", insertError.message, insertError.sqlMessage || "");
      throw insertError;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error("Error saving record:", error.message, error.sqlMessage || "");
    res.status(500).json({ success: false, message: error.sqlMessage || error.message || "Failed to save record" });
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