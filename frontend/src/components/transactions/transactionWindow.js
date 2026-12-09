export const DELETE_WINDOW_MS = 24 * 60 * 60 * 1000;

/** When the entry was added to the ledger (not the trade date). */
export const getRecordedAt = (item) => {
  const raw = item?.createdAt || item?.rawDate || item?.date;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/** Milliseconds left in the 24h correction window. */
export const getEraseTimeLeft = (item) => {
  const recordedAt = getRecordedAt(item);
  if (!recordedAt) return 0;
  return Math.max(0, DELETE_WINDOW_MS - (Date.now() - recordedAt.getTime()));
};

export const canEraseTransaction = (item) => getEraseTimeLeft(item) > 0;
