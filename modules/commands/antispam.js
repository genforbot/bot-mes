module.exports.config = {
    hasPermssion: 1, 
    credits: "Vtuan",
    name: "antispam", 
    commandCategory: "Quản Lí Box",
    usages: "antispam on/off",
    version: "2.0.0", 
    cooldowns: 0,
    description: 'Tự động kick người dùng khi spam (nhắc nhở 3 lần trước khi kick)',
};

const fs = require("fs-extra");
const path = "./modules/commands/cache/data/antispamStatus.json";

// Ngưỡng mặc định
const DEFAULT_CONFIG = {
    status: false,
    instant: { count: 5, time: 2000 },   // 5 tin/2 giây
    fast: { count: 8, time: 5000 },      // 8 tin/5 giây
    medium: { count: 12, time: 10000 },  // 12 tin/10 giây
    slow: { count: 20, time: 30000 }     // 20 tin/30 giây
};

// Lưu dữ liệu user: { messageHistory, warnCount, lastReset }
let userData = {};

module.exports.handleEvent = async function({ api, event }) {
    const { threadID, senderID, body } = event;
    if (!body || senderID === api.getCurrentUserID()) return;

    // Đọc cấu hình box
    if (!fs.existsSync(path)) {
        fs.writeFileSync(path, JSON.stringify({}));
    }
    let boxConfig = JSON.parse(fs.readFileSync(path));
    let config = boxConfig[threadID];
    if (!config || !config.status) return;

    // Khởi tạo dữ liệu user nếu chưa có
    if (!userData[senderID]) {
        userData[senderID] = {
            messages: [],      // Lưu timestamp các tin nhắn
            warnCount: 0,      // Số lần đã cảnh cáo
            lastReset: Date.now()
        };
    }

    let now = Date.now();
    let user = userData[senderID];

    // Thêm timestamp tin nhắn hiện tại
    user.messages.push(now);

    // Xóa tin nhắn cũ hơn 30 giây (chỉ quan tâm spam gần đây)
    user.messages = user.messages.filter(t => now - t <= 30000);

    // Kiểm tra các mức độ spam
    let spamLevel = null;
    let requiredCount = null;
    let timeWindow = null;

    for (let level in DEFAULT_CONFIG) {
        if (level === 'status') continue;
        let cfg = DEFAULT_CONFIG[level];
        let recentMsgs = user.messages.filter(t => now - t <= cfg.time);
        if (recentMsgs.length >= cfg.count) {
            spamLevel = level;
            requiredCount = cfg.count;
            timeWindow = cfg.time;
            break;
        }
    }

    // Nếu phát hiện spam
    if (spamLevel) {
        user.warnCount++;

        // Reset sau mỗi 30 giây không spam
        if (now - user.lastReset > 30000) {
            user.warnCount = 1;
        }
        user.lastReset = now;

        let warnLeft = 3 - user.warnCount;

        if (user.warnCount >= 3) {
            // Đủ 3 lần cảnh cáo => kick
            await api.removeUserFromGroup(senderID, threadID);
            await api.sendMessage({
                body: `⚠️ Đã kick ${senderID} do spam quá 3 lần cảnh cáo!`,
                mentions: [{ tag: senderID, id: senderID }]
            }, threadID);

            // Xóa dữ liệu user sau khi kick
            delete userData[senderID];
        } else {
            // Cảnh cáo lần 1, 2, 3
            let levelName = {
                instant: '🚨 SPAM CỰC NHANH',
                fast: '⚠️ SPAM NHANH',
                medium: '📢 SPAM VỪA',
                slow: '🐢 SPAM CHẬM'
            }[spamLevel] || 'SPAM';

            await api.sendMessage({
                body: `${levelName}\n📌 @${senderID}\n📨 ${requiredCount} tin nhắn trong ${timeWindow/1000} giây\n⚠️ Cảnh cáo lần ${user.warnCount}/3\n${warnLeft > 0 ? `❗ Còn ${warnLeft} lần cảnh cáo trước khi bị kick!` : '🔨 Lần sau sẽ bị kick!'}`,
                mentions: [{ tag: senderID, id: senderID }]
            }, threadID);
        }
    }
};

module.exports.run = async function ({ event, api, args }) {
    const { threadID } = event;
    let infoThread = await api.getThreadInfo(threadID);
    let adminIDs = infoThread.adminIDs.map(e => e.id);
    let idBot = api.getCurrentUserID();

    if (!adminIDs.includes(idBot)) {
        return api.sendMessage("❌ Bot cần là quản trị viên để hoạt động!", threadID);
    }

    if (!fs.existsSync(path)) {
        fs.writeFileSync(path, JSON.stringify({}));
    }
    let boxConfig = JSON.parse(fs.readFileSync(path));

    switch(args[0]) {
        case "on":
            if (!boxConfig[threadID]) {
                boxConfig[threadID] = { ...DEFAULT_CONFIG };
            }
            boxConfig[threadID].status = true;
            fs.writeFileSync(path, JSON.stringify(boxConfig));
            api.sendMessage("✅ Đã bật chống spam!\n\n📌 Các mức phát hiện:\n• Cực nhanh: 5 tin/2 giây\n• Nhanh: 8 tin/5 giây\n• Vừa: 12 tin/10 giây\n• Chậm: 20 tin/30 giây\n\n⚠️ Nhắc nhở 3 lần trước khi kick!", threadID);
            break;

        case "off":
            if (boxConfig[threadID]) {
                boxConfig[threadID].status = false;
                fs.writeFileSync(path, JSON.stringify(boxConfig));
                api.sendMessage("✅ Đã tắt chống spam!", threadID);
            } else {
                api.sendMessage("❌ Chống spam chưa được bật!", threadID);
            }
            break;

        default:
            api.sendMessage("📌 Cách dùng:\n/antispam on - Bật\n/antispam off - Tắt\n\n⚡ Tự động phát hiện nhiều tốc độ spam và nhắc nhở 3 lần trước khi kick!", threadID);
    }
};