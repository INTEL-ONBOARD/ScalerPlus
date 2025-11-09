import LineService from "../service/LineService.js";

export const getAllLines = async (req, res) => {
  try {
    const lines = await LineService.getAllLines();
    res.status(200).json({ success: true, data: lines });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getLineById = async (req, res) => {
  try {
    const line = await LineService.getLineById(req.params.id);
    res.status(200).json({ success: true, data: line });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
