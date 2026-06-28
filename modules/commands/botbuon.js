// ====================== ZETA TRADER BOT - SERVICE MODULE ======================
// Made for Alpha - Zeta Realm
// Bán dịch vụ: Tạo Shop Game, Tạo Web Buff MXH, Tạo Web CheckScam
// Giá: 100.000 VNĐ / dịch vụ
// Admin: Trần Minh Hoàng
// Bot: Shade Lunar

const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const moment = require("moment-timezone");
const crypto = require("crypto");

// ====================== CONFIG ======================
module.exports.config = {
  name: "botbuon",
  version: "1.0.0",
  hasPermission: 0,
  credits: "Shade Lunar",
  description: "Bán dịch vụ tạo website: Shop Game, Buff MXH, CheckScam",
  commandCategory: "Hệ thống",
  cooldowns: 5
};

// DeepSeek API config
const DEEPSEEK_API_KEY = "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"; // Thay bằng key thật
const DEEPSEEK_MODEL = "deepseek/deepseek-v3.2-speciale";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Dịch vụ
const SERVICES = [
  {
    id: 1,
    key: "shop_game",
    name: "🏪 Tạo Shop Game",
    description: "Web bán gamepass, nick game, vật phẩm tự động",
    price: 100000,
    features: [
      "Quản lý sản phẩm",
      "Thanh toán tự động",
      "Giao hàng tự động",
      "Admin panel",
      "Hỗ trợ nhiều game"
    ]
  },
  {
    id: 2,
    key: "buff_mxh",
    name: "📈 Tạo Web Buff MXH",
    description: "Web buff like, follow, view tự động",
    price: 100000,
    features: [
      "Buff TikTok",
      "Buff Facebook",
      "Buff Instagram",
      "Buff YouTube",
      "API tự động"
    ]
  },
  {
    id: 3,
    key: "checkscam",
    name: "🔍 Tạo Web CheckScam",
    description: "Web kiểm tra scam tài khoản, giao dịch",
    price: 100000,
    features: [
      "Check tài khoản ngân hàng",
      "Check số điện thoại",
      "Check link lừa đảo",
      "Báo cáo scam",
      "Cộng đồng cảnh báo"
    ]
  }
];

// Admin config
const ADMIN_ID = "61585754590890"; // Thay bằng ID admin thật
const ADMIN_NAME = "Trần Minh Hoàng";
const BOT_NAME = "Shade Lunar";

// Thanh toán
const BANK_ACCOUNT = "TRUONG THI VU";
const BANK_NUMBER = "0977284114";
const BANK_NAME = "ZALOPAY";
const QR_IMAGE_PATH = path.join(__dirname, "zlpqr.png"); // QR code thanh toán

// File lưu trữ
const baseDir = path.join(__dirname, "cache", "zetaservice");
fs.ensureDirSync(baseDir);
const ordersPath = path.join(baseDir, "orders.json");
const pendingPath = path.join(baseDir, "pending.json");

let orders = fs.existsSync(ordersPath) ? fs.readJsonSync(ordersPath) : [];
let pending = fs.existsSync(pendingPath) ? fs.readJsonSync(pendingPath) : [];

function save() {
  fs.writeJsonSync(ordersPath, orders, { spaces: 2 });
  fs.writeJsonSync(pendingPath, pending, { spaces: 2 });
}

// ====================== HÀM TIỆN ÍCH ======================
function generateOrderCode() {
  const date = moment().format("YYMMDD");
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ZETA-${date}-${random}`;
}

function sendReply(api, event, message, callback) {
  api.sendMessage(message, event.threadID, callback, event.messageID);
}

// ====================== DEEPSEEK AI ======================
async function callDeepSeek(userMessage, context = {}) {
  if (!DEEPSEEK_API_KEY || DEEPSEEK_API_KEY === "your-openrouter-api-key-here") {
    return fallbackResponse(userMessage);
  }

  const systemPrompt = `Bạn là ${BOT_NAME}, trợ lý bán hàng của admin ${ADMIN_NAME}. 
Bạn là dân buôn chuyên nghiệp, thân thiện, vui tính. 
Nhiệm vụ: tư vấn và bán dịch vụ tạo website với giá 100.000 VNĐ/dịch vụ.

Các dịch vụ:
1. Tạo Shop Game - Web bán gamepass, nick game
2. Tạo Web Buff MXH - Web buff like, follow, view
3. Tạo Web CheckScam - Web kiểm tra scam

Hãy trả lời ngắn gọn, nhiệt tình, kèm emoji.`;

  try {
    const response = await axios.post(
      OPENROUTER_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.8,
        max_tokens: 1024
      },
      {
        headers: {
          "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 20000
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("DeepSeek error:", error.message);
    return fallbackResponse(userMessage);
  }
}

function fallbackResponse(message) {
  const msg = message.toLowerCase();

  if (msg.includes("shop") || msg.includes("game")) {
    return `🏪 DỊCH VỤ TẠO SHOP GAME\n\n` +
           `💰 Giá: 100.000đ\n\n` +
           `✨ Tính năng:\n` +
           `• Quản lý sản phẩm game\n` +
           `• Thanh toán tự động\n` +
           `• Giao hàng tự động\n` +
           `• Admin panel đẹp\n\n` +
           `📝 Reply "đặt shop" để đặt hàng!`;
  }

  if (msg.includes("buff") || msg.includes("mxh")) {
    return `📈 DỊCH VỤ TẠO WEB BUFF MXH\n\n` +
           `💰 Giá: 100.000đ\n\n` +
           `✨ Tính năng:\n` +
           `• Buff TikTok\n` +
           `• Buff Facebook\n` +
           `• Buff Instagram\n` +
           `• API tự động\n\n` +
           `📝 Reply "đặt buff" để đặt hàng!`;
  }

  if (msg.includes("check") || msg.includes("scam")) {
    return `🔍 DỊCH VỤ TẠO WEB CHECKSCAM\n\n` +
           `💰 Giá: 100.000đ\n\n` +
           `✨ Tính năng:\n` +
           `• Check tài khoản ngân hàng\n` +
           `• Check số điện thoại\n` +
           `• Check link lừa đảo\n` +
           `• Cộng đồng cảnh báo\n\n` +
           `📝 Reply "đặt checkscam" để đặt hàng!`;
  }

  return `🛒 ZETA TRADER - DỊCH VỤ TẠO WEBSITE\n\n` +
         `🏪 1. Tạo Shop Game - 100.000đ\n` +
         `📈 2. Tạo Web Buff MXH - 100.000đ\n` +
         `🔍 3. Tạo Web CheckScam - 100.000đ\n\n` +
         `💬 Reply số (1-3) để chọn dịch vụ!\n` +
         `📝 Hoặc mô tả yêu cầu của bạn.`;
}

// ====================== MENU DỊCH VỤ ======================
function showServicesMenu() {
  let msg = `🛒 DỊCH VỤ TẠO WEBSITE\n\n`;
  SERVICES.forEach(service => {
    msg += `${service.id}. ${service.name}\n`;
    msg += `   💰 ${service.price.toLocaleString()}đ\n`;
    msg += `   📝 ${service.description}\n\n`;
  });
  msg += `💬 Reply số (1-3) để chọn dịch vụ!\n`;
  msg += `📞 Hoặc nhập yêu cầu chi tiết.`;
  return msg;
}

// ====================== TẠO ĐƠN HÀNG ======================
function createOrder(senderID, serviceId, requirements = "") {
  const service = SERVICES.find(s => s.id === serviceId);
  if (!service) return null;

  const orderCode = generateOrderCode();
  const newOrder = {
    orderCode: orderCode,
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    customerId: senderID,
    requirements: requirements,
    status: "pending_payment",
    createdAt: moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss"),
    paymentMethod: null,
    paymentStatus: "unpaid"
  };

  orders.push(newOrder);
  save();
  return newOrder;
}

// ====================== GỬI QR THANH TOÁN ======================
function sendPaymentQR(api, event, order) {
  const msg = `💳 THANH TOÁN ĐƠN HÀNG\n\n` +
              `📝 Mã đơn: ${order.orderCode}\n` +
              `🏪 Dịch vụ: ${order.serviceName}\n` +
              `💰 Số tiền: ${order.price.toLocaleString()}đ\n\n` +
              `🏦 Thông tin chuyển khoản:\n` +
              `• Ngân hàng: ${BANK_NAME}\n` +
              `• Số TK: ${BANK_NUMBER}\n` +
              `• Chủ TK: ${BANK_ACCOUNT}\n` +
              `• Nội dung: ${order.orderCode}\n\n` +
              `🖼 QR Code bên dưới:\n` +
              `⏳ Sau khi chuyển, nhắn: /done ${order.orderCode}`;

  // Kiểm tra file QR có tồn tại không
  if (fs.existsSync(QR_IMAGE_PATH)) {
    api.sendMessage({
      body: msg,
      attachment: fs.createReadStream(QR_IMAGE_PATH)
    }, event.threadID, null, event.messageID);
  } else {
    sendReply(api, event, msg);
  }
}

// ====================== BÁO ADMIN ======================
function notifyAdmin(api, order) {
  const msg = `📢 CÓ ĐƠN HÀNG MỚI!\n\n` +
              `🆔 Mã đơn: ${order.orderCode}\n` +
              `🏪 Dịch vụ: ${order.serviceName}\n` +
              `💰 Giá: ${order.price.toLocaleString()}đ\n` +
              `👤 Khách: ${order.customerId}\n` +
              `📝 Yêu cầu: ${order.requirements || "Không có"}\n` +
              `⏰ Thời gian: ${order.createdAt}\n\n` +
              `✅ Khi nhận được tiền, nhắn: /done ${order.orderCode}`;

  api.sendMessage(msg, ADMIN_ID);
}

// ====================== HOÀN THÀNH ĐƠN ======================
function completeOrder(orderCode, api) {
  const orderIndex = orders.findIndex(o => o.orderCode === orderCode);
  if (orderIndex === -1) return { error: "Không tìm thấy đơn hàng" };

  const order = orders[orderIndex];
  if (order.status === "completed") return { error: "Đơn hàng đã hoàn thành" };

  order.status = "completed";
  order.completedAt = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
  orders[orderIndex] = order;
  save();

  // Gửi thông báo cho khách
  const customerMsg = `✅ ĐƠN HÀNG ĐÃ ĐƯỢC XÁC NHẬN!\n\n` +
                      `📝 Mã đơn: ${order.orderCode}\n` +
                      `🏪 Dịch vụ: ${order.serviceName}\n` +
                      `💰 Đã thanh toán: ${order.price.toLocaleString()}đ\n\n` +
                      `🚀 Chúng tôi sẽ bắt đầu tạo website cho bạn trong 24h.\n` +
                      `📞 Liên hệ admin nếu cần hỗ trợ: ${ADMIN_NAME}`;

  api.sendMessage(customerMsg, order.customerId);

  return { success: true, order: order };
}

// ====================== TẠO WEBSITE TỰ ĐỘNG (GỌI API) ======================
async function generateWebsite(order, requirements) {
  // Gọi API sinh website ở đây
  // Đây là placeholder - sẽ tích hợp với project generator trước đó
  const websiteUrl = `https://${order.orderCode.toLowerCase()}.zetaservice.site`;

  return {
    success: true,
    websiteUrl: websiteUrl,
    adminUrl: `${websiteUrl}/admin`,
    adminPassword: generateOrderCode().split('-')[1]
  };
}

// ====================== COMMAND CHÍNH ======================
module.exports.run = async function ({ api, event }) {
  return api.sendMessage(showServicesMenu(), event.threadID, (err, info) => {
    global.client.handleReply.push({
      name: module.exports.config.name,
      messageID: info.messageID,
      author: event.senderID,
      step: "chooseService"
    });
  });
};

// ====================== HANDLE REPLY ======================
module.exports.handleReply = async function ({ api, event, handleReply }) {
  if (event.senderID !== handleReply.author) return;

  const text = event.body.trim();

  // B1: Chọn dịch vụ
  if (handleReply.step === "chooseService") {
    const choice = parseInt(text);
    const service = SERVICES.find(s => s.id === choice);

    if (!service) {
      return sendReply(api, event, "❌ Dịch vụ không hợp lệ. Vui lòng chọn 1, 2 hoặc 3.");
    }

    // Lưu tạm dịch vụ đã chọn
    if (!global.tempOrder) global.tempOrder = {};
    global.tempOrder[event.senderID] = { serviceId: service.id, serviceName: service.name };

    return sendReply(api, event, 
      `✅ Bạn đã chọn: ${service.name}\n` +
      `💰 Giá: ${service.price.toLocaleString()}đ\n\n` +
      `📝 Vui lòng nhập yêu cầu chi tiết về website bạn muốn tạo:\n` +
      `(ví dụ: tên shop, sản phẩm muốn bán, màu sắc,...)\n\n` +
      `💬 Reply tin nhắn này để gửi yêu cầu.`,
      (err, info) => {
        global.client.handleReply.push({
          name: module.exports.config.name,
          messageID: info.messageID,
          author: event.senderID,
          step: "inputRequirements",
          serviceId: service.id
        });
      }
    );
  }

  // B2: Nhập yêu cầu
  if (handleReply.step === "inputRequirements") {
    const requirements = text;
    const serviceId = handleReply.serviceId;
    const service = SERVICES.find(s => s.id === serviceId);

    // Tạo đơn hàng
    const order = createOrder(event.senderID, serviceId, requirements);
    if (!order) {
      return sendReply(api, event, "❌ Có lỗi xảy ra, vui lòng thử lại.");
    }

    // Gửi QR thanh toán
    sendPaymentQR(api, event, order);

    // Báo admin
    notifyAdmin(api, order);

    // Lưu pending để chờ xác nhận
    pending.push({
      senderID: event.senderID,
      orderCode: order.orderCode,
      serviceId: serviceId,
      requirements: requirements,
      createdAt: moment().tz("Asia/Ho_Chi_Minh").format()
    });
    save();

    // Xóa temp
    if (global.tempOrder) delete global.tempOrder[event.senderID];
  }
};

// ====================== HANDLE EVENT (AUTO REPLY) ======================
module.exports.handleEvent = async function ({ api, event }) {
  if (!event.body) return;
  const body = event.body.toLowerCase().trim();
  const senderID = event.senderID;

  // ========== XỬ LÝ LỆNH ADMIN ==========
  if (senderID === ADMIN_ID || event.isAdmin) {
    // /done + mã đơn - hoàn thành đơn hàng
    if (body.match(/^\/done\s+[A-Z0-9-]+$/i)) {
      const orderCode = body.split(" ")[1].toUpperCase();
      const result = completeOrder(orderCode, api);

      if (result.error) {
        return sendReply(api, event, `❌ ${result.error}`);
      }

      // Tạo website tự động
      const website = await generateWebsite(result.order, result.order.requirements);

      const msg = `✅ ĐÃ XÁC NHẬN ĐƠN HÀNG!\n\n` +
                  `📝 Mã đơn: ${orderCode}\n` +
                  `🌐 Website: ${website.websiteUrl}\n` +
                  `🔑 Admin: ${website.adminUrl}\n` +
                  `📧 Mật khẩu: ${website.adminPassword}\n\n` +
                  `✅ Đã gửi thông báo đến khách hàng.`;

      return sendReply(api, event, msg);
    }
  }

  // ========== KIỂM TRA THANH TOÁN ==========
  if (body === "check" || body === "kiểm tra") {
    const found = pending.find(p => p.senderID === senderID);
    if (!found) {
      return sendReply(api, event, "❌ Bạn không có đơn hàng nào đang chờ thanh toán.");
    }

    return sendReply(api, event, 
      `🔍 ĐƠN HÀNG CỦA BẠN\n\n` +
      `📝 Mã đơn: ${found.orderCode}\n` +
      `🏪 Dịch vụ: ${SERVICES.find(s => s.id === found.serviceId)?.name}\n` +
      `💰 Giá: 100.000đ\n` +
      `💳 Trạng thái: Đang chờ thanh toán\n\n` +
      `💡 Sau khi chuyển khoản, admin sẽ xác nhận và gửi website cho bạn.`
    );
  }

  // ========== MỞ MENU DỊCH VỤ ==========
  if (body === "dịch vụ" || body === "menu" || body === "zetaservice" || body === "mua web") {
    return api.sendMessage(showServicesMenu(), event.threadID, (err, info) => {
      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: senderID,
        step: "chooseService"
      });
    });
  }

  // ========== AI TỰ ĐỘNG TRẢ LỜI ==========
  // Nếu có tag bot hoặc nhắn trực tiếp
  const isMention = event.mentions && Object.keys(event.mentions).some(id => id === api.getCurrentUserID());
  const isDirectMessage = event.threadID === senderID;

  if (isMention || isDirectMessage) {
    // Gọi DeepSeek để trả lời
    const aiResponse = await callDeepSeek(event.body);
    return sendReply(api, event, aiResponse);
  }
};

// ====================== AUTO UPDATE NICKNAME ======================
module.exports.handleEventAuto = async function ({ api, event }) {
  // Cập nhật biệt danh bot hiển thị số đơn đang xử lý
  const pendingCount = pending.length;
  const nickname = `[ ${BOT_NAME} ] • ${pendingCount} đơn đang xử lý`;

  try {
    await api.changeNickname(nickname, event.threadID, api.getCurrentUserID());
  } catch (err) {}
};