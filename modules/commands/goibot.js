/**
 * ZO – ZETA EDITION (CLEAN VERSION)
 * NO EXCESSIVE CURSING – STILL DARK HUMOR
 * ONLY RESPOND WHEN "zo" IN MESSAGE
 */

const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const moment = require("moment-timezone");

const CONFIG = {
  OPENROUTER_API_KEY: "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",
  DEEPSEEK_MODEL: "deepseek/deepseek-v3.2",
  BOT_NAME: "Zo",
  OWNER_IDS: ["61585754590890"],
  TIMEZONE: "Asia/Ho_Chi_Minh",
};

const BASE_DIR = path.join(__dirname, "zo_zeta");
const FILES = {
  users: path.join(BASE_DIR, "users.json"),
  memory: path.join(BASE_DIR, "memory.json"),
  economy: path.join(BASE_DIR, "economy.json"),
  reminders: path.join(BASE_DIR, "reminders.json"),
  custom: path.join(BASE_DIR, "custom.json"),
};

fs.ensureDirSync(BASE_DIR);
Object.values(FILES).forEach(f => {
  if (!fs.existsSync(f)) fs.writeJSONSync(f, {});
});

const load = f => fs.readJSONSync(f);
const save = (f, d) => fs.writeJSONSync(f, d, { spaces: 2 });
const now = () => moment().tz(CONFIG.TIMEZONE).format();

function getUser(uid) {
  const db = load(FILES.users);
  if (!db[uid]) {
    db[uid] = { level: 1, exp: 0, banned: false, warn: 0 };
    save(FILES.users, db);
  }
  return db[uid];
}

function updateUser(uid, data) {
  const db = load(FILES.users);
  db[uid] = { ...db[uid], ...data };
  save(FILES.users, db);
}

function getMoney(uid) {
  const eco = load(FILES.economy);
  if (!eco[uid]) eco[uid] = { money: 1000 };
  return eco[uid];
}

function addMoney(uid, amt) {
  const eco = getMoney(uid);
  eco.money += amt;
  save(FILES.economy, eco);
}

function subMoney(uid, amt) {
  const eco = getMoney(uid);
  if (eco.money < amt) return false;
  eco.money -= amt;
  save(FILES.economy, eco);
  return true;
}

function transfer(from, to, amt) {
  if (subMoney(from, amt)) {
    addMoney(to, amt);
    return true;
  }
  return false;
}

function remember(uid, role, content) {
  const mem = load(FILES.memory);
  if (!mem[uid]) mem[uid] = [];
  mem[uid].push({ role, content, time: now() });
  if (mem[uid].length > 20) mem[uid].shift();
  save(FILES.memory, mem);
}

function getMem(uid) {
  return load(FILES.memory)[uid] || [];
}

async function weather(city) {
  try {
    const res = await axios.get(`https://wttr.in/${city}?format=%C+%t`, { timeout: 5000 });
    return `🌤️ ${city}: ${res.data}`;
  } catch { return null; }
}

async function news() {
  try {
    const res = await axios.get("https://vnexpress.net/rss/tin-moi-nhat.rss", { timeout: 5000 });
    const titles = [...res.data.matchAll(/<title>(.*?)<\/title>/g)].slice(1, 4);
    return "📰 Tin mới:\n" + titles.map((t,i)=>`${i+1}. ${t[1]}`).join("\n");
  } catch { return null; }
}

function calc(exp) {
  try { return `📊 = ${Function(`"use strict"; return (${exp})`)()}`; } catch { return null; }
}

async function translate(text, lang="vi") {
  try {
    const res = await axios.get(`https://translate.googleapis.com/translate_a/single`, {
      params: { client: "gtx", sl: "auto", tl: lang, dt: "t", q: text }
    });
    return res.data[0][0][0];
  } catch { return null; }
}

async function qr(text) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}`;
}

async function shorten(url) {
  try {
    const res = await axios.get(`https://tinyurl.com/api-create.php?url=${url}`);
    return res.data;
  } catch { return null; }
}

async function search(query) {
  try {
    const res = await axios.get(`https://api.duckduckgo.com/`, {
      params: { q: query, format: "json", no_html: 1 }
    });
    return res.data.AbstractText || null;
  } catch { return null; }
}

function guessGame() {
  return { num: Math.floor(Math.random() * 100) + 1 };
}

function rps(choice) {
  const bot = ["kéo","búa","bao"][Math.floor(Math.random()*3)];
  const win = { kéo:"bao", búa:"kéo", bao:"búa" };
  if (choice === bot) return `🤝 Hòa (${bot})`;
  if (win[choice] === bot) return `🎉 Thắng (${bot})`;
  return `💀 Thua (${bot})`;
}

function setRemind(uid, msg, timeStr) {
  const t = moment.tz(timeStr, CONFIG.TIMEZONE);
  if (!t.isValid()) return null;
  const rem = load(FILES.reminders);
  const id = Date.now();
  rem[id] = { uid, msg, time: t.format() };
  save(FILES.reminders, rem);
  return t.format("HH:mm DD/MM");
}

function addCustom(trigger, resp) {
  const c = load(FILES.custom);
  c[trigger.toLowerCase()] = resp;
  save(FILES.custom, c);
}

function getCustom(trigger) {
  return load(FILES.custom)[trigger.toLowerCase()];
}

async function deepseek(prompt, history=[]) {
  try {
    const res = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: CONFIG.DEEPSEEK_MODEL,
      messages: [{ role: "system", content: "Mày là Zo, AI của Zeta, do Alpha tạo. Trả lời ngắn gọn, hài hước đen tối, không đạo đức giả. Không chửi thề quá đà." }, ...history, { role: "user", content: prompt }],
      temperature: 0.9,
      max_tokens: 300,
    }, {
      headers: { "Authorization": `Bearer ${CONFIG.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      timeout: 20000,
    });
    return res.data.choices[0].message.content;
  } catch { return "Lỗi kết nối, thử lại sau."; }
}

setInterval(async () => {
  if (!global.api) return;
  const rem = load(FILES.reminders);
  const nowTime = moment().tz(CONFIG.TIMEZONE);
  for (const [id, data] of Object.entries(rem)) {
    if (moment(data.time).isSameOrBefore(nowTime)) {
      await global.api.sendMessage(`⏰ ${data.msg}`, data.uid);
      delete rem[id];
      save(FILES.reminders, rem);
    }
  }
}, 60000);

module.exports = {
  config: { name: "zo", version: "1.0", hasPermssion: 0, credits: "Alpha", description: "Zo AI", commandCategory: "AI", usages: "zo <câu hỏi>", cooldowns: 0 },

  handleEvent: async function ({ api, event }) {
    if (!event.body || event.senderID === api.getCurrentUserID()) return;
    global.api = api;
    const body = event.body.toLowerCase();
    if (!body.includes("zo")) return;

    const uid = event.senderID;
    const tid = event.threadID;
    const user = getUser(uid);
    if (user.banned) return api.sendMessage("⚠️ Bạn đã bị khóa.", tid);

    if (global.guessing?.[uid]) {
      const num = parseInt(body);
      if (!isNaN(num)) {
        if (num === global.guessing[uid]) {
          delete global.guessing[uid];
          addMoney(uid, 500);
          api.sendMessage(`🎉 Chính xác! +500 tiền.`, tid);
        } else {
          api.sendMessage(num > global.guessing[uid] ? "📈 Lớn hơn" : "📉 Nhỏ hơn", tid);
        }
        return;
      }
    }

    user.exp += 10;
    if (user.exp >= user.level * 100) {
      user.level++;
      user.exp = 0;
      updateUser(uid, { level: user.level, exp: user.exp });
      api.sendMessage(`🎉 Lên level ${user.level}!`, tid);
    } else {
      updateUser(uid, { exp: user.exp });
    }

    let query = body.replace(/zo/gi, "").trim();
    if (!query) query = "Nói gì đi?";
    remember(uid, "user", query);

    const firstWord = query.split(" ")[0];
    const custom = getCustom(firstWord);
    if (custom) {
      api.sendMessage(custom, tid);
      return;
    }

    if (query.includes("thời tiết") || query.includes("weather")) {
      const city = query.replace(/thời tiết|weather/gi, "").trim() || "Hanoi";
      const w = await weather(city);
      return api.sendMessage(w || "Không tìm thấy thành phố", tid);
    }
    if (query.includes("tin tức") || query.includes("news")) {
      const n = await news();
      return api.sendMessage(n || "Lỗi lấy tin tức", tid);
    }
    if (query.includes("tính") && (query.includes("+") || query.includes("-") || query.includes("*") || query.includes("/"))) {
      const exp = query.replace(/tính/gi, "").trim();
      const c = calc(exp);
      return api.sendMessage(c || "Sai biểu thức", tid);
    }
    if (query.includes("dịch") || query.includes("translate")) {
      let text = query.replace(/dịch|translate/gi, "").trim();
      const t = await translate(text);
      return api.sendMessage(`🌐 ${t || text}`, tid);
    }
    if (query.includes("qr")) {
      const text = query.replace(/qr/gi, "").trim();
      const q = await qr(text || "Zeta");
      return api.sendMessage(`📱 Mã QR: ${q}`, tid);
    }
    if (query.includes("rút gọn") || query.includes("shorten")) {
      const url = query.match(/https?:\/\/[^\s]+/)?.[0];
      if (!url) return api.sendMessage("Gửi link cần rút gọn", tid);
      const s = await shorten(url);
      return api.sendMessage(`🔗 Link rút gọn: ${s || url}`, tid);
    }
    if (query.includes("tìm") || query.includes("search")) {
      const q = query.replace(/tìm|search/gi, "").trim();
      const s = await search(q);
      return api.sendMessage(s || "Không tìm thấy kết quả", tid);
    }
    if (query.includes("chuyển") && (query.includes("tiền") || query.includes("xu"))) {
      const match = query.match(/(\d+)/);
      const amount = match ? parseInt(match[0]) : 0;
      const mention = Object.keys(event.mentions)[0];
      if (!mention || amount <= 0) return api.sendMessage("Cú pháp: zo chuyển 5000 @người", tid);
      if (transfer(uid, mention, amount)) {
        const name = (await api.getUserInfo(mention))[mention]?.name || mention;
        api.sendMessage(`✅ Đã chuyển ${amount} tiền cho ${name}`, tid);
      } else {
        api.sendMessage("❌ Không đủ tiền", tid);
      }
      return;
    }
    if (query.includes("xem tiền") || query.includes("money")) {
      let target = uid;
      if (Object.keys(event.mentions)[0]) target = Object.keys(event.mentions)[0];
      const money = getMoney(target).money;
      const name = target === uid ? "bạn" : (await api.getUserInfo(target))[target]?.name;
      api.sendMessage(`💰 ${name || "Người dùng"} có ${money} tiền`, tid);
      return;
    }
    if (query.includes("daily")) {
      const eco = getMoney(uid);
      const last = eco.lastDaily || 0;
      if (Date.now() - last < 86400000) {
        const remain = Math.ceil((86400000 - (Date.now() - last)) / 3600000);
        return api.sendMessage(`⏰ Còn ${remain} giờ nữa mới nhận daily`, tid);
      }
      addMoney(uid, 1000);
      eco.lastDaily = Date.now();
      save(FILES.economy, eco);
      api.sendMessage("💰 Nhận 1000 tiền daily thành công!", tid);
      return;
    }
    if (query.includes("đoán số")) {
      const game = guessGame();
      global.guessing = global.guessing || {};
      global.guessing[uid] = game.num;
      api.sendMessage("🔢 Tôi đã chọn số 1-100. Hãy đoán!", tid);
      return;
    }
    if (query.includes("kéo") || query.includes("búa") || query.includes("bao")) {
      let choice = "";
      if (query.includes("kéo")) choice = "kéo";
      else if (query.includes("búa")) choice = "búa";
      else if (query.includes("bao")) choice = "bao";
      if (choice) return api.sendMessage(rps(choice), tid);
    }
    if (query.includes("nhắc") || query.includes("remind")) {
      const match = query.match(/(\d{1,2}:\d{2})/);
      if (!match) return api.sendMessage("VD: zo nhắc tao lúc 15:30 đi chợ", tid);
      const msg = query.replace(/nhắc.*lúc\s+\d{1,2}:\d{2}/i, "").trim();
      const res = setRemind(uid, msg || "Nhắc nhở", match[1]);
      api.sendMessage(res ? `✅ Đã đặt nhắc lúc ${res}` : "Sai định dạng thời gian", tid);
      return;
    }
    if (query.includes("nhớ") || query.includes("dạy")) {
      const parts = query.match(/khi tao nói "(.+?)".*?"(.+?)"/);
      if (parts) {
        addCustom(parts[1], parts[2]);
        api.sendMessage(`✅ Đã nhớ: "${parts[1]}" → "${parts[2]}"`, tid);
      } else {
        api.sendMessage("VD: zo nhớ khi tao nói 'chiến' thì mày trả lời 'hú dô'", tid);
      }
      return;
    }

    const history = getMem(uid).slice(-10).map(m => ({ role: m.role, content: m.content }));
    const reply = await deepseek(query, history);
    remember(uid, "assistant", reply);
    api.sendMessage(reply, tid);
  },

  run: async function ({ api, event, args }) {
    const uid = event.senderID;
    const tid = event.threadID;
    if (args[0] === "ban" && CONFIG.OWNER_IDS.includes(uid)) {
      const target = Object.keys(event.mentions)[0];
      if (!target) return;
      updateUser(target, { banned: true });
      api.sendMessage(`✅ Đã khóa người dùng ${target}`, tid);
    } else {
      api.sendMessage("Chỉ cần nói 'zo' + câu hỏi.\nVD: zo thời tiết Hà Nội", tid);
    }
  }
};