import { pool as db } from "../config/db.js"; 

export const getAllMembers = async (req, res) => {
  try {
    const query = `SELECT * FROM membersdata`; 
    const [members] = await db.execute(query);

    res.status(200).json({ success: true, data: members });
  } catch (error) {
    console.error("Error fetching all members:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const memberId = req.params.id; 

    const query = `SELECT * FROM membersdata WHERE CustomMemberNum = ? OR Id = ?`; 
    const [member] = await db.execute(query, [memberId, memberId]);

    if (member.length === 0) {
        return res.status(404).json({ success: false, message: "Member not found" });
    }

    const memberRow = member[0];
    const nameWithInitials = memberRow.CustomNameWithInitials || memberRow.nameWithInitials || memberRow.Name || "";

    res.status(200).json({ 
      success: true, 
      data: {
        ...memberRow,
        nameWithInitials,
        CustomNameWithInitials: nameWithInitials
      } 
    });
  } catch (error) {
    console.error("Error fetching member by ID:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};