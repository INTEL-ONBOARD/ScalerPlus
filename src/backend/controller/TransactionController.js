import { pool } from "../config/db.js";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/transactions
// Query params: date (YYYY-MM-DD, required), linename (optional), memberid (optional)
// ─────────────────────────────────────────────────────────────────────────────
export const getTransactions = async (req, res) => {
  try {
    const { date, linename, memberid } = req.query;

    if (!date) {
      return res
        .status(400)
        .json({ success: false, message: "Date is required." });
    }

    // Build dynamic WHERE clause
    const conditions = ["DATE(date) = ?"];
    const params = [date];

    if (linename && linename.toLowerCase() !== "all") {
      conditions.push("linename = ?");
      params.push(linename);
    }

    if (memberid && memberid.trim() !== "") {
      conditions.push("barcode_details = ?");
      params.push(memberid.trim());
    }

    const sql = `
      SELECT
        Id                       AS id,
        barcode_details,
        name_with_initials,
        linename,
        box_count,
        bag_count,
        real_value               AS total,
        actual_nomal_leaf_weight AS normal,
        total_gold_leaf_weight   AS gold,
        water                    AS watered,
        morapuwata               AS matured,
        thambimata               AS rotten,
        reject                   AS rejected,
        date
      FROM transactiondata
      WHERE ${conditions.join(" AND ")}
      ORDER BY Id ASC
    `;

    const [rows] = await pool.execute(sql, params);

    // Map DB columns → frontend-friendly shape
    const data = rows.map((r) => ({
      id:       r.id,
      member:   r.barcode_details   || "-",
      name:     r.name_with_initials || "-",
      line:     r.linename           || "-",
      boxes:    Number(r.box_count)  || 0,
      bags:     Number(r.bag_count)  || 0,
      gold:     Number(r.gold)       || 0,
      normal:   Number(r.normal)     || 0,
      total:    Number(r.total)      || 0,
      watered:  Number(r.watered)    || 0,
      matured:  Number(r.matured)    || 0,
      rotten:   Number(r.rotten)     || 0,
      rejected: Number(r.rejected)   || 0,
      date:     r.date,
    }));

    return res.json({ success: true, data });
  } catch (error) {
    console.error("getTransactions error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/transactions/line-summary
// Query params: date (YYYY-MM-DD, required)
// Groups by linename, returns SUM() per line for the given date
// ─────────────────────────────────────────────────────────────────────────────
export const getLineSummary = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res
        .status(400)
        .json({ success: false, message: "Date is required." });
    }

    const sql = `
      SELECT
        linename,
        SUM(real_value)               AS total_kg,
        SUM(box_count)                AS total_boxes,
        SUM(bag_count)                AS total_bags,
        SUM(total_gold_leaf_weight)   AS total_gold,
        SUM(actual_nomal_leaf_weight) AS total_green,
        SUM(actual_nomal_leaf_weight) AS total_net,
        SUM(water)                    AS total_watered,
        SUM(morapuwata)               AS total_matured,
        SUM(thambimata)               AS total_rotten,
        SUM(reject)                   AS total_rejected
      FROM transactiondata
      WHERE DATE(date) = ?
      GROUP BY linename
      ORDER BY linename ASC
    `;

    const [rows] = await pool.execute(sql, [date]);

    const data = rows.map((r) => ({
      lineName: r.linename       || "-",
      totalKg:  Number(r.total_kg)       || 0,
      boxes:    Number(r.total_boxes)    || 0,
      bags:     Number(r.total_bags)     || 0,
      gold:     Number(r.total_gold)     || 0,
      green:    Number(r.total_green)    || 0,
      net:      Number(r.total_net)      || 0,
      watered:  Number(r.total_watered)  || 0,
      matured:  Number(r.total_matured)  || 0,
      rotten:   Number(r.total_rotten)   || 0,
      rejected: Number(r.total_rejected) || 0,
    }));

    return res.json({ success: true, data });
  } catch (error) {
    console.error("getLineSummary error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
