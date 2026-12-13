"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { evaluateAlert, parseReading, ALARM_MOISTURE_PCT } = require("../lib");

test("порог варианта равен 80", () => {
  assert.equal(ALARM_MOISTURE_PCT, 80);
});

test("влажность ниже порога — тревоги нет", () => {
  const r = evaluateAlert(51.2);
  assert.equal(r.ok, true);
  assert.equal(r.alarm, false);
  assert.equal(r.level, "ok");
});

test("влажность выше порога — протечка", () => {
  const r = evaluateAlert(91.4);
  assert.equal(r.alarm, true);
  assert.equal(r.level, "leak");
  assert.equal(r.threshold, 80);
});

test("ровно на пороге — тревоги нет (строгое >)", () => {
  assert.equal(evaluateAlert(80).alarm, false);
});

test("не число — ошибка", () => {
  const r = evaluateAlert("мокро");
  assert.equal(r.ok, false);
  assert.match(r.error, /number/);
});

test("parseReading требует moisture_pct", () => {
  assert.equal(parseReading({}).ok, false);
  const ok = parseReading({ moisture_pct: 12, room: "room-32" });
  assert.equal(ok.ok, true);
  assert.equal(ok.reading.room, "room-32");
});
