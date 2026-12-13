"use strict";

const http = require("http");
const { evaluateAlert, parseReading, ALARM_MOISTURE_PCT } = require("./lib");

const PORT = Number(process.env.PORT || 8112);
const VERSION = process.env.APP_VERSION || "dev";
const SERVICE = "alerts";
const latest = {};

function json(res, code, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(code, { "content-type": "application/json" });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // тело читаем вручную: у http-сервера нет req.body
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => handle(req, res, url, Buffer.concat(chunks).toString("utf-8")));
});

function handle(req, res, url, rawBody) {

  if (req.method === "GET" && url.pathname === "/") {
    return json(res, 200, {
      service: SERVICE,
      version: VERSION,
      student: { id: "230232", github: "Chapman-red", variant: 32 },
      config: { alarmMoisturePct: ALARM_MOISTURE_PCT, namespace: "gitops32" },
    });
  }

  if (req.method === "GET" && url.pathname === "/healthz") {
    return json(res, 200, { status: "ok" });
  }

  if (req.method === "GET" && /^\/alerts\/[^/]+\/latest$/.test(url.pathname)) {
    const room = url.pathname.split("/")[2];
    return json(res, latest[room] ? 200 : 404, latest[room] || { error: "no_reading" });
  }

  if (req.method === "POST" && /^\/alerts\/[^/]+\/readings$/.test(url.pathname)) {
    const room = url.pathname.split("/")[2];
    let body = {};
    try {
      body = JSON.parse(rawBody || "{}");
    } catch (e) {
      return json(res, 400, { error: "invalid_json" });
    }
    const parsed = parseReading({ ...body, room });
    if (!parsed.ok) return json(res, 422, { error: parsed.error });
    const result = evaluateAlert(parsed.reading.moisture_pct);
    latest[room] = { ...parsed.reading, ...result, version: VERSION };
    return json(res, 201, latest[room]);
  }

  return json(res, 404, { error: "not_found" });
}

server.listen(PORT, () => {
  console.log(JSON.stringify({ ts: new Date().toISOString(), event: "server_started", service: SERVICE, version: VERSION, port: PORT }));
});
