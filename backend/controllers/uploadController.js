import { parseExcel } from "../utils/excelParser.js";

export const uploadExcel = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: "No file uploaded" });
    }

    const data = parseExcel(req.file.buffer);

    res.json({
      total: data.length,
      preview: data.slice(0, 5), // first 5 rows
      data
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};