/**
 * Working timezone for shift dates and medication charting.
 *
 * The agency operates in Mountain time (Utah DSPD), so a working date, a
 * "charted at" time and a dose's scheduled instant are all resolved in this
 * zone. Never fall back to the browser clock: a browser (or preview host)
 * running on UTC reports "tomorrow" from late afternoon onward, which charts
 * evening doses onto the wrong calendar date.
 */
export const APP_TIMEZONE = "America/Denver";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  weekday: "long",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIMEZONE,
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIMEZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** Wall-clock parts of `date` in the working timezone. */
export function zonedParts(date = new Date()) {
  const parts = {};
  partsFormatter.formatToParts(date).forEach((p) => {
    parts[p.type] = p.value;
  });
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour,
    minute: parts.minute,
    weekday: parts.weekday,
  };
}

/** Working date as YYYY-MM-DD, e.g. "2026-11-29". */
export function zonedDateISO(date = new Date()) {
  const { year, month, day } = zonedParts(date);
  return `${year}-${month}-${day}`;
}

/** Working clock time as 24h HH:mm, e.g. "22:02". */
export function zonedTimeHHMM(date = new Date()) {
  const { hour, minute } = zonedParts(date);
  return `${hour}:${minute}`;
}

/** Working date as "Sunday, November 29, 2026". */
export function zonedDateLabel(date = new Date()) {
  return dateFormatter.format(date);
}

/** Working clock time as "10:02 PM". */
export function zonedTimeLabel(date = new Date()) {
  return timeFormatter.format(date);
}

function zoneOffsetMs(date) {
  const p = zonedParts(date);
  const asUTC = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), 0, 0);
  return asUTC - date.getTime();
}

/** The real instant for a working-timezone date + HH:mm. */
export function zonedInstant(dateStr, hhmm) {
  const [y, mo, d] = String(dateStr).split("-").map(Number);
  const [h, mi] = String(hhmm || "0:0").split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h || 0, mi || 0, 0, 0);
  const first = guess - zoneOffsetMs(new Date(guess));
  // Re-check once so a daylight-saving boundary resolves correctly.
  return new Date(guess - zoneOffsetMs(new Date(first)));
}