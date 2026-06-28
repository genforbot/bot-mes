module.exports.config = {
  name: 'menu',
  version: '2.4.0',
  hasPermssion: 0,
  credits: 'Shade Lunar',
  description: 'Menu bot',
  commandCategory: 'Tiện ích',
  usages: '[tên lệnh | all]',
  cooldowns: 5,
  envConfig: {
    autoUnsend: { status: true, timeOut: 90 },
    usePrefix: false
  }
};

const { autoUnsend } = module.exports.config.envConfig;
const { findBestMatch } = require('string-similarity');

module.exports.run = async function ({ api, event, args, permssion }) {
  const { sendMessage, unsendMessage } = api;
  const { threadID, messageID, senderID } = event;
  const cmds = global.client.commands;

  const adminIDs = await getThreadAdminIDs(api, threadID);
  const isGroupAdmin = adminIDs.includes(senderID);

  // Case 1: Xem chi tiết 1 lệnh
  if (args[0] && args[0].toLowerCase() !== 'all') {
    const name = args.join(' ').toLowerCase();
    const cmd = cmds.get(name);
    if (cmd && canAccess(cmd.config.hasPermssion, permssion, isGroupAdmin)) {
      return sendMessage(cmdInfo(cmd.config), threadID, messageID);
    }

    const list = [...cmds.keys()].filter(n =>
      canAccess(cmds.get(n).config.hasPermssion, permssion, isGroupAdmin)
    );
    const sim = similar(name, list);
    const msg = sim.length
      ? `❓ Không tìm thấy lệnh "${name}"\n\n🔍 Ý bạn là:\n${sim.map((v, i) => ` ${i + 1}. ${v}`).join('\n')}`
      : `❌ Lệnh "${name}" không tồn tại hoặc bạn không có quyền dùng.`;
    return sendMessage(msg, threadID, messageID);
  }

  // Case 2: Menu all
  if (args[0] && args[0].toLowerCase() === 'all') {
    const allCmds = [...cmds.values()].filter(c =>
      canAccess(c.config.hasPermssion, permssion, isGroupAdmin)
    );
    let msg = `📚 DANH SÁCH TẤT CẢ LỆNH (${allCmds.length})\n━━━━━━━━━━━━━━━━━━\n`;
    allCmds.forEach((c, i) => {
      msg += `${(i + 1).toString().padStart(2, '0')}. ${c.config.name}\n`;
    });
    msg += `━━━━━━━━━━━━━━━━━━\n💡 Gõ: ${global.config.PREFIX}menu <tên lệnh> để xem chi tiết`;
    return sendMessage(msg, threadID, messageID);
  }

  // Case 3: Menu chính (theo nhóm)
  const groups = groupCmds(permssion, isGroupAdmin);
  let msg = `✨ 𝐌𝐄𝐍𝐔 𝐁𝐎𝐓 ✨\n━━━━━━━━━━━━━━━━━━\n👤 User: ${senderID}\n📦 Tổng: ${groups.reduce((a, b) => a + b.commands.length, 0)} lệnh\n━━━━━━━━━━━━━━━━━━\n`;

  groups.forEach((g, i) => {
    msg += `【${i + 1}】 ${g.name} (${g.commands.length})\n`;
  });

  msg += `━━━━━━━━━━━━━━━━━━\n📌 Reply số thứ tự để xem lệnh nhóm\n📌 Gõ "${global.config.PREFIX}menu all" để xem tất cả\n⏱️ Auto gỡ sau ${autoUnsend.timeOut}s`;

  sendMessage(msg, threadID, (err, info) => {
    if (err) return;
    global.client.handleReply.push({
      name: 'menu',
      messageID: info.messageID,
      author: senderID,
      type: 'group',
      data: groups,
      permssion,
      isGroupAdmin
    });
    if (autoUnsend.status) {
      setTimeout(() => unsendMessage(info.messageID), autoUnsend.timeOut * 1000);
    }
  });
};

module.exports.handleReply = async function ({ handleReply, api, event }) {
  const { sendMessage, unsendMessage } = api;
  if (event.senderID != handleReply.author) {
    return sendMessage('❌ Menu này không phải của bạn!', event.threadID);
  }

  if (handleReply.type === 'group') {
    const selectedIndex = parseInt(event.args[0]) - 1;
    const group = handleReply.data[selectedIndex];
    if (!group) {
      return sendMessage('❌ Số thứ tự không hợp lệ!', event.threadID);
    }

    // Gỡ menu chính
    unsendMessage(handleReply.messageID);

    let msg = `📂 ${group.name.toUpperCase()} (${group.commands.length} lệnh)\n━━━━━━━━━━━━━━━━━━\n`;
    group.commands.forEach((cmd, i) => {
      msg += `${(i + 1).toString().padStart(2, '0')}. ${cmd}\n`;
    });
    msg += `━━━━━━━━━━━━━━━━━━\n💡 Gõ: ${global.config.PREFIX}menu <tên lệnh> để xem chi tiết`;

    sendMessage(msg, event.threadID, (err, info) => {
      if (err || !autoUnsend.status) return;
      setTimeout(() => unsendMessage(info.messageID), autoUnsend.timeOut * 1000);
    });
  }
};

// ================== HÀM HỖ TRỢ ==================

function cmdInfo(config) {
  const permText = ['👤 Member', '👑 Quản trị viên nhóm', '🤖 Admin bot', '👾 Owner'][config.hasPermssion] || '❓ Không rõ';
  return `📖 THÔNG TIN LỆNH\n━━━━━━━━━━━━━━━━━━\n📌 Tên: ${config.name}\n📂 Nhóm: ${config.commandCategory}\n🔧 Mô tả: ${config.description || 'Không có'}\n👥 Quyền: ${permText}\n💬 Cách dùng: ${config.usages || config.name}\n⏱️ Cooldown: ${config.cooldowns}s\n✍️ Credits: ${config.credits}\n━━━━━━━━━━━━━━━━━━`;
}

function groupCmds(permssion, isGroupAdmin) {
  const map = new Map();
  for (const [name, cmd] of global.client.commands) {
    if (!canAccess(cmd.config.hasPermssion, permssion, isGroupAdmin)) continue;
    const category = cmd.config.commandCategory || 'Khác';
    if (!map.has(category)) map.set(category, []);
    map.get(category).push(name);
  }
  return Array.from(map.entries())
    .map(([name, commands]) => ({ name, commands }))
    .sort((a, b) => b.commands.length - a.commands.length);
}

function similar(input, list) {
  if (!input || !list.length) return [];
  const matches = findBestMatch(input, list);
  return matches.ratings
    .filter(r => r.rating > 0.3)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3)
    .map(r => r.target);
}

async function getThreadAdminIDs(api, tid) {
  try {
    const info = await api.getThreadInfo(tid);
    return info.adminIDs.map(admin => admin.id);
  } catch {
    return [];
  }
}

function canAccess(cmdPerm, userPerm, isGroupAdmin) {
  if (userPerm === 3) return true; // Owner
  if (userPerm === 2) return cmdPerm <= 2; // Admin bot
  if (isGroupAdmin) return cmdPerm <= 1; // QTV nhóm
  return cmdPerm === 0; // Member
}