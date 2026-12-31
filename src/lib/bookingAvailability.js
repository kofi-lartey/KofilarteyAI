export const DEFAULT_TIMEZONE = "Europe/London";

export const DEFAULT_AVAILABILITY_DAYS = [
  { key: "mon", enabled: true, start: "09:30", end: "17:30" },
  { key: "tue", enabled: true, start: "10:00", end: "17:00" },
  { key: "wed", enabled: true, start: "09:30", end: "16:30" },
  { key: "thu", enabled: true, start: "09:30", end: "17:30" },
  { key: "fri", enabled: true, start: "10:00", end: "15:00" },
  { key: "sat", enabled: false, start: "09:00", end: "13:00" },
  { key: "sun", enabled: false, start: "09:00", end: "13:00" },
];

export function defaultAvailability() {
  return {
    timezone: DEFAULT_TIMEZONE,
    days: DEFAULT_AVAILABILITY_DAYS.map((d) => ({ ...d })),
    blockedDates: [],
    callLengthMinutes: 45,
    bufferMinutes: 15,
    noticeHours: 24,
  };
}

function getZonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  let hour = get("hour");
  if (hour === 24) hour = 0;
  return { year: get("year"), month: get("month"), day: get("day"), hour, minute: get("minute"), second: get("second") };
}

function getTimeZoneOffsetMs(utcDate, timeZone) {
  const p = getZonedParts(utcDate, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - utcDate.getTime();
}

export function zonedTimeToUtc(year, month, day, hour, minute, timeZone) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset1 = getTimeZoneOffsetMs(new Date(guess), timeZone);
  const utc1 = guess - offset1;
  const offset2 = getTimeZoneOffsetMs(new Date(utc1), timeZone);
  return new Date(guess - offset2);
}

export function formatTime(date, timeZone) {
  const p = getZonedParts(date, timeZone);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

export function dateKey(date, timeZone) {
  const p = getZonedParts(date, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function dayKey(date, timeZone) {
  const p = getZonedParts(date, timeZone);
  const utcDay = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
  return DAY_KEYS[utcDay];
}

export function toMinutes(value) {
  const [h, m] = String(value || "00:00").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function fromMinutes(value) {
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

export function isSlotOpen({ availability, startISO, time }) {
  const start = new Date(startISO);
  if (Number.isNaN(start.getTime())) return false;
  const tz = availability?.timezone || DEFAULT_TIMEZONE;
  const key = dateKey(start, tz);
  const day = (availability?.days || []).find((d) => d.key === dayKey(start, tz));
  if (!day || !day.enabled) return false;
  if ((availability?.blockedDates || []).some((b) => b.date === key)) return false;
  const duration = Number(availability?.callLengthMinutes || 45);
  const buffer = Number(availability?.bufferMinutes || 0);
  const startMin = toMinutes(time);
  const endMin = startMin + duration + buffer;
  if (startMin < toMinutes(day.start) || endMin > toMinutes(day.end)) return false;
  const noticeHours = Number(availability?.noticeHours || 24);
  const earliest = new Date(Date.now() + noticeHours * 3600 * 1000);
  if (start.getTime() < earliest.getTime()) return false;
  return true;
}

export function generateDaySlots({ availability, dateKeyStr, timeZone }) {
  // dateKeyStr is 'YYYY-MM-DD' in the store timezone; enumerate slots for that day.
  const [y, m, d] = dateKeyStr.split("-").map(Number);
  const startOfDay = zonedTimeToUtc(y, m, d, 0, 0, timeZone);
  const tz = timeZone || DEFAULT_TIMEZONE;
  const wk = dayKey(startOfDay, tz);
  const day = (availability?.days || []).find((x) => x.key === wk);
  if (!day || !day.enabled) return [];
  if ((availability?.blockedDates || []).some((b) => b.date === dateKeyStr)) return [];
  const duration = Number(availability?.callLengthMinutes || 45);
  const buffer = Number(availability?.bufferMinutes || 0);
  const startMin = toMinutes(day.start);
  const endMin = toMinutes(day.end);
  const slots = [];
  let cur = startMin;
  while (cur + duration + buffer <= endMin) {
    const time = fromMinutes(cur);
    const startISO = zonedTimeToUtc(y, m, d, cur / 60 | 0, cur % 60, tz).toISOString();
    if (isSlotOpen({ availability, startISO, time })) slots.push(time);
    cur += 30;
  }
  return slots;
}

export function generateAvailableDays({ availability, fromDate, daysAhead = 30 }) {
  const tz = availability?.timezone || DEFAULT_TIMEZONE;
  const out = [];
  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(fromDate.getTime() + i * 86400000);
    const key = dateKey(d, tz);
    const slots = generateDaySlots({ availability, dateKeyStr: key, timeZone: tz });
    if (slots.length) out.push({ dateKey: key, label: formatLabel(d, tz), slots });
  }
  return out;
}

function formatLabel(date, timeZone) {
  const p = getZonedParts(date, timeZone);
  const wk = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
    new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay()
  ];
  return `${wk}, ${p.day} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][p.month - 1]}`;
}

export function bookedKeys(bookings, timeZone, durationMinutes, bufferMinutes) {
  const tz = timeZone || DEFAULT_TIMEZONE;
  const dur = Number(durationMinutes || 45);
  const buf = Number(bufferMinutes || 0);
  const set = new Set();
  for (const b of bookings || []) {
    if (b.status === "cancelled") continue;
    const bs = new Date(b.date).getTime();
    const bEnd = bs + dur * 60000 + buf * 60000;
    let cur = bs;
    while (cur < bEnd) {
      set.add(`${dateKey(new Date(cur), tz)}|${formatTime(new Date(cur), tz)}`);
      cur += 30 * 60000;
    }
  }
  return set;
}
