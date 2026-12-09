function normalizeAppointmentDate(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const check = new Date(`${trimmed}T00:00:00.000Z`);
      if (Number.isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== trimmed) {
        return null;
      }
      return trimmed;
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString().slice(0, 10);
}

module.exports = { normalizeAppointmentDate };
