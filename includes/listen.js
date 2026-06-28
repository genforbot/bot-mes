// listen.js - Phiên bản tối ưu & đẹp mắt

module.exports = function ({ api, models }) {
  const fs = require("fs");
  const path = require("path");
  const moment = require("moment-timezone");
  const logger = require("../utils/log.js");

  const Users = require("./controllers/users")({ models, api });
  const Threads = require("./controllers/threads")({ models, api });
  const Currencies = require("./controllers/currencies")({ models });

  // ═══════════════════════════════════════════════════════
  // 🔔 THÔNG BÁO MỖI PHÚT
  // ═══════════════════════════════════════════════════════
  setInterval(() => {
    if (global.config.NOTIFICATION) {
      try { 
        require("./handle/handleNotification.js")({ api }); 
      } catch (e) { 
        console.error(e); 
      }
    }
  }, 1000 * 60);

  // ═══════════════════════════════════════════════════════
  // 📊 KIỂM TRA TƯƠNG TÁC HÀNG NGÀY
  // ═══════════════════════════════════════════════════════
  const checkttDataPath = path.join(process.cwd(), "modules", "commands", "tuongtac", "checktt");
  let day = moment.tz("Asia/Ho_Chi_Minh").day();

  setInterval(async () => {
    const day_now = moment.tz("Asia/Ho_Chi_Minh").day();
    const ADMINIDs = [...(global.config.NDH || []), ...(global.config.ADMINBOT || [])];

    if (day === day_now) return;
    day = day_now;

    let checkttData = [];
    try {
      if (fs.existsSync(checkttDataPath)) {
        checkttData = fs.readdirSync(checkttDataPath).filter(file => file.endsWith(".json"));
      }
    } catch (e) {
      console.warn("⚠️ checktt folder not found:", checkttDataPath);
    }

    checkttData = checkttData.filter(file => {
      const threadID = file.replace('.json', '');
      return ADMINIDs.includes(threadID) || global.data.allThreadID.includes(threadID);
    });

    if (checkttData.length === 0) {
      global.client.sending_top = false;
      return;
    }

    console.log('📊 Bắt đầu kiểm tra tương tác ngày mới');

    for (const checkttFile of checkttData) {
      const filePath = path.join(checkttDataPath, checkttFile);
      let checktt;

      try {
        checktt = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (e) {
        console.error("❌ Invalid checktt file:", filePath);
        continue;
      }

      const threadID = checkttFile.replace('.json', '');

      // 📅 TOP NGÀY
      let storageDay = [];
      for (const item of (checktt.day || [])) {
        const userName = await Users.getNameUser(item.id) || 'Không tìm thấy';
        storageDay.push({ ...item, name: userName });
      }
      storageDay.sort((a, b) => b.count - a.count);

      if (storageDay.length > 0) {
        let dayMsg = '╭─「 𝐓𝐎𝐏 𝐓𝐔̛𝐎̛𝐍𝐆 𝐓𝐀́𝐂 𝐍𝐆𝐀̀𝐘 」─╮\n';
        dayMsg += storageDay.slice(0, 10).map((item, i) => {
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '▪️';
          return `${medal} ${item.name} ─ ${item.count} tin nhắn`;
        }).join('\n');
        dayMsg += '\n╰────────────────────╯';
        api.sendMessage(dayMsg, threadID, err => err && console.log(err));
      }

      // Reset count ngày
      (checktt.day || []).forEach(e => e.count = 0);
      checktt.time = day_now;

      // 📅 TOP TUẦN (nếu là thứ 2)
      if (day_now === 1) {
        let storageWeek = [];
        for (const item of (checktt.week || [])) {
          const userName = await Users.getNameUser(item.id) || 'Không tìm thấy';
          storageWeek.push({ ...item, name: userName });
        }
        storageWeek.sort((a, b) => b.count - a.count);

        if (storageWeek.length > 0) {
          let weekMsg = '╭─「 𝐓𝐎𝐏 𝐓𝐔̛𝐎̛𝐍𝐆 𝐓𝐀́𝐂 𝐓𝐔𝐀̂̀𝐍 」─╮\n';
          weekMsg += storageWeek.slice(0, 10).map((item, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '▪️';
            return `${medal} ${item.name} ─ ${item.count} tin nhắn`;
          }).join('\n');
          weekMsg += '\n╰────────────────────╯';
          api.sendMessage(weekMsg, threadID, err => err && console.log(err));
        }

        (checktt.week || []).forEach(e => e.count = 0);
      }

      try { 
        fs.writeFileSync(filePath, JSON.stringify(checktt, null, 4)); 
      } catch (e) { 
        console.error(e); 
      }
    }

    global.client.sending_top = false;
  }, 1000 * 10);

  // ═══════════════════════════════════════════════════════
  // 📦 LOAD DỮ LIỆU KHỞI TẠO
  // ═══════════════════════════════════════════════════════
  (async function () {
    try {
      logger(global.getText('listen', 'startLoadEnvironment'), '📦 DỮ LIỆU');

      const [threads, users, currencies] = await Promise.all([
        Threads.getAll(),
        Users.getAll(['userID', 'name', 'data']),
        Currencies.getAll(['userID'])
      ]);

      // Load Threads
      for (const data of threads) {
        const idThread = String(data.threadID);
        if (!global.data.allThreadID.includes(idThread)) 
          global.data.allThreadID.push(idThread);

        global.data.threadData.set(idThread, data?.data || {});
        global.data.threadInfo.set(idThread, data?.threadInfo || {});

        if (data?.data?.banned) {
          global.data.threadBanned.set(idThread, { 
            reason: data.data.reason || '', 
            dateAdded: data.data.dateAdded || '' 
          });
        }

        if (data?.data?.commandBanned?.length) {
          global.data.commandBanned.set(idThread, data.data.commandBanned);
        }

        if (data?.data?.NSFW && !global.data.threadAllowNSFW.includes(idThread)) {
          global.data.threadAllowNSFW.push(idThread);
        }
      }
      logger.loader(`✅ Đã tải ${threads.length} nhóm`);

      // Load Users
      for (const dataU of users) {
        const idUsers = String(dataU.userID);
        if (!global.data.allUserID.includes(idUsers)) 
          global.data.allUserID.push(idUsers);

        if (dataU.name?.length) 
          global.data.userName.set(idUsers, dataU.name);

        if (dataU.data?.banned === 1) {
          global.data.userBanned.set(idUsers, { 
            reason: dataU.data.reason || '', 
            dateAdded: dataU.data.dateAdded || '' 
          });
        }

        if (dataU.data?.commandBanned?.length) {
          global.data.commandBanned.set(idUsers, dataU.data.commandBanned);
        }
      }
      logger.loader(`✅ Đã tải ${users.length} người dùng`);

      // Load Currencies
      for (const dataC of currencies) {
        const idC = String(dataC.userID);
        if (!global.data.allCurrenciesID.includes(idC)) 
          global.data.allCurrenciesID.push(idC);
      }
      logger.loader(`✅ Đã tải ${currencies.length} tài khoản`);

      logger(global.getText('listen', 'successLoadEnvironment'), '✅ KHỞI TẠO HOÀN TẤT');

    } catch (error) {
      logger.loader(global.getText('listen', 'failLoadEnvironment', error), '❌ LỖI');
    }
  })();

  // Hiển thị thông tin bot
  const botName = global.config.BOTNAME || "RAN BOT";
  const prefix = global.config.PREFIX;
  logger(`[ ${prefix} ] • ${botName}`, "🤖 BOT INFO");

  // ═══════════════════════════════════════════════════════
  // 🔧 LOAD HANDLERS
  // ═══════════════════════════════════════════════════════
  const handleCommand = require("./handle/handleCommand")({ api, models, Users, Threads, Currencies });
  const handleCommandEvent = require("./handle/handleCommandEvent")({ api, models, Users, Threads, Currencies });
  const handleReply = require("./handle/handleReply")({ api, models, Users, Threads, Currencies });
  const handleReaction = require("./handle/handleReaction")({ api, models, Users, Threads, Currencies });
  const handleRefresh = require("./handle/handleRefresh")({ api, Threads, Users, Currencies, models });
  const handleEvent = require("./handle/handleEvent")({ api, models, Users, Threads, Currencies });
  const handleCreateDatabase = require("./handle/handleCreateDatabase")({ api, Threads, Users, Currencies, models });

  // ═══════════════════════════════════════════════════════
  // 🛡️ KIỂM TRA THUÊ BOT (CẢI TIẾN)
  // ═══════════════════════════════════════════════════════
  async function checkRentBot(event, api, prefix) {
    try {
      // Bỏ qua nếu là lệnh callad hoặc admin
      const isCallAd = (event.body || "").trim() === `${prefix}callad`;
      const isAdmin = (global.config.ADMINBOT || []).includes(event.senderID);
      const isBot = event.senderID === api.getCurrentUserID();

      if (isBot || isAdmin || isCallAd) return;

      // Chỉ check lệnh có prefix
      if (!(event.body || "").startsWith(prefix)) return;

      const rentFilePath = path.join(__dirname, "../modules/commands/cache/rentbot/rents.json");

      let rentList = [];
      try {
        if (fs.existsSync(rentFilePath)) {
          rentList = JSON.parse(fs.readFileSync(rentFilePath, 'utf8')) || [];
        }
      } catch (err) {
        rentList = [];
      }

      // Lọc theo thread hiện tại
      const threadRecords = rentList.filter(r => String(r.tid) === String(event.threadID));

      // Chưa thuê bot
      if (threadRecords.length === 0) {
        const adminID = (global.config.ADMINBOT && global.config.ADMINBOT[0]) || null;
        return api.shareContact(
          `╭─「 𝐓𝐇𝐔𝐄̂ 𝐁𝐎𝐓 」─╮\n` +
          `│\n` +
          `│ ❌ Nhóm chưa kích hoạt bot\n` +
          `│\n` +
          `│ 📝 Gõ "thuebot" để xem bảng giá\n` +
          `│ 💰 Thuê ngay để sử dụng bot\n` +
          `│\n` +
          `╰────────────────╯`,
          adminID,
          event.threadID
        );
      }

      // Lấy record mới nhất (hết hạn muộn nhất)
      const now = Date.now();
      const validRecords = threadRecords
        .map(r => {
          const expMs = moment.tz(r.exp, "DD/MM/YYYY", "Asia/Ho_Chi_Minh").endOf("day").valueOf();
          return { ...r, expMs };
        })
        .sort((a, b) => b.expMs - a.expMs);

      const latest = validRecords[0];

      // Hết hạn
      if (latest.expMs <= now) {
        const adminID = (global.config.ADMINBOT && global.config.ADMINBOT[0]) || null;
        return api.shareContact(
          `╭─「 𝐓𝐇𝐔𝐄̂ 𝐁𝐎𝐓 」─╮\n` +
          `│\n` +
          `│ ⏰ Bot đã hết hạn sử dụng\n` +
          `│ 📅 Hạn cuối: ${latest.exp}\n` +
          `│\n` +
          `│ 🔄 Gõ "thuebot" để gia hạn\n` +
          `│ 💰 Giá chỉ từ 2,000đ/ngày\n` +
          `│\n` +
          `╰────────────────╯`,
          adminID,
          event.threadID
        );
      }

      // Auto clean record hết hạn
      const activeRecords = rentList.filter(r => {
        const expMs = moment.tz(r.exp, "DD/MM/YYYY", "Asia/Ho_Chi_Minh").endOf("day").valueOf();
        return expMs > Date.now();
      });

      if (activeRecords.length !== rentList.length) {
        fs.writeFileSync(rentFilePath, JSON.stringify(activeRecords, null, 2), 'utf8');
        console.log("🧹 Auto clean: Đã xoá record thuê bot hết hạn!");
      }

    } catch (e) {
      console.error("❌ Lỗi checkRentBot:", e);
    }
  }

  // ═══════════════════════════════════════════════════════
  // 🚀 MAIN EVENT HANDLER
  // ═══════════════════════════════════════════════════════
  return async (event) => {
    try {
      const threadData = global.data.threadData.get(event.threadID) || {};
      const prefix = threadData.PREFIX || global.config.PREFIX;

      await checkRentBot(event, api, prefix);

      await Promise.all([
        handleCreateDatabase({ event }),
        handleCommand({ event }),
        handleReply({ event }),
        handleCommandEvent({ event }),
        handleReaction({ event }),
        handleRefresh({ event }),
        handleEvent({ event })
      ]);

    } catch (err) {
      console.error("❌ Lỗi xử lý event:", err);
    }
  };
};