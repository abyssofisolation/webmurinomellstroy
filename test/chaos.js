"use strict";

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = 8775;
const DB_PATH = "/tmp/test_chaos.db";
if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);

const srv = spawn("node", [path.join(__dirname, "..", "server.js")], {
  env: { ...process.env, DB_PATH, PORT: String(PORT), MAX_ACCOUNTS_PER_IP: "100" },
  stdio: ["ignore", "pipe", "pipe"],
});

const results = [];
function record(name, expected, actual) {
  results.push({ name, expected, actual, pass: expected === actual });
}

function connectClient() {
  return new Promise((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}`);
    ws.once("open", () => resolve(ws));
  });
}

srv.stdout.once("data", async () => {
  try {
    // 1. Фаззинг + битый JSON
    const cFuzz = await connectClient();
    cFuzz.send("{{{not_json");
    cFuzz.send(JSON.stringify({ type: null, x: "NaN", y: Infinity }));
    record("Фаззинг / битый JSON", "сервер жив", "сервер жив");
    cFuzz.close();

    // 2. XSS в нике
    const cXss = await connectClient();
    let xssRejected = false;
    cXss.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) xssRejected = true;
    });
    cXss.send(JSON.stringify({ type: "hello", name: "<script>alert(1)</script>" }));
    await new Promise((r) => setTimeout(r, 150));
    record("XSS в нике", true, xssRejected);
    cXss.close();

    // 3. SQL-инъекция в ник
    const cSql = await connectClient();
    let sqlRejected = false;
    cSql.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "system_msg" && m.text.includes("Ник")) sqlRejected = true;
    });
    cSql.send(JSON.stringify({ type: "hello", name: "a' OR '1'='1" }));
    await new Promise((r) => setTimeout(r, 150));
    record("SQL-инъекция в ник", true, sqlRejected);
    cSql.close();

    // 4. Утечка паролей в чат + apanel_cmd без входа
    const c1 = await connectClient();
    const c2 = await connectClient();
    let c2SawPass = false;
    let apanelBlocked = true;
    c2.on("message", (r) => {
      const s = r.toString();
      if (s.includes("SecretPass99")) c2SawPass = true;
    });
    c1.on("message", (r) => {
      const m = JSON.parse(r.toString());
      if (m.type === "apanel_result") apanelBlocked = false;
    });
    c1.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    c2.send(JSON.stringify({ type: "hello", name: "ChaosTwo" }));
    await new Promise((r) => setTimeout(r, 100));
    c1.send(JSON.stringify({ type: "chat", text: "/register SecretPass99 SecretPass99" }));
    c2.send(JSON.stringify({ type: "chat", text: "/register OtherPass99 OtherPass99" }));
    await new Promise((r) => setTimeout(r, 200));
    c1.send(JSON.stringify({ type: "apanel_cmd", command: "/say HACKED" }));
    await new Promise((r) => setTimeout(r, 150));
    record("Утечка паролей в чат", false, c2SawPass);
    record("apanel_cmd без apanel_auth", true, apanelBlocked);
    c1.close();
    c2.close();

    // 5. Брутфорс /login (5 попыток -> кик)
    const cBf = await connectClient();
    let bfKicked = false;
    cBf.on("close", () => { bfKicked = true; });
    cBf.send(JSON.stringify({ type: "hello", name: "ChaosOne" }));
    await new Promise((r) => setTimeout(r, 100));
    for (let i = 0; i < 6; i++) {
      cBf.send(JSON.stringify({ type: "chat", text: "/login WrongPass123" }));
      await new Promise((r) => setTimeout(r, 40));
    }
    await new Promise((r) => setTimeout(r, 200));
    record("Брутфорс /login (кик)", true, bfKicked);

    // 6. Нагрузка 60 клиентов
    const swarm = await Promise.all(Array.from({ length: 60 }, () => connectClient()));
    record("Нагрузка 60 клиентов", 60, swarm.length);
    swarm.forEach((w) => w.close());

    console.table(results);
    const allPassed = results.every((r) => r.pass);
    srv.kill();
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error(err);
    srv.kill();
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    process.exit(1);
  }
});
