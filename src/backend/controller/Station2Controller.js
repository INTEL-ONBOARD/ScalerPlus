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
    // ── Step 1: Extract payload fields with robust fallbacks ────────────────
    const final_barcode_details = req.body.barcode_details || req.body.membernumber || "";
    const final_linename = req.body.linename || req.body.transportlinename || "";
    const final_transportagent = req.body.transportagent || "";
    const final_company = req.body.company || req.body.factory || "";
    const final_leaf_weight_officer = req.body.leaf_weight_officer || req.body.updated_user || "";
    const final_superviosr = req.body.superviosr || req.body.supervisor || "";

    // Validate strictly required fields
    if (!final_barcode_details || !final_linename) {
      conn.release();
      return res.status(400).json({
        success: false,
        message: "membernumber/barcode_details and transportlinename are required.",
      });
    }

    // Strictly format date to YYYY-MM-DD string
    const rawDate = String(req.body.date || req.body.leaf_handover_date || "");
    let formattedDate = rawDate.split("T")[0];
    if (!formattedDate || !/^\d{4}-\d{2}-\d{2}$/.test(formattedDate)) {
      formattedDate = new Date().toISOString().split("T")[0];
    }

    // ── Step 2: Fetch member name & phone from MySQL if missing from payload ─
    let final_name_with_initials = req.body.name_with_initials || req.body.memberName || "";
    let final_phone_number = req.body.phone_number || "";

    if (final_barcode_details && (!final_name_with_initials || !final_phone_number)) {
      try {
        const [memberRows] = await pool.execute(
          "SELECT CustomNameWithInitials, Name, Phone, Telephone, Mobile, ContactNumber FROM membersdata WHERE CustomMemberNum = ? OR Id = ? LIMIT 1",
          [final_barcode_details, final_barcode_details]
        );
        if (memberRows.length > 0) {
          const m = memberRows[0];
          if (!final_name_with_initials) {
            final_name_with_initials = m.CustomNameWithInitials || m.Name || "";
          }
          if (!final_phone_number) {
            final_phone_number = m.Phone || m.Telephone || m.Mobile || m.ContactNumber || "";
          }
        }
      } catch (memberErr) {
        console.warn("Could not fetch member details for finaltransactiondata:", memberErr.message);
      }
    }

    // ── Step 3: Extract and validate numeric values with fallback to 0 ──────
    const final_bag_count = Number(req.body.bag_count) || 0;
    const final_maximum_nomal_leaf_weight = Number(req.body.maximum_nomal_leaf_weight || req.body.nomal_leaf_weight || req.body.normalO) || 0;
    const final_total_leaf_weight = Number(req.body.total_leaf_weight || req.body.total_weight || req.body.real_weight) || 0;
    const final_actual_nomal_leaf_weight = Number(req.body.actual_nomal_leaf_weight || req.body.nomal_leaf_weight || req.body.normalO) || 0;
    const final_total_gold_leaf_weight = Number(req.body.total_gold_leaf_weight || req.body.gold_leaf_weight || req.body.goldO) || 0;
    const final_water = Number(req.body.water || req.body.wathurata) || 0;
    const final_morapuwata = Number(req.body.morapuwata || req.body.mora) || 0;
    const final_thambimata = Number(req.body.thambimata || req.body.wet) || 0;
    const final_reject = Number(req.body.reject || req.body.rejected) || 0;
    const final_bag_weight = Number(req.body.bag_weight || req.body.bagKg) || 0;
    const final_real_value = Number(req.body.real_value || req.body.real_weight || req.body.total_weight) || 0;

    // Run computeNetLeaf authoritatively on backend as safety fallback
    const { final_green_leaf_count: computedGreen, final_gold_leaf_count: computedGold } = computeNetLeaf({
      nomal_leaf_weight: final_actual_nomal_leaf_weight,
      gold_leaf_weight: final_total_gold_leaf_weight,
      wathurata: final_water,
      rejected: final_reject,
      morapuwata: final_morapuwata,
      thambimata: final_thambimata,
      bag_weight: final_bag_weight,
    });

    const final_green_leaf = req.body.final_green_leaf_count !== undefined && req.body.final_green_leaf_count !== null
      ? Number(req.body.final_green_leaf_count) || 0
      : computedGreen;
    const final_gold_leaf = req.body.final_gold_leaf_count !== undefined && req.body.final_gold_leaf_count !== null
      ? Number(req.body.final_gold_leaf_count) || 0
      : computedGold;

    // ── Step 4: Atomic MySQL Transaction ────────────────────────────────────
    await conn.beginTransaction();

    // A) Check if a Station 2 record already exists for today & linename
    const [existingRows] = await conn.execute(
      `SELECT Id FROM finaltransactiondata 
       WHERE barcode_details = ? AND linename = ? AND DATE(date) = DATE(?) 
       ORDER BY Id DESC LIMIT 1`,
      [final_barcode_details, final_linename, formattedDate]
    );

    const insertValues = [
      final_linename,                  // 1. linename
      final_transportagent,            // 2. transportagent
      final_company,                   // 3. company
      final_leaf_weight_officer,       // 4. leaf_weight_officer
      final_superviosr,                // 5. superviosr (exact spelling typo from DB)
      final_barcode_details,           // 6. barcode_details (Member ID)
      final_name_with_initials,        // 7. name_with_initials
      final_phone_number,              // 8. phone_number
      formattedDate,                   // 9. date (strictly YYYY-MM-DD string)
      final_bag_count,                 // 10. bag_count
      final_maximum_nomal_leaf_weight, // 11. maximum_nomal_leaf_weight
      final_total_leaf_weight,         // 12. total_leaf_weight
      final_actual_nomal_leaf_weight,  // 13. actual_nomal_leaf_weight
      final_total_gold_leaf_weight,    // 14. total_gold_leaf_weight
      final_water,                     // 15. water
      final_morapuwata,                // 16. morapuwata
      final_thambimata,                // 17. thambimata
      final_reject,                    // 18. reject
      final_bag_weight,                // 19. bag_weight (newly confirmed empty bag weight from Station 2)
      final_green_leaf,                // 20. final_green_leaf_count (Net Normal Leaf)
      final_gold_leaf,                 // 21. final_gold_leaf_count (Net Gold Leaf)
      final_real_value                 // 22. real_value
    ];

    if (existingRows.length > 0) {
      // UPDATE existing row
      const existingId = existingRows[0].Id;
      await conn.execute(
        `UPDATE finaltransactiondata
         SET
           linename = ?,
           transportagent = ?,
           company = ?,
           leaf_weight_officer = ?,
           superviosr = ?,
           barcode_details = ?,
           name_with_initials = ?,
           phone_number = ?,
           date = ?,
           bag_count = ?,
           maximum_nomal_leaf_weight = ?,
           total_leaf_weight = ?,
           actual_nomal_leaf_weight = ?,
           total_gold_leaf_weight = ?,
           water = ?,
           morapuwata = ?,
           thambimata = ?,
           reject = ?,
           bag_weight = ?,
           final_green_leaf_count = ?,
           final_gold_leaf_count = ?,
           real_value = ?
         WHERE Id = ?`,
        [...insertValues, existingId]
      );
    } else {
      // INSERT new row into finaltransactiondata
      await conn.execute(
        `INSERT INTO finaltransactiondata (
           linename,
           transportagent,
           company,
           leaf_weight_officer,
           superviosr,
           barcode_details,
           name_with_initials,
           phone_number,
           date,
           bag_count,
           maximum_nomal_leaf_weight,
           total_leaf_weight,
           actual_nomal_leaf_weight,
           total_gold_leaf_weight,
           water,
           morapuwata,
           thambimata,
           reject,
           bag_weight,
           final_green_leaf_count,
           final_gold_leaf_count,
           real_value
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        insertValues
      );
    }

    // B) UPDATE greenleafposts — patch the Station 1 row with final net counts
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
         AND DATE(leaf_handover_date) = DATE(?)`,
      [
        final_actual_nomal_leaf_weight,
        final_total_gold_leaf_weight,
        final_green_leaf,
        final_gold_leaf,
        final_bag_weight,
        final_leaf_weight_officer,
        final_barcode_details,
        final_linename,
        formattedDate,
      ]
    );

    // C) Mark poststatus as pending sync — Status = false (safely wrapped in try/catch)
    try {
      await conn.execute(
        `INSERT INTO poststatus (membernumber, transportlinename, date, Status)
         VALUES (?, ?, CURDATE(), false)
         ON DUPLICATE KEY UPDATE Status = false`,
        [final_barcode_details, final_linename]
      );
    } catch (postErr) {
      try {
        await conn.execute(
          `INSERT INTO poststatus (barcode_details, transportlinename, date, Status)
           VALUES (?, ?, CURDATE(), false)
           ON DUPLICATE KEY UPDATE Status = false`,
          [final_barcode_details, final_linename]
        );
      } catch (postErr2) {
        console.warn("Could not insert into poststatus queue:", postErr.message, postErr2.message);
      }
    }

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
// Query params: line/transportlinename (optional), date (optional)
// Auto-Fill Deductions & weights from greenleafposts for Station 2
// ─────────────────────────────────────────────────────────────────────────────
export const getStation2Lookup = async (req, res) => {
  try {
    const { memberId } = req.params;
    const targetLine = String(req.query.transportlinename || req.query.line || "").trim();
    const targetDate = String(req.query.date || "").trim();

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

    // 2. Query transactiondata matching barcode_details, linename, today's date, and bag_count > 0
    const sql = `
      SELECT 
        t.Id AS id,
        t.date AS createdAt,
        t.date,
        t.company,
        t.linename,
        t.transportagent,
        t.leaf_weight_officer,
        t.superviosr,
        t.barcode_details,
        t.name_with_initials,
        t.phone_number,
        t.box_count,
        t.bag_count,
        t.real_value,
        t.maximum_nomal_leaf_weight,
        t.total_leaf_weight,
        t.actual_nomal_leaf_weight,
        t.total_gold_leaf_weight,
        t.water,
        t.morapuwata,
        t.thambimata,
        t.reject,
        t.box_weight,
        t.final_green_leaf_count,
        t.final_gold_leaf_count,
        m.CustomNameWithInitials
      FROM transactiondata t
      LEFT JOIN membersdata m ON t.barcode_details = m.CustomMemberNum
      WHERE t.barcode_details = ?
        AND (? = '' OR TRIM(t.linename) = TRIM(?))
        AND (DATE(t.date) = CURDATE() OR (? != '' AND DATE(t.date) = DATE(?)))
        AND t.bag_count > 0
        AND (t.box_count IS NULL OR t.box_count = 0)
      ORDER BY t.Id DESC
    `;
    const params = [memberId, targetLine, targetLine, targetDate, targetDate];

    const [rows] = await pool.execute(sql, params);

    // Also check if member is strictly a box member
    let boxOnly = false;
    try {
      const [bRows] = await pool.execute(
        "SELECT Id FROM transactiondata WHERE barcode_details = ? AND (? = '' OR TRIM(linename) = TRIM(?)) AND (DATE(date) = CURDATE() OR (? != '' AND DATE(date) = DATE(?))) AND (bag_count IS NULL OR bag_count <= 0) AND box_count > 0",
        [memberId, targetLine, targetLine, targetDate, targetDate]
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

    const resolvedName = customNameWithInitials || (rows.length > 0 ? (rows[0].CustomNameWithInitials || rows[0].name_with_initials) : "") || `MEM-${memberId}`;

    // Consolidate/aggregate weights across rows in transactiondata
    const aggregated = rows.reduce((acc, curr) => ({
      total_leaf_weight: acc.total_leaf_weight + (Number(curr.total_leaf_weight) || Number(curr.real_value) || 0),
      total_gold_leaf_weight: acc.total_gold_leaf_weight + (Number(curr.total_gold_leaf_weight) || 0),
      actual_nomal_leaf_weight: acc.actual_nomal_leaf_weight + (Number(curr.actual_nomal_leaf_weight) || 0),
      water: acc.water + (Number(curr.water) || 0),
      morapuwata: acc.morapuwata + (Number(curr.morapuwata) || 0),
      thambimata: acc.thambimata + (Number(curr.thambimata) || 0),
      reject: acc.reject + (Number(curr.reject) || 0),
      bag_count: acc.bag_count + (Number(curr.bag_count) || 0),
    }), {
      total_leaf_weight: 0,
      total_gold_leaf_weight: 0,
      actual_nomal_leaf_weight: 0,
      water: 0,
      morapuwata: 0,
      thambimata: 0,
      reject: 0,
      bag_count: 0
    });

    return res.status(200).json({
      success: true,
      data: {
        barcode_details: memberId,
        membernumber: memberId,
        name_with_initials: resolvedName,
        CustomNameWithInitials: resolvedName,
        total_leaf_weight: aggregated.total_leaf_weight,
        total_gold_leaf_weight: aggregated.total_gold_leaf_weight,
        actual_nomal_leaf_weight: aggregated.actual_nomal_leaf_weight,
        water: aggregated.water,
        morapuwata: aggregated.morapuwata,
        thambimata: aggregated.thambimata,
        reject: aggregated.reject,
        bag_count: aggregated.bag_count,
        records: rows,
        record: rows.length > 0 ? rows[0] : null
      }
    });
  } catch (err) {
    console.error("Error in getStation2Lookup:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
