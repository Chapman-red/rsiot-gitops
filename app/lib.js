"use strict";

// Порог тревоги по влажности — параметр варианта №32.
const ALARM_MOISTURE_PCT = 80;

function evaluateAlert(moisturePct) {
  if (typeof moisturePct !== "number" || Number.isNaN(moisturePct)) {
    return { ok: false, error: "moisture_pct must be a number" };
  }
  const alarm = moisturePct > ALARM_MOISTURE_PCT;
  return {
    ok: true,
    alarm,
    level: alarm ? "leak" : "ok",
    moisturePct,
    threshold: ALARM_MOISTURE_PCT,
  };
}

function parseReading(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "body must be a JSON object" };
  }
  const value = body.moisture_pct;
  if (typeof value !== "number" || Number.isNaN(value)) {
    return { ok: false, error: "moisture_pct must be a number" };
  }
  return { ok: true, reading: { moisture_pct: value, room: body.room || "unknown" } };
}

module.exports = { ALARM_MOISTURE_PCT, evaluateAlert, parseReading };
