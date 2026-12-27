const { test } = require("node:test");
const assert = require("node:assert/strict");
const {resolveDate,overdue,classifyDays}=require("../site/examples.js");

for(const [phrase,call,expected] of [
  ["I can pay on Friday.", "2026-12-07", "11 Dec 2026"],
  ["Friday", "2026-12-11", "18 Dec 2026"],
  ["I’ll pay tomorrow", "2026-12-31", "1 Jan 2027"],
  ["the day after tomorrow", "2028-02-27", "29 Feb 2028"],
  ["today", "2026-01-01", "1 Jan 2026"],
  ["Maybe sometime soon", "2026-12-07", "Ask for clarification"],
  ["I can't pay tomorrow", "2026-12-07", "Ask for clarification"],
  ["Monday or Tuesday", "2026-12-07", "Ask for clarification"],
  ["Friday", "2026-02-29", "Choose a valid call date"]
]) test(phrase,()=>assert.equal(resolveDate(phrase,call),expected));

for(const [days,group] of [[0,"Current"],[1,"1–30 days"],[30,"1–30 days"],[31,"31–60 days"],[60,"31–60 days"],[61,"61–90 days"],[90,"61–90 days"],[91,"Over 90 days"]])
  test("Boundary "+days,()=>assert.equal(classifyDays(days),group));

test("Future due date",()=>assert.equal(overdue("2026-01-02","2026-01-01").days,0));
test("Leap year",()=>assert.equal(overdue("2028-02-28","2028-03-01").days,2));
test("Missing input",()=>assert.equal(overdue("","2026-12-07"),null));
test("Invalid days",()=>assert.throws(()=>classifyDays(-1),RangeError));
