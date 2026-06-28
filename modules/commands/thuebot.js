// ==== FULL REWORKED THUEBOT FIXED (KHÔNG CẦN ND ZALOPAY) ====

const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");
const crypto = require("crypto");

// ====================== CONFIG GIÁ =============================
module.exports.config = {
  name: "thuebot",
  version: "5.4.0",
  hasPermission: 0,
  credits: "genfor",
  description: "Thuê bot tự động",
  commandCategory: "Hệ thống",
  cooldowns: 5
};

// Giá thuê BOT THƯỜNG
const RENT_BOT = [
  { id: 1, days: 1, price: 2000 },
  { id: 2, days: 3, price: 5000 },
  { id: 3, days: 10, price: 15000 },
  { id: 4, days: 30, price: 30000 }
];

// Giá thuê BOT + ADMIN (VIP)
const RENT_BOT_ADMIN = [
  { id: 1, days: 1, price: 5000 },
  { id: 2, days: 3, price: 10000 },
  { id: 3, days: 10, price: 25000 },
  { id: 4, days: 30, price: 60000 }
];

const API_URL_GTF = "https://sieuthiweb.site/api.php";
const API_URL_ZALOPAY = "https://sieuthiweb.site/historyapizalopayv2/620067d1a09573b448cc118002abc747";

const ACCOUNT_INFO = `Tài khoản: shadelunar\nChủ TK: shadelunar`;

const ADMIN_ID = global.config.ADMINBOT?.[0] || null;
const ADMIN_BOX_ID = "26332683253015873";

// ====================== FILE LƯU =============================
const baseDir = path.join(__dirname, "cache", "rentbot");
fs.ensureDirSync(baseDir);
const rentsPath = path.join(baseDir, "rents.json");
const pendingPath = path.join(baseDir, "pending.json");

let rents = fs.existsSync(rentsPath) ? fs.readJsonSync(rentsPath) : [];
let pending = fs.existsSync(pendingPath) ? fs.readJsonSync(pendingPath) : [];

function save() {
  fs.writeJsonSync(rentsPath, rents, { spaces: 2 });
  fs.writeJsonSync(pendingPath, pending, { spaces: 2 });
}

// ====================== REPLY =============================
function sendReply(api, event, message, callback) {
  api.sendMessage(message, event.threadID, callback, event.messageID);
}

// ====================== CHECK PAYMENT GTF (CẦN MD5) =============================
async function checkPaymentGTF(senderID) {
  try {
    const res = await axios.get(API_URL_GTF, {
      headers: { Accept: "application/json" },
      timeout: 15000
    });

    const list = res.data?.data || [];

    const md5Code = crypto
      .createHash("md5")
      .update(String(senderID) + "thuebot")
      .digest("hex");

    const found = list.find(item => {
      const msg = (item.message || "").toLowerCase().replace(/\s+/g, "");
      return msg.includes(md5Code);
    });

    if (!found) return { ok: false };
    return { ok: true, order: found };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// ====================== HÀM TRÍCH XUẤT TÊN TỪ DESCRIPTION ZALOPAY =============================
function extractNameFromDescription(description) {
  if (!description) return "";

  // Các mẫu pattern để lấy tên, ưu tiên lấy tên ở cuối description
  const patterns = [
    // "Nhận tiền từ DUONG THI HOAI LINH"
    /(?:Nhận tiền từ|từ|from)\s+([A-ZÀ-Ỹ][A-ZÀ-Ỹ\s]*[A-ZÀ-Ỹ])/i,

    // Lấy tên ở cuối sau dấu gạch ngang: "chuyen tien - NGUYEN VAN A"
    /[-–—|]\s*([A-ZÀ-Ỹ][a-zà-ỹ]*(?:\s+[A-ZÀ-Ỹ][a-zà-ỹ]*){1,4})$/i,

    // Lấy 2-4 từ cuối nếu là chữ hoa (tên người thường viết hoa)
    /([A-ZÀ-Ỹ][a-zà-ỹ]*(?:\s+[A-ZÀ-Ỹ][a-zà-ỹ]*){1,3})$/,

    // Fallback: lấy phần cuối sau khoảng trắng cuối cùng
    /\s+([^\s]+(?:\s+[^\s]+){0,2})$/,
  ];

  for (const pattern of patterns) {
    const match = description.match(pattern);
    if (match && match[1]) {
      let name = match[1].trim();

      // Loại bỏ các từ khóa không phải tên
      const invalidWords = /(chuyển|tiền|zalopay|dùng|thanh toán|đơn hàng|don hang|vao|luc|ngày|tháng|qua|bằng|chuyen|tien)/i;
      if (name.match(invalidWords) && name.split(/\s+/).length <= 2) {
        continue;
      }

      // Loại bỏ số điện thoại hoặc mã giao dịch
      name = name.replace(/\s*[-–—|]\s*\d+$/, "");
      name = name.replace(/\s*\d{8,}$/, "");
      name = name.replace(/\s*\d{4,}.*$/, "");

      // Chỉ lấy nếu tên dài hơn 2 ký tự và không toàn số
      if (name.length > 2 && !/^\d+$/.test(name)) {
        return name.trim();
      }
    }
  }

  return "";
}

// ====================== CHECK PAYMENT ZALOPAY (KHÔNG CẦN NỘI DUNG) =============================
async function checkPaymentZaloPay(senderID, expectedAmount, accountName) {
  try {
    const res = await axios.get(API_URL_ZALOPAY, {
      headers: { Accept: "application/json" },
      timeout: 15000
    });

    const transactions = res.data?.transactions || [];

    // Chỉ lấy giao dịch loại IN (nhận tiền)
    const inTransactions = transactions.filter(item => item.type === "IN");

    if (inTransactions.length === 0) {
      return { ok: false };
    }

    // Chuẩn hóa tên tài khoản để so sánh (bỏ dấu, viết thường, xóa khoảng trắng)
    const normalizeName = (name) => {
      if (!name) return "";
      const str = name.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "d")
        .replace(/\s+/g, "")
        .trim();
      return str;
    };

    const searchName = normalizeName(accountName);

    // Tìm giao dịch có amount khớp
    const found = inTransactions.find(item => {
      const itemAmount = parseInt(item.amount) || 0;
      if (itemAmount !== expectedAmount) return false;

      const itemDesc = item.description || "";
      const extractedName = extractNameFromDescription(itemDesc);
      const normalizedExtractedName = normalizeName(extractedName);

      // Log để debug
      console.log(`[DEBUG] Description: ${itemDesc}`);
      console.log(`[DEBUG] Extracted: ${extractedName} -> Normalized: ${normalizedExtractedName}`);
      console.log(`[DEBUG] Search: ${searchName}`);

      // So sánh tên
      return normalizedExtractedName.includes(searchName) || 
             searchName.includes(normalizedExtractedName) ||
             (normalizedExtractedName.length > 0 && searchName.length > 0 && 
              normalizedExtractedName === searchName);
    });

    if (!found) return { ok: false };

    return { 
      ok: true, 
      order: {
        order_code: found.transactionID,
        pay_amount: parseInt(found.amount),
        description: found.description,
        created_at: found.transactionDate
      }
    };
  } catch (err) {
    console.error("[ZaloPay Error]", err);
    return { ok: false, error: err.message };
  }
}

// ====================== CỘNG NGÀY =============================
function addDays(tid, days) {
  const now = moment().tz("Asia/Ho_Chi_Minh");
  const found = rents.find(r => r.tid === tid);
  if (found) {
    const curEnd = moment(found.exp, "DD/MM/YYYY");
    const base = curEnd.isAfter(now) ? curEnd : now;
    found.exp = base.add(days, "days").format("DD/MM/YYYY");
    found.total = (found.total || 0) + days;
  } else {
    rents.push({
      tid,
      start: now.format("DD/MM/YYYY"),
      exp: now.add(days, "days").format("DD/MM/YYYY"),
      total: days
    });
  }
  save();
}

// ====================== MENU =============================
function showMenu() {
  return "📋 BẢNG GIÁ THUÊ BOT\n\n" +
         "🔰 GÓI THƯỜNG (Chỉ bot)\n" +
         "1. 1 ngày - 2,000đ\n" +
         "2. 3 ngày - 5,000đ\n" +
         "3. 10 ngày - 15,000đ\n" +
         "4. 30 ngày - 30,000đ\n\n" +
         "👑 GÓI VIP (Bot + Admin)\n" +
         "5. 1 ngày - 5,000đ\n" +
         "6. 3 ngày - 10,000đ\n" +
         "7. 10 ngày - 25,000đ\n" +
         "8. 30 ngày - 60,000đ\n\n" +
         "Reply số (1-8) để chọn gói.";
}

// ====================== COMMAND =============================
module.exports.run = async function ({ api, event }) {
  return api.sendMessage(showMenu(), event.threadID, (err, info) => {
    global.client.handleReply.push({
      name: module.exports.config.name,
      messageID: info.messageID,
      author: event.senderID,
      step: "choosePackage"
    });
  });
};

// ====================== HANDLE REPLY =============================
module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (event.senderID !== handleReply.author) return;

  const text = event.body.trim();

  // ======= B1: chọn gói =======
  if (handleReply.step === "choosePackage") {
    const choice = parseInt(text);

    let pkg = null;
    let isAdmin = false;

    if (choice >= 1 && choice <= 4) {
      pkg = RENT_BOT.find(p => p.id === choice);
      isAdmin = false;
    } else if (choice >= 5 && choice <= 8) {
      pkg = RENT_BOT_ADMIN.find(p => p.id === choice - 4);
      isAdmin = true;
    }

    if (!pkg) return sendReply(api, event, "❎ Gói không hợp lệ. Vui lòng chọn từ 1-8.");

    // Lưu thông tin tạm thời
    const tempData = {
      tid: event.threadID,
      senderID: event.senderID,
      days: pkg.days,
      price: pkg.price,
      isAdmin: isAdmin,
      created: moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
    };

    if (!global.tempRentData) global.tempRentData = {};
    global.tempRentData[event.senderID] = tempData;

    const msg = `✅ Bạn đã chọn gói: ${pkg.days} ngày - ${pkg.price.toLocaleString()}đ\n\n` +
                `💳 Vui lòng chọn phương thức thanh toán:\n` +
                `1. 💚 Thanh toán qua ZaloPay (KHÔNG cần nhập nội dung)\n` +
                `2. 🏦 Thanh toán qua Gạch Thẻ Fast - GTF (CẦN nhập mã nội dung)\n\n` +
                `Reply số (1-2) để chọn.`;

    return sendReply(api, event, msg, (err, info) => {
      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: event.senderID,
        step: "choosePayment"
      });
    });
  }

  // ======= B2: chọn phương thức thanh toán =======
  if (handleReply.step === "choosePayment") {
    const choice = parseInt(text);
    if (![1, 2].includes(choice)) 
      return sendReply(api, event, "❎ Vui lòng chọn 1 (ZaloPay) hoặc 2 (GTF)");

    const tempData = global.tempRentData?.[event.senderID];
    if (!tempData) return sendReply(api, event, "❎ Có lỗi xảy ra, vui lòng thử lại từ đầu.");

    // MD5 cho GTF
    const md5Code = crypto
      .createHash("md5")
      .update(String(event.senderID) + "thuebot")
      .digest("hex");

    if (choice === 1) {
      // ========== ZALOPAY - KHÔNG CẦN NỘI DUNG ==========
      pending.push({
        ...tempData,
        paymentMethod: "zalopay",
        md5Code: null,
        step: "waitingForBankName"
      });
      save();

      const msg = `💚 THANH TOÁN ZALOPAY\n\n` +
                  `💰 Số tiền cần chuyển: ${tempData.price.toLocaleString()}đ\n` +
                  `🏦 Chủ tài khoản: TRUONG THI VU\n` +
                  `📝 LƯU Ý QUAN TRỌNG: KHÔNG CẦN NHẬP NỘI DUNG CHUYỂN KHOẢN\n\n` +
                  `🖼 QR code thanh toán ở bên dưới:\n` +
                  `⏳ Sau khi chuyển, nhắn: "thuebot check" để kiểm tra\n\n` +
                  `👉 Vui lòng REPLY tin nhắn này với TÊN HIỂN THỊ ZALO của bạn (tên khi chuyển tiền)\n` +
                  `📌 Ví dụ: DUONG THI HOAI LINH hoặc Nguyễn Văn A`;

      api.sendMessage({
        body: msg,
        attachment: fs.createReadStream(path.join(__dirname, "zlpqr.png"))
      }, event.threadID, (err, info) => {
        if (err) console.error(err);

        global.client.handleReply.push({
          name: module.exports.config.name,
          messageID: info.messageID,
          author: event.senderID,
          step: "inputBankName",
          tempData: tempData
        });
      }, event.messageID);

    } else {
      // ========== GTF - CẦN NHẬP MÃ NỘI DUNG ==========
      pending.push({
        ...tempData,
        paymentMethod: "gtf",
        md5Code: md5Code,
        step: "waitingForPayment"
      });
      save();

      const msg = `🏦 THANH TOÁN GẠCH THẺ FAST (GTF)\n\n` +
                  `${ACCOUNT_INFO}\n` +
                  `💰 Số tiền: ${tempData.price.toLocaleString()}đ\n` +
                  `📝 NỘI DUNG CHUYỂN KHOẢN (BẮT BUỘC): ${md5Code}\n\n` +
                  `⏳ Sau khi chuyển, nhắn: "thuebot check" để kiểm tra\n\n` +
                  `⚠️ LƯU Ý: Phải nhập CHÍNH XÁC nội dung trên, nếu sai sẽ không nhận được!`;

      sendReply(api, event, msg);
    }

    delete global.tempRentData[event.senderID];
  }

  // ======= B3: Nhập tên tài khoản ZaloPay (CHỈ ZALOPAY MỚI CẦN) =======
  if (handleReply.step === "inputBankName") {
    const bankName = event.body.trim();
    if (bankName.length < 3) {
      return sendReply(api, event, "❎ Tên tài khoản không hợp lệ. Vui lòng nhập lại tên đầy đủ (ví dụ: DUONG THI HOAI LINH):");
    }

    // Cập nhật pending với tên tài khoản
    const pendingIndex = pending.findIndex(p => p.senderID === event.senderID && p.paymentMethod === "zalopay");
    if (pendingIndex !== -1) {
      pending[pendingIndex].bankAccountName = bankName.toUpperCase();
      pending[pendingIndex].step = "waitingForPayment";
      save();
    }

    sendReply(api, event, `✅ Đã ghi nhận tên chủ tài khoản: ${bankName.toUpperCase()}\n\n💚 Vui lòng chuyển khoản ${pending[pendingIndex]?.price?.toLocaleString()}đ qua ZaloPay (KHÔNG cần nhập nội dung)\nSau đó nhắn "thuebot check" để kiểm tra.`);
  }
};

// ====================== AUTO NO PREFIX =============================
module.exports.handleEvent = async function ({ api, event }) {
  if (!event.body) return;
  const body = event.body.toLowerCase().trim();

  // mở menu - không cần prefix
  if (body === "thuebot" || body === "thuê bot") {
    return api.sendMessage(showMenu(), event.threadID, (err, info) => {
      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: event.senderID,
        step: "choosePackage"
      });
    });
  }

  // kiểm tra thanh toán - không cần prefix
  if (body === "thuebot check" || body === "thuê bot check") {
    const found = pending.find(p => p.senderID === event.senderID);
    if (!found)
      return sendReply(api, event, "❎ Bạn không có đơn chờ thanh toán nào.\n👉 Gõ 'thuebot' để tạo đơn mới.");

    sendReply(api, event, "⏳ Đang kiểm tra giao dịch... Vui lòng chờ...");
    await new Promise(r => setTimeout(r, 4000));

    let chk;
    if (found.paymentMethod === "zalopay") {
      // ZALOPAY - KHÔNG CẦN NỘI DUNG, chỉ cần tên
      if (!found.bankAccountName) {
        return sendReply(api, event, "❎ Vui lòng nhập tên Zalo của bạn trước khi check.\n👉 Reply 'thuebot' để tạo lại đơn.");
      }
      chk = await checkPaymentZaloPay(found.senderID, found.price, found.bankAccountName);
    } else {
      // GTF - CẦN MD5
      chk = await checkPaymentGTF(found.senderID);
    }

    if (!chk.ok) {
      let msg = "⚠️ Chưa thấy giao dịch. Hãy thử lại sau 30 giây.\n\n";
      if (found.paymentMethod === "zalopay") {
        msg += "💡 HƯỚNG DẪN ZALOPAY:\n";
        msg += "- Kiểm tra lại lịch sử giao dịch ZaloPay của bạn\n";
        msg += "- Tên tài khoản phải NHẬP ĐÚNG như hiển thị trên Zalo\n";
        msg += "- Viết HOA không dấu (VD: DUONG THI HOAI LINH)\n";
        msg += "- Sau khi chuyển, chờ 1-2 phút rồi check lại\n";
        msg += "👉 Reply tin nhắn này để nhập lại tên tài khoản.";
      } else {
        msg += "💡 HƯỚNG DẪN GTF:\n";
        msg += "- Kiểm tra lại nội dung chuyển khoản\n";
        msg += `- Cần nhập CHÍNH XÁC mã: ${found.md5Code}\n`;
        msg += "- Chuyển đúng số tiền và đúng tài khoản shadelunar";
      }
      return sendReply(api, event, msg, (err, info) => {
        if (found.paymentMethod === "zalopay") {
          global.client.handleReply.push({
            name: module.exports.config.name,
            messageID: info.messageID,
            author: event.senderID,
            step: "inputBankName"
          });
        }
      });
    }

    const pay = chk.order;
    const amount = Number(pay.pay_amount);

    if (amount < found.price) {
      let msg = `⚠️ Số tiền không khớp\nĐã nhận: ${amount.toLocaleString()}đ\nCần: ${found.price.toLocaleString()}đ\n`;
      if (found.paymentMethod === "zalopay" && amount > found.price) {
        msg += `💰 Bạn đã chuyển thừa ${(amount - found.price).toLocaleString()}đ. Vui lòng liên hệ admin để được hỗ trợ.`;
      }
      return sendReply(api, event, msg);
    }

    // Thanh toán thành công
    addDays(found.tid, found.days);
    pending = pending.filter(p => p.senderID !== event.senderID);
    save();

    sendReply(api, event, `✅ THANH TOÁN THÀNH CÔNG!\n\n📅 Đã kích hoạt thêm ${found.days} ngày cho nhóm!\n👑 Gói VIP: ${found.isAdmin ? "CÓ (Bot + Admin)" : "KHÔNG"}\n\nCảm ơn bạn đã sử dụng dịch vụ!`);

    // ĐỔI BIỆT DANH BOT KHI THUÊ THÀNH CÔNG
    try {
      const expData = rents.find(r => r.tid === found.tid);
      const expDate = expData?.exp || "Không rõ";
      const botNickname = `[ ${global.config.PREFIX} ] • ${global.config.BOTNAME || "Bot"} | HSD: ${expDate}`;

      await api.changeNickname(
        botNickname,
        found.tid,
        api.getCurrentUserID()
      );
    } catch (err) {
      console.error("Lỗi đổi biệt danh:", err);
    }

    // THÔNG BÁO RIÊNG ADMIN
    if (ADMIN_ID) {
      let adminMsg = `[💰 PAYMENT SUCCESS - THUÊ BOT]\n\n` +
                     `👤 Người thuê: ${found.senderID}\n` +
                     `💳 Phương thức: ${found.paymentMethod === "zalopay" ? "ZaloPay (không cần ND)" : "GTF (có ND)"}\n`;
      if (found.paymentMethod === "zalopay") {
        adminMsg += `🏦 Tên Zalo: ${found.bankAccountName}\n`;
      } else {
        adminMsg += `🔑 Mã MD5: ${found.md5Code}\n`;
      }
      adminMsg += `💰 Số tiền: ${amount.toLocaleString()}đ\n` +
                  `📅 Gói: ${found.days} ngày\n` +
                  `👑 VIP: ${found.isAdmin ? "CÓ" : "KHÔNG"}\n` +
                  `📌 Box ID: ${found.tid}\n` +
                  `⏰ Thời gian: ${moment().tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm:ss")}`;

      api.sendMessage(adminMsg, ADMIN_ID);
    }

    // THÔNG BÁO VỀ BOX ADMIN
    if (ADMIN_BOX_ID) {
      let boxMsg = `📢 THÔNG BÁO THUÊ BOT MỚI!\n\n` +
                   `👤 Người thuê: ${found.senderID}\n` +
                   `💰 Số tiền: ${amount.toLocaleString()}đ\n` +
                   `💳 Phương thức: ${found.paymentMethod === "zalopay" ? "ZaloPay" : "GTF"}\n` +
                   `🧭 Box ID: ${found.tid}\n` +
                   `📅 Gói: ${found.days} ngày\n` +
                   `👑 VIP: ${found.isAdmin ? "CÓ (Bot + Admin)" : "KHÔNG"}`;

      if (found.paymentMethod === "zalopay") {
        boxMsg += `\n👤 Tên Zalo: ${found.bankAccountName}`;
      }

      api.sendMessage(boxMsg, ADMIN_BOX_ID);
    }
  }
};