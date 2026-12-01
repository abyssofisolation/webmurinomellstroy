"use strict";

require("dotenv").config();
const db = require("../db");

const nick = process.argv[2];
if (!nick) {
  console.error("Использование: npm run make-owner <ник>");
  process.exit(1);
}

const acc = db.getAccountByNick(nick);
if (!acc) {
  console.error(`Аккаунт "${nick}" не найден. Сначала зарегистрируйтесь в игре.`);
  process.exit(1);
}

const res = db.setRole(acc.nick, "owner", "SERVER_CONSOLE");
if (!res.ok) {
  console.error(res.error);
  process.exit(1);
}

console.log(`Готово! Игроку "${acc.nick}" выдана роль owner.`);
