'use strict';
// Explicit Australia/Sydney handling (daylight saving aware). All promotion dates in config are LOCAL Sydney times written as YYYY-MM-DDTHH:mm.
const DEFAULT_TZ = 'Australia/Sydney';

function offsetMinutes(utcMs, tz = DEFAULT_TZ) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

function localToUtcMs(local, tz = DEFAULT_TZ) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(local));
  if (!m) throw new Error('BAD_LOCAL_DATETIME: expected YYYY-MM-DDTHH:mm, got ' + local);
  const base = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let guess = base - offsetMinutes(base, tz) * 60000;
  guess = base - offsetMinutes(guess, tz) * 60000; // second pass settles the daylight-saving boundary
  return guess;
}

function formatLocal(utcMs, tz = DEFAULT_TZ) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

// A date-only value (YYYY-MM-DD) is treated as the START of that day in Sydney.
const dayStart = (d) => localToUtcMs(String(d).length === 10 ? d + 'T00:00' : d);

module.exports = { DEFAULT_TZ, offsetMinutes, localToUtcMs, formatLocal, dayStart };
