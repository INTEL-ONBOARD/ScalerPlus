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
//
// Returns ALL unique linenames from finaltransactiondata.
// For the selected date it returns SUMs; lines with no activity that day
// receive zeros via COALESCE() — never NULL.
//
// SQL strategy:
//   1. Subquery `all_lines` → DISTINCT linename from finaltransactiondata
//   2. LEFT JOIN with aggregated rows filtered by the chosen date
//   3. COALESCE(agg_col, 0) converts NULL → 0 for lines with no activity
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
        all_lines.linename,
        COALESCE(agg.total_kg,       0) AS total_kg,
        COALESCE(agg.total_bags,     0) AS total_bags,
        COALESCE(agg.total_gold,     0) AS total_gold,
        COALESCE(agg.total_green,    0) AS total_green,
        COALESCE(agg.total_watered,  0) AS total_watered,
        COALESCE(agg.total_matured,  0) AS total_matured,
        COALESCE(agg.total_rotten,   0) AS total_rotten,
        COALESCE(agg.total_rejected, 0) AS total_rejected
      FROM (
        SELECT DISTINCT linename
        FROM   finaltransactiondata
        WHERE  linename IS NOT NULL
        ORDER  BY linename ASC
      ) AS all_lines
      LEFT JOIN (
        SELECT
          linename,
          SUM(total_leaf_weight)        AS total_kg,
          SUM(bag_count)                AS total_bags,
          SUM(total_gold_leaf_weight)   AS total_gold,
          SUM(actual_nomal_leaf_weight) AS total_green,
          SUM(water)                    AS total_watered,
          SUM(morapuwata)               AS total_matured,
          SUM(thambimata)               AS total_rotten,
          SUM(reject)                   AS total_rejected
        FROM   finaltransactiondata
        WHERE  DATE(date) = ?
        GROUP  BY linename
      ) AS agg ON all_lines.linename = agg.linename
    `;

    const [rows] = await pool.execute(sql, [date]);

    const data = rows.map((r) => ({
      lineName: r.linename             || "-",
      totalKg:  Number(r.total_kg)     || 0,
      boxes:    0,                              // no direct DB column — placeholder
      bags:     Number(r.total_bags)   || 0,
      gold:     Number(r.total_gold)   || 0,
      green:    Number(r.total_green)  || 0,
      net:      0,                              // no direct DB column — placeholder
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

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/transactions/distinct-lines
// Returns all DISTINCT linenames from finaltransactiondata for the dropdown.
// ─────────────────────────────────────────────────────────────────────────────
export const getDistinctLines = async (req, res) => {
  try {
    const sql = `
      SELECT DISTINCT linename
      FROM   finaltransactiondata
      WHERE  linename IS NOT NULL
      ORDER  BY linename ASC
    `;
    const [rows] = await pool.execute(sql);
    return res.json({ success: true, data: rows.map((r) => r.linename) });
  } catch (error) {
    console.error("getDistinctLines error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/transactions/line-route-report
// Query params: date (YYYY-MM-DD, required), linename (required)
// Returns per-member detail rows for a specific date + route — for route PDF.
// ─────────────────────────────────────────────────────────────────────────────
export const getLineRouteReport = async (req, res) => {
  try {
    const { date, linename } = req.query;

    if (!date || !linename) {
      return res
        .status(400)
        .json({ success: false, message: "Date and linename are required." });
    }

    const sql = `
      SELECT
        Id                        AS id,
        barcode_details           AS member_no,
        name_with_initials        AS member_name,
        bag_count,
        total_leaf_weight,
        total_gold_leaf_weight    AS gold_weight,
        actual_nomal_leaf_weight  AS green_weight,
        water,
        morapuwata,
        thambimata,
        reject
      FROM  finaltransactiondata
      WHERE DATE(date) = ?
        AND linename   = ?
      ORDER BY Id ASC
    `;

    const [rows] = await pool.execute(sql, [date, linename]);

    const data = rows.map((r, idx) => ({
      no:          idx + 1,
      memberId:    r.member_no   || "-",
      memberName:  r.member_name || "-",
      bags:        Number(r.bag_count)            || 0,
      totalWeight: Number(r.total_leaf_weight)    || 0,
      gold:        Number(r.gold_weight)          || 0,
      green:       Number(r.green_weight)         || 0,
      water:       Number(r.water)                || 0,
      matured:     Number(r.morapuwata)           || 0,
      rotten:      Number(r.thambimata)           || 0,
      rejected:    Number(r.reject)               || 0,
    }));

    return res.json({ success: true, data });
  } catch (error) {
    console.error("getLineRouteReport error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
