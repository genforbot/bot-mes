module.exports.config = {
    name: "joinnoti",
    eventType: ["log:subscribe"],
    version: "1.0.0",
    credits: "HĐGN",
    description: "Thông báo Bot hoặc người dùng vào nhóm + shareContact",
    dependencies: {
        "fs-extra": "",
        "path": ""
    }
};

const checkttPath = __dirname + '/../commands/_checktt/'

module.exports.onLoad = function () {
    const { existsSync, mkdirSync } = global.nodemodule["fs-extra"];
    const { join } = global.nodemodule["path"];

    const path = join(__dirname, "cache", "joinGif");
    if (!existsSync(path)) mkdirSync(path, { recursive: true });

    return;
}

module.exports.run = async function ({ api, event, Users, Threads }) {
    if (event.logMessageData.addedParticipants.length == 0) return;

    const { createReadStream, existsSync, mkdirSync } = global.nodemodule["fs-extra"];
    const { join } = global.nodemodule["path"];    
    const { threadID } = event;
    const moment = require("moment-timezone");
    const time = moment.tz("Asia/Ho_Chi_Minh").format("HH:mm:ss - DD/MM/YYYY");
    const hours = moment.tz("Asia/Ho_Chi_Minh").format("HH");
    var thu = moment.tz('Asia/Ho_Chi_Minh').format('dddd');
    if (thu == 'Sunday') thu = 'Chủ Nhật'
    if (thu == 'Monday') thu = 'Thứ Hai'
    if (thu == 'Tuesday') thu = 'Thứ Ba'
    if (thu == 'Wednesday') thu = 'Thứ Tư'
    if (thu == "Thursday") thu = 'Thứ Năm'
    if (thu == 'Friday') thu = 'Thứ Sáu'
    if (thu == 'Saturday') thu = 'Thứ Bảy'

    const data = global.data.threadData.get(parseInt(threadID)) || (await Threads.getData(threadID)).data;
    const path = join(__dirname, "cache", "joinGif");
    const gifPath = join(path, `hello.gif`);
    var msg, formPush

    if (existsSync(path)) mkdirSync(path, { recursive: true });

    for (let newUser of event.logMessageData.addedParticipants) {
        if (newUser.userFbId == api.getCurrentUserID()) {
            (typeof data.customJoinBot == "undefined") ? 
                msg = "[ Bot Vào Nhóm ]\n─────────────────\n🤖 Bot đã được thêm vào nhóm thành công!\n📆 Thời gian: {thu} - {time}" : 
                msg = data.customJoinBot;
            msg = msg.replace(/\{time}/g, time).replace(/\{thu}/g, thu);
            return api.sendMessage(msg, threadID);
        } else {
            const name = newUser.fullName || await Users.getNameUser(newUser.userFbId);
            const uid = newUser.userFbId;
            const type = (event.author == newUser.userFbId) ? "Tự động tham gia nhóm." : "Được thành viên thêm vào nhóm.";

            (typeof data.customJoin == "undefined") ? 
                msg = "[ Thành Viên Vào Nhóm ]\n─────────────────\n👤 Thành viên: {name}\n📌 Hình thức: {type}\n📆 Vào nhóm lúc {thu}\n⏰ Thời gian: {time}" : 
                msg = data.customJoin;
            msg = msg.replace(/\{name}/g, name).replace(/\{type}/g, type).replace(/\{time}/g, time).replace(/\{uid}/g, uid).replace(/\{thu}/g, thu);

            await api.shareContact(msg, uid, threadID);
        }
    }
}