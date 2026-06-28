const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");
const crypto = require("crypto");

module.exports.config = {
  name: "rent",
  version: "3.1.0",
  hasPermission: 0,
  credits: "Shade Lunar",
  description: "Hệ thống thuê bot bằng key, dùng được trên Mirai",
  commandCategory: "Hệ thống",
  usages: "[subcommand]",
  cooldowns: 3
};

// ========== DATA SETUP ==========
const dataDir = path.join(__dirname, "cache", "rentbot");
fs.ensureDirSync(dataDir);
const dataPath = path.join(dataDir, "rents.json");
const keyPath = path.join(dataDir, "keys.json");

let rents = fs.existsSync(dataPath) ? fs.readJsonSync(dataPath) : [];
let keys = fs.existsSync(keyPath) ? fs.readJsonSync(keyPath) : [];

const save = () => {
  fs.writeJsonSync(dataPath, rents, { spaces: 2 });
  fs.writeJsonSync(keyPath, keys, { spaces: 2 });
};

// ========== UTILS ==========
const getPrefix = (threadID) => {
  return (global.data.threadData.get(threadID) || {}).PREFIX || global.config.PREFIX;
};

const send = (api, event, msg, callback) => {
  return api.sendMessage(msg, event.threadID, callback, event.messageID);
};

// ========== LỆNH CHÍNH ==========
module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const prefix = getPrefix(threadID);
  const isAdmin = senderID == global.config.ADMINBOT[0];

  const helpMsg = `📜 Lệnh thuê bot:
────────────────────
${prefix}rent key [ngày] [số lượng] → Tạo key (admin)
${prefix}rent info → Xem thông tin nhóm
${prefix}rent check [trang] → Xem danh sách key (admin)
${prefix}rent update → Cập nhật tên nhóm (admin)
────────────────────
Nhập key thuê bot trực tiếp để kích hoạt.`;

  if (!args[0]) return send(api, event, helpMsg);

  const sub = args[0].toLowerCase();

  // ===== TẠO KEY =====
  if (sub === "key") {
    if (!isAdmin) return send(api, event, "⚠️ Chỉ admin mới được tạo key.");

    const days = parseInt(args[1]);
    const count = parseInt(args[2]);
    if (isNaN(days) || isNaN(count) || days <= 0 || count <= 0) {
      return send(api, event, "❎ Sai cú pháp. Dùng: rent key [ngày] [số lượng]");
    }

    const created = [];
    for (let i = 0; i < count; i++) {
      const key = crypto.randomBytes(8).toString("hex");
      const exp = moment().tz("Asia/Ho_Chi_Minh").add(days, "days").format("DD/MM/YYYY");
      keys.push({ key, exp, used: false, group: null, user: null, groupName: null });
      created.push(key);
    }
    save();
    return send(api, event, `✅ Đã tạo ${count} key (hết hạn sau ${days} ngày):\n${created.join("\n")}`);
  }

  // ===== THÔNG TIN NHÓM =====
  if (sub === "info") {
    const rent = rents.find(r => r.tid === threadID);
    if (!rent) return send(api, event, "❎ Nhóm này chưa kích hoạt thuê bot.");

    const now = moment().tz("Asia/Ho_Chi_Minh");
    const exp = moment(rent.exp, "DD/MM/YYYY");
    const diff = exp.diff(now, "days");
    const status = diff < 0 ? "HẾT HẠN" : `Còn ${diff} ngày`;

    return send(api, event, 
`📘 THÔNG TIN THUÊ BOT
─────────────────
🔑 Key: ${rent.key}
📆 Bắt đầu: ${rent.start}
⏳ Hết hạn: ${rent.exp}
⌚ Trạng thái: ${status}`
    );
  }

  // ===== DANH SÁCH KEY =====
  if (sub === "check") {
    if (!isAdmin) return send(api, event, "⚠️ Chỉ admin mới được dùng lệnh này.");

    const page = parseInt(args[1]) || 1;
    const limit = 10;
    const totalPages = Math.ceil(keys.length / limit);
    if (page < 1 || page > totalPages) {
      return send(api, event, `❎ Trang không hợp lệ (1-${totalPages})`);
    }

    const slice = keys.slice((page - 1) * limit, page * limit);
    const list = slice.map((k, i) => {
      const idx = (page - 1) * limit + i + 1;
      const status = k.used ? "✅ Đã dùng" : "⏳ Chưa dùng";
      const groupInfo = k.groupName ? `${k.groupName}` : (k.group || "?");
      return `${idx}. 🔑 ${k.key}\n   ${status} | Hết hạn: ${k.exp}\n   🏠 ${groupInfo} | 👤 ${k.user || "?"}`;
    }).join("\n\n");

    return api.sendMessage(
      `📋 DANH SÁCH KEY (${page}/${totalPages})\n\n${list}\n\n━━━━━━━━━━━━━━━\n📝 Reply: "del [số]" để xóa\n📝 Reply: "gia [số] [ngày]" để gia hạn`,
      threadID,
      (err, info) => {
        if (err) return;
        global.client.handleReply.push({
          name: module.exports.config.name,
          messageID: info.messageID,
          author: senderID,
          page,
          slice
        });
      },
      messageID
    );
  }

  // ===== CẬP NHẬT TÊN NHÓM =====
  if (sub === "update") {
    if (!isAdmin) return send(api, event, "⚠️ Chỉ admin mới được dùng lệnh này.");

    let updated = 0;
    for (const k of keys) {
      if (k.group && !k.groupName) {
        try {
          const info = await api.getThreadInfo(k.group);
          k.groupName = info.threadName || "Unknown";
          updated++;
          await new Promise(r => setTimeout(r, 500)); // tránh rate limit
        } catch (err) {
          console.error(`Lỗi lấy thông tin nhóm ${k.group}:`, err.message);
        }
      }
    }
    save();
    return send(api, event, `🔄 Đã cập nhật tên nhóm cho ${updated} key!`);
  }
};

// ========== HANDLE REPLY ==========
module.exports.handleReply = async function({ api, event, handleReply }) {
  const { author, slice } = handleReply;
  if (event.senderID != author) return;

  const [action, num, ...rest] = event.body.trim().split(" ");
  const index = parseInt(num) - 1;

  if (isNaN(index) || index < 0 || index >= slice.length) {
    return api.sendMessage("❎ Số thứ tự không hợp lệ.", event.threadID, event.messageID);
  }

  const key = slice[index];
  if (!key) return api.sendMessage("❎ Không tìm thấy key.", event.threadID, event.messageID);

  // Xóa key
  if (action === "del") {
    keys = keys.filter(k => k.key !== key.key);
    rents = rents.filter(r => r.key !== key.key);
    save();
    return api.sendMessage(`🗑 Đã xóa key: ${key.key}`, event.threadID, event.messageID);
  }

  // Gia hạn key
  if (action === "gia") {
    const addDays = parseInt(rest[0]);
    if (isNaN(addDays) || addDays <= 0) {
      return api.sendMessage("❎ Nhập số ngày hợp lệ. VD: gia 1 7", event.threadID, event.messageID);
    }

    const newExp = moment(key.exp, "DD/MM/YYYY").add(addDays, "days").format("DD/MM/YYYY");
    key.exp = newExp;

    // Cập nhật cả trong rents nếu key đã được dùng
    const rent = rents.find(r => r.key === key.key);
    if (rent) rent.exp = newExp;

    save();
    api.sendMessage(`✅ Đã gia hạn thêm ${addDays} ngày cho key ${key.key}\n📅 Hết hạn mới: ${newExp}`, event.threadID, event.messageID);

    // Thông báo đến nhóm đang dùng key
    if (key.group) {
      api.sendMessage(`🔔 Nhóm của bạn được gia hạn thêm ${addDays} ngày.\n📅 Hết hạn mới: ${newExp}`, key.group);
    }
    return;
  }

  return api.sendMessage("❎ Lệnh không hợp lệ. Dùng: del [số] hoặc gia [số] [ngày]", event.threadID, event.messageID);
};

// ========== HANDLE EVENT: NHẬP KEY ==========
module.exports.handleEvent = async function({ api, event }) {
  const { body, threadID, senderID } = event;
  if (!body) return;

  const msg = body.trim();

  // Tìm key (chỉ tìm key chưa dùng)
  const key = keys.find(k => k.key === msg && !k.used);
  if (!key) return;

  // Kiểm tra hết hạn
  const now = moment().tz("Asia/Ho_Chi_Minh");
  const exp = moment(key.exp, "DD/MM/YYYY");

  if (exp.isBefore(now)) {
    return api.sendMessage("❎ Key này đã hết hạn.", threadID);
  }

  // Kiểm tra nhóm đã thuê chưa
  const existingRent = rents.find(r => r.tid === threadID);
  if (existingRent) {
    return api.sendMessage("❎ Nhóm này đã kích hoạt thuê bot rồi!", threadID);
  }

  // Lấy thông tin nhóm
  let groupName = "Unknown";
  try {
    const info = await api.getThreadInfo(threadID);
    groupName = info.threadName || "Unknown";
  } catch (err) {
    console.error("Lỗi lấy thông tin nhóm:", err.message);
  }

  // Cập nhật key
  key.used = true;
  key.group = threadID;
  key.user = senderID;
  key.groupName = groupName;

  // Thêm vào danh sách thuê
  rents.push({
    tid: threadID,
    key: key.key,
    start: now.format("DD/MM/YYYY"),
    exp: key.exp
  });

  save();

  // Thông báo thành công
  await api.sendMessage(
`✅ KÍCH HOẠT THÀNH CÔNG!
━━━━━━━━━━━━━━━
🏘 Nhóm: ${groupName}
🔑 Key: ${key.key}
📅 Bắt đầu: ${now.format("DD/MM/YYYY")}
⏳ Hết hạn: ${key.exp}
━━━━━━━━━━━━━━━
Cảm ơn bạn đã thuê bot! 🎉`,
    threadID
  );

  // Gửi thông báo cho admin
  const adminID = global.config.ADMINBOT[0];
  if (adminID) {
    api.sendMessage(
`🔔 THÔNG BÁO THUÊ BOT MỚI
━━━━━━━━━━━━━━━
👤 Người thuê: ${senderID}
🏘 Nhóm: ${groupName}
📱 ThreadID: ${threadID}
🔑 Key: ${key.key}
📅 Hết hạn: ${key.exp}`,
      adminID
    );
  }
};