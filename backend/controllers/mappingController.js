import FieldMapping from "../models/FieldMapping.js";

// SAVE MAPPING
export const saveMapping = async (req, res) => {
  try {
    const { integrationId, mapping } = req.body;

    let existing = await FieldMapping.findOne({ integrationId });

    if (existing) {
      existing.mapping = mapping;
      await existing.save();
      return res.json(existing);
    }

    const data = await FieldMapping.create({
      integrationId,
      mapping
    });

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET MAPPING
export const getMapping = async (req, res) => {
  try {
    const data = await FieldMapping.findOne({
      integrationId: req.params.integrationId
    });

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};