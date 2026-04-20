export const applyMapping = (lead, mapping) => {
  const result = {};

  // 🔥 normalize lead keys (case-insensitive)
  const normalizedLead = {};
  for (let k in lead) {
    normalizedLead[k.toLowerCase()] = lead[k];
  }

  for (let key in mapping) {
    const excelColumn = mapping[key];

    // 🔥 case-insensitive match
    result[key] = normalizedLead[excelColumn?.toLowerCase()] || "";
  }

  return result;
};