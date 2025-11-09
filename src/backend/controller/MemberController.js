import MemberService from "../service/MemberService.js";

export const getAllMembers = async (req, res) => {
  try {
    const members = await MemberService.getAllMembers();
    res.status(200).json({ success: true, data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const member = await MemberService.getMemberById(req.params.id);
    res.status(200).json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
