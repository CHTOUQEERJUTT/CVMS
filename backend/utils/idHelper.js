// Generates the next numeric ID for a collection without needing an extra counter collection
async function getNextId(Model, idField) {
  const latest = await Model.findOne().sort({ [idField]: -1 }).select(idField).lean();
  return latest && typeof latest[idField] === 'number' ? latest[idField] + 1 : 1;
}

module.exports = { getNextId };
