import Integration from "../models/Integration.js";

// CREATE
export const createIntegration = async (req, res) => {
  try {
    const data = await Integration.create(req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET ALL
export const getIntegrations = async (req, res) => {
  try {
    const data = await Integration.find().sort({ priority: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
export const updateIntegration = async (req, res) => {
  try {
    const data = await Integration.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
export const deleteIntegration = async (req, res) => {
  try {
    await Integration.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};