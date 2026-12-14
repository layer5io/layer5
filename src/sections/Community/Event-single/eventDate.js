/* eslint-env node */

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_ONLY_UTC_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]00:00))?$/;

const getEventCutoff = (dateValue) => {
  if (dateValue instanceof Date) {
    const ms = dateValue.getTime();
    if (Number.isNaN(ms)) {
      return null;
    }
    return new Date(ms % DAY_MS === 0 ? ms + DAY_MS : ms);
  }

  if (typeof dateValue !== "string") {
    return null;
  }

  const trimmed = dateValue.trim();
  if (!trimmed) {
    return null;
  }

  const dateOnlyMatch = DATE_ONLY_UTC_PATTERN.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const startMs = Date.UTC(year, month - 1, day);
    const parsed = new Date(startMs);
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return null;
    }
    return new Date(startMs + DAY_MS);
  }

  const timestampMs = Date.parse(trimmed);
  return Number.isNaN(timestampMs) ? null : new Date(timestampMs);
};

const isEventPassed = (dateValue, now = new Date()) => {
  const cutoff = getEventCutoff(dateValue);
  if (!cutoff) {
    return false;
  }

  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  if (Number.isNaN(nowMs)) {
    return false;
  }

  return nowMs >= cutoff.getTime();
};

module.exports = {
  getEventCutoff,
  isEventPassed,
};
