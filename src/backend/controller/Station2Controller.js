import axios from "axios";
import { pool } from "../config/db.js";
import { isOnline } from "../config/networkCheck.js";

// ─────────────────────────────────────────────────────────────────────────────
// ComputeNetLeafSt2 — Authoritative backend calculation
//
// Priority rule: normal (green) leaf absorbs all deductions first.
// If deductions exceed normal leaf, the overflow bites into gold leaf.
//
// totalDeductions = wathurata + rejected + morapuwata + thambimata + bag_weight
//
// Case 1 — deductions ≤ normal:
//   final_green = nomal_leaf_weight - totalDeductions
//   final_gold  = gold_leaf_weight  (unchanged)
//
// Case 2 — deductions > normal:
//   final_green = 0
//   final_gold  = gold_leaf_weight - (totalDeductions - nomal_leaf_weight)
//
// Both results are clamped to ≥ 0.
// ─────────────────────────────────────────────────────────────────────────────
function computeNetLeaf({
  nomal_leaf_weight,
  gold_leaf_weight,
  wathurata,
  rejected,
  morapuwata,
  thambimata,
  bag_weight,
}) {
  const n = Number(nomal_leaf_weight) || 0;
  const g = Number(gold_leaf_weight)  || 0;
  const w = Number(wathurata)         || 0;
  const r = Number(rejected)          || 0;
  const m = Number(morapuwata)        || 0;
  const t = Number(thambimata)        || 0;
  const b = Number(bag_weight)        || 0;

  const totalDeductions = w + r + m + t + b;

  let final_green_leaf_count;
  let final_gold_leaf_count;

  if (totalDeductions <= n) {
    // Normal leaf covers all deductions
    final_green_leaf_count = n - totalDeductions;
    final_gold_leaf_count  = g;
  } else {
    // Overflow spills into gold leaf
    final_green_leaf_count = 0;
    final_gold_leaf_count  = g - (totalDeductions - n);
  }

  // Safety clamps — never allow negative counts
  final_green_leaf_count = Math.max(0, final_green_leaf_count);
  final_gold_leaf_count  = Math.max(0, final_gold_leaf_count);

  return { final_green_leaf_count, final_gold_leaf_count, totalDeductions };
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/station2/
//
// Data flow:
//   1. Extract raw weights from request body (ignore any frontend-sent final counts)
//   2. Run ComputeNetLeafSt2 authoritatively on the backend
//   3. Atomic MySQL transaction:
//        A) INSERT  → finaltransactiondata  (Station 2 finalised record)
//        B) UPDATE  → greenleafposts        (patch net leaf on Station 1 row)
//        C) INSERT/UPDATE → poststatus      (Status = false → queued for cloud sync)
//   4. MongoDB LeafStation2 backup write (fire-and-forget, non-blocking)
//   5. Best-effort cloud sync to api.teacoop.lk:
//        – If online & sync succeeds → UPDATE poststatus Status = true
//        – If offline or fails       → leave Status = false (retry job picks up)
// ─────────────────────────────────────────────────────────────────────────────
export const createStation2Record = async (req, res) => {
  // Acquire a dedicated connection for the transaction
  const conn = await pool.getConnection();

  try {
    const {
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
      box_weight,
      updated_user,
    } = req.body;

    // ── Step 1: Validate required fields ────────────────────────────────────
    if (!membernumber || !transportlinename) {
      conn.release();
      return res.status(400).json({
        success: false,
        message: "membernumber and transportlinename are required.",
      });
    }

    // ── Step 2: Authoritative calculation ───────────────────────────────────
    const { final_green_leaf_count, final_gold_leaf_count } = computeNetLeaf({
      nomal_leaf_weight,
      gold_leaf_weight,
      wathurata,
      rejected,
      morapuwata,
      thambimata,
      bag_weight,
    });

    // ── Step 3: Fetch member name from MySQL for finaltransactiondata ────────
    let memberName = "";
    try {
      const [memberRows] = await pool.execute(
        "SELECT CustomNameWithInitials, Name FROM membersdata WHERE CustomMemberNum = ? LIMIT 1",
        [membernumber]
      );
      if (memberRows.length > 0) {
        memberName = memberRows[0].CustomNameWithInitials || memberRows[0].Name || "";
      }
    } catch (memberErr) {
      // Non-fatal — name defaults to empty string
      console.warn("Could not fetch member name for finaltransactiondata:", memberErr.message);
    }

    // ── Step 4: Atomic MySQL Transaction ────────────────────────────────────
    await conn.beginTransaction();

    // A) Check if a Station 2 record already exists for today & linename
    const [existingRows] = await conn.execute(
      `SELECT Id FROM finaltransactiondata 
       WHERE barcode_details = ? AND linename = ? AND DATE(date) = CURDATE() 
       ORDER BY Id DESC LIMIT 1`,
      [membernumber, transportlinename]
    );

    if (existingRows.length > 0) {
      // UPDATE existing row
      const existingId = existingRows[0].Id;
      await conn.execute(
        `UPDATE finaltransactiondata
         SET
           name_with_initials = ?,
           bag_count = ?,
           box_count = ?,
           total_leaf_weight = ?,
           actual_nomal_leaf_weight = ?,
           total_gold_leaf_weight = ?,
           maximum_nomal_leaf_weight = ?,
           real_value = ?,
           water = ?,
           morapuwata = ?,
           thambimata = ?,
           reject = ?,
           bag_weight = ?,
           final_green_leaf_count = ?,
           final_gold_leaf_count = ?,
           superviosr = ?,
           leaf_weight_officer = ?,
           date = NOW()
         WHERE Id = ?`,
        [
          memberName,
          Number(bag_count)              || 0,
          Number(box_count)              || 0,
          Number(total_weight)           || 0,
          Number(nomal_leaf_weight)      || 0,
          Number(gold_leaf_weight)       || 0,
          Number(nomal_leaf_weight)      || 0,
          Number(real_weight || total_weight) || 0,
          Number(wathurata)              || 0,
          Number(morapuwata)             || 0,
          Number(thambimata)             || 0,
          Number(rejected)               || 0,
          Number(bag_weight)             || 0,
          final_green_leaf_count,
          final_gold_leaf_count,
          supervisor                     || "",
          leaf_weight_officer            || "",
          existingId
        ]
      );
    } else {
      // INSERT new row into finaltransactiondata
      await conn.execute(
        `INSERT INTO finaltransactiondata (
           barcode_details,
           name_with_initials,
           linename,
           bag_count,
           box_count,
           total_leaf_weight,
           actual_nomal_leaf_weight,
           total_gold_leaf_weight,
           maximum_nomal_leaf_weight,
           real_value,
           water,
           morapuwata,
           thambimata,
           reject,
           bag_weight,
           final_green_leaf_count,
           final_gold_leaf_count,
           date,
           superviosr,
           leaf_weight_officer
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)`,
        [
          membernumber,
          memberName,
          transportlinename,
          Number(bag_count)              || 0,
          Number(box_count)              || 0,
          Number(total_weight)           || 0,
          Number(nomal_leaf_weight)      || 0,
          Number(gold_leaf_weight)       || 0,
          Number(nomal_leaf_weight)      || 0,
          Number(real_weight || total_weight) || 0,
          Number(wathurata)              || 0,
          Number(morapuwata)             || 0,
          Number(thambimata)             || 0,
          Number(rejected)               || 0,
          Number(bag_weight)             || 0,
          final_green_leaf_count,
          final_gold_leaf_count,
          supervisor                     || "",
          leaf_weight_officer            || ""
        ]
      );
    }

    // B) UPDATE greenleafposts — patch the Station 1 row with final net counts
    //    Match: membernumber + transportlinename + today's date
    await conn.execute(
      `UPDATE greenleafposts
       SET
         nomal_leaf_weight       = ?,
         gold_leaf_weight        = ?,
         final_green_leaf_count  = ?,
         final_gold_leaf_count   = ?,
         bag_weight              = ?,
         updated_user            = ?
       WHERE membernumber            = ?
         AND transportlinename       = ?
         AND DATE(leaf_handover_date) = CURDATE()`,
      [
        Number(nomal_leaf_weight) || 0,
        Number(gold_leaf_weight)  || 0,
        final_green_leaf_count,
        final_gold_leaf_count,
        Number(bag_weight)        || 0,
        updated_user              || "",
        membernumber,
        transportlinename,
      ]
    );

    // C) Mark poststatus as pending sync — Status = false
    //    ON DUPLICATE KEY UPDATE handles re-processing the same member/line/day.
    await conn.execute(
      `INSERT INTO poststatus (membernumber, transportlinename, date, Status)
       VALUES (?, ?, CURDATE(), false)
       ON DUPLICATE KEY UPDATE Status = false`,
      [membernumber, transportlinename]
    );

    await conn.commit();

    // ── Step 6: Best-effort cloud sync ──────────────────────────────────────
    //    Send total_weight + box_weight as the crate-inclusive total per spec.
    //    poststatus.Status = false acts as the queue — if sync fails here,
    //    a separate retry job can scan for Status = false rows.
    const online = await isOnline();

    if (online) {
      const crateInclusiveTotal =
        (Number(total_weight) || 0) + (Number(box_weight) || 0);

      const cloudPayload = {
        leaf_handover_date,
        factory,
        transportlinename,
        transportagent,
        leaf_weight_officer,
        supervisor,
        membernumber,
        premembernumber,
        bag_count:              Number(bag_count)    || 0,
        box_count:              Number(box_count)    || 0,
        real_weight:            Number(real_weight)  || 0,
        total_weight:           crateInclusiveTotal,  // crate-inclusive as per spec
        nomal_leaf_weight:      Number(nomal_leaf_weight) || 0,
        gold_leaf_weight:       Number(gold_leaf_weight)  || 0,
        wathurata:              Number(wathurata)    || 0,
        morapuwata:             Number(morapuwata)   || 0,
        thambimata:             Number(thambimata)   || 0,
        rejected:               Number(rejected)     || 0,
        bag_weight:             Number(bag_weight)   || 0,
        box_weight:             Number(box_weight)   || 0,
        final_green_leaf_count,
        final_gold_leaf_count,
        updated_user,
      };

      const token = process.env.TEACOOP_API_TOKEN;
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      try {
        await axios.post(
          "https://api.teacoop.lk/api/v1/greenleaf",
          cloudPayload,
          { headers }
        );

        // ✅ Sync succeeded — mark this row as synced
        await pool.execute(
          `UPDATE poststatus
           SET Status = true
           WHERE membernumber      = ?
             AND transportlinename = ?
             AND DATE(date)        = CURDATE()`,
          [membernumber, transportlinename]
        );

        console.log(`✅ Cloud sync OK for member ${membernumber} / ${transportlinename}`);
      } catch (cloudErr) {
        // Non-fatal — leave Status = false for retry job
        console.warn(
          `⚠️  Cloud sync failed (will retry via poststatus queue):`,
          cloudErr.response?.data || cloudErr.message
        );
      }
    } else {
      console.log("📴 Offline — record queued in poststatus for later sync.");
    }

    // ── Step 7: Return authoritative computed values to frontend ────────────
    return res.status(201).json({
      success: true,
      message: "Station 2 record committed to MySQL. Cloud sync attempted.",
      data: {
        final_green_leaf_count,
        final_gold_leaf_count,
      },
    });
  } catch (error) {
    // Roll back all MySQL writes if any step failed
    try {
      await conn.rollback();
    } catch (rbErr) {
      console.error("Rollback error:", rbErr.message);
    }

    console.error("❌ Station2 createStation2Record error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error — transaction rolled back.",
    });
  } finally {
    // Always release the connection back to the pool
    conn.release();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/station2/logs
// Fetch Station 2 logs from finaltransactiondata for a member/line/date
// ─────────────────────────────────────────────────────────────────────────────
export const getStation2Logs = async (req, res) => {
  try {
    const { memberId, linename, date } = req.query;
    if (!memberId) {
      return res.status(400).json({ success: false, message: "memberId is required." });
    }
    const targetDate = date || new Date().toISOString().split("T")[0];
    let sql = `
      SELECT 
        f.Id as id,
        f.barcode_details as membernumber,
        COALESCE(m.CustomNameWithInitials, f.name_with_initials) as name_with_initials,
        f.linename as transportlinename,
        f.bag_count,
        f.box_count,
        f.total_leaf_weight as total_weight,
        COALESCE(f.final_green_leaf_count, f.actual_nomal_leaf_weight) as nomal_leaf_weight,
        COALESCE(f.final_gold_leaf_count, f.total_gold_leaf_weight) as gold_leaf_weight,
        f.water as wathurata,
        f.morapuwata,
        f.thambimata,
        f.reject as rejected,
        f.bag_weight as bagKg,
        f.date as createdAt
      FROM finaltransactiondata f
      LEFT JOIN membersdata m ON f.barcode_details = m.CustomMemberNum
      WHERE f.barcode_details = ?
        AND DATE(f.date) = DATE(?)
    `;
    const params = [memberId, targetDate];
    if (linename && linename.trim() !== "") {
      sql += " AND f.linename = ?";
      params.push(linename.trim());
    }
    sql += " ORDER BY f.Id ASC";

    const [rows] = await pool.execute(sql, params);
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error("Error fetching Station 2 logs:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/station2/lookup/:memberId
// Query params: line (transportlinename, optional)
// Auto-Fill Deductions & weights from greenleafposts for Station 2
// ─────────────────────────────────────────────────────────────────────────────
export const getStation2Lookup = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { line } = req.query;

    if (!memberId) {
      return res.status(400).json({ success: false, message: "Member ID is required." });
    }

    // 1. Get member name from MySQL membersdata
    let customNameWithInitials = "";
    try {
      const [memberRows] = await pool.execute(
        "SELECT CustomNameWithInitials, Name FROM membersdata WHERE CustomMemberNum = ? OR Id = ? LIMIT 1",
        [memberId, memberId]
      );
      if (memberRows && memberRows.length > 0) {
        customNameWithInitials = memberRows[0].CustomNameWithInitials || memberRows[0].Name || "";
      }
    } catch (e) {
      console.warn("Could not fetch member name for lookup:", e.message);
    }

    // 2. Query greenleafposts matching membernumber, transportlinename, today's date, and bag_count > 0
    let sql = `
      SELECT 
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
        g.final_green_leaf_count,
        g.final_gold_leaf_count,
        m.CustomNameWithInitials
      FROM greenleafposts g
      LEFT JOIN membersdata m ON g.membernumber = m.CustomMemberNum
      WHERE g.membernumber = ?
        AND DATE(g.leaf_handover_date) = CURDATE()
        AND g.bag_count > 0
        AND (g.box_count IS NULL OR g.box_count = 0)
    `;
    const params = [memberId];

    if (line && line.trim() !== "") {
      sql += " AND g.transportlinename = ?";
      params.push(line.trim());
    }

    const [rows] = await pool.execute(sql, params);

    // Also check if member is strictly a box member
    let boxOnly = false;
    try {
      const [bRows] = await pool.execute(
        "SELECT id FROM greenleafposts WHERE membernumber = ? AND DATE(leaf_handover_date) = CURDATE() AND (bag_count IS NULL OR bag_count <= 0) AND box_count > 0",
        [memberId]
      );
      if (bRows.length > 0) boxOnly = true;
    } catch (e) {}

    if (boxOnly) {
      return res.status(400).json({
        success: false,
        message: "මෙම සාමාජිකයා පෙට්ටි (Box) සාමාජිකයෙකි. ගෝනි (Bag) සාමාජිකයින් පමණක් ඇතුළත් කරන්න."
      });
    }

    if (!customNameWithInitials && rows.length === 0) {
      return res.status(404).json({ success: false, message: "Member not found." });
    }

    const resolvedName = customNameWithInitials || (rows.length > 0 ? rows[0].CustomNameWithInitials : "") || `MEM-${memberId}`;

    return res.status(200).json({
      success: true,
      data: {
        membernumber: memberId,
        CustomNameWithInitials: resolvedName,
        name_with_initials: resolvedName,
        records: rows
      }
    });
  } catch (err) {
    console.error("Error in getStation2Lookup:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
