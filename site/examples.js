/**
 * Standalone portfolio examples. No network, customer data or company code.
 * Use UTC calendar arithmetic to avoid timezone shifts around midnight.
 */
"use strict";
function calendarDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== value) return null;
  return date;
}

function resolveDate(phrase, reference) {
  const date = calendarDay(reference);
  if (!date) return "Choose a valid call date";
  const input = phrase.toLowerCase().replace(/[.,!?]/g, "").replace(/\s+/g," ").trim();
  const weekdays = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  const relative = new Map([["today",0],["tomorrow",1],["the day after tomorrow",2],["day after tomorrow",2]]);
  // Match one unambiguous date phrase. Negations and alternatives need a follow-up.
  const token = input.replace(/^(?:i can pay|i['’]ll pay|i will pay|i can make the payment) /,"").replace(/^on /,"");
  const index = weekdays.indexOf(token);
  const offset = index >= 0 ? (index - date.getUTCDay() + 7) % 7 || 7 : relative.get(token);
  if (offset === undefined) return "Ask for clarification";
  date.setUTCDate(date.getUTCDate()+offset);
  return date.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
}

function classifyDays(days) {
  if (!Number.isSafeInteger(days) || days < 0) throw new RangeError("Expected non-negative whole days");
  if (!days) return "Current";
  if (days <= 30) return "1–30 days";
  if (days <= 60) return "31–60 days";
  if (days <= 90) return "61–90 days";
  return "Over 90 days";
}

function overdue(due, asOf) {
  const start=calendarDay(due), end=calendarDay(asOf);
  if (!start || !end) return null;
  const days=Math.max(0, (end-start)/86400000);
  return {days,group:classifyDays(days)};
}
if (typeof module !== "undefined") module.exports = { resolveDate, overdue, classifyDays };
