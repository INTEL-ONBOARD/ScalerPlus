import LocalLineService from "../service/LocalLineService.js";

export const syncLines = async (req, res) => {
    try {
        await LocalLineService.syncLines();
        res.status(200).json({ success: true, message: "Lines synced successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllLines = async (req, res) => {
    try {
        const lines = await LocalLineService.getAllLines();
        res.status(200).json({ success: true, data: lines });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getLineById = async (req, res) => {
    try {
        const line = await LocalLineService.getLineById(req.params.id);
        res.status(200).json({ success: true, data: line });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
