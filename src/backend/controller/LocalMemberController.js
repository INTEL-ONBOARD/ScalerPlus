import LocalMemberService from "../service/LocalMemberService.js";

export const syncMembers = async (req, res) => {
    try {
        await LocalMemberService.syncMembers();
        res.status(200).json({ success: true, message: "Members synced successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllMembers = async (req, res) => {
    try {
        const members = await LocalMemberService.getAllMembers();
        res.status(200).json({ success: true, data: members });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMemberById = async (req, res) => {
    try {
        const member = await LocalMemberService.getMemberById(req.params.id);
        res.status(200).json({ success: true, data: member });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
