// ═══════════════════════════════════════════════════════
//  🎲 GAME TÀI XỈU - CASINO (CÓ CANVAS)
// ═══════════════════════════════════════════════════════

const fs = require("fs-extra");
const path = require("path");
const { createCanvas } = require("canvas");

module.exports.config = {
  name: "taixiu",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Genfor",
  description: "🎲 Chơi tài xỉu - Vẽ xúc xắc canvas",
  commandCategory: "Game",
  usages: "[tài/xỉu] [số tiền]",
  cooldowns: 5
};

// ═══════════════════════════════════════════════════════
//  🎨 VẼ XÚC XẮC
// ═══════════════════════════════════════════════════════
function drawDie(ctx, x, y, size, value) {
  // Vẽ khối xúc xắc
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#333333";
  ctx.lineWidth = 3;
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 5;

  // Vẽ hình vuông bo góc
  ctx.beginPath();
  ctx.moveTo(x + 15, y);
  ctx.lineTo(x + size - 15, y);
  ctx.quadraticCurveTo(x + size, y, x + size, y + 15);
  ctx.lineTo(x + size, y + size - 15);
  ctx.quadraticCurveTo(x + size, y + size, x + size - 15, y + size);
  ctx.lineTo(x + 15, y + size);
  ctx.quadraticCurveTo(x, y + size, x, y + size - 15);
  ctx.lineTo(x, y + 15);
  ctx.quadraticCurveTo(x, y, x + 15, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;

  // Vẽ chấm tròn
  const dotR = size * 0.08;
  const cx = x + size / 2;
  const cy = y + size / 2;
  const off = size * 0.28;

  ctx.fillStyle = "#1a1a2e";

  const dots = {
    1: [[0, 0]],
    2: [[-off, -off], [off, off]],
    3: [[-off, -off], [0, 0], [off, off]],
    4: [[-off, -off], [off, -off], [-off, off], [off, off]],
    5: [[-off, -off], [off, -off], [0, 0], [-off, off], [off, off]],
    6: [[-off, -off], [off, -off], [-off, 0], [off, 0], [-off, off], [off, off]]
  };

  const positions = dots[value] || dots[1];
  for (const [dx, dy] of positions) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, dotR, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ═══════════════════════════════════════════════════════
//  🖼️ VẼ KẾT QUẢ
// ═══════════════════════════════════════════════════════
async function drawResult(dice, total, result, outcome, balance, bet, userName) {
  const width = 650;
  const height = 450;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  // Nền gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "#0f0c29");
  grad.addColorStop(0.5, "#302b63");
  grad.addColorStop(1, "#24243e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Viền vàng
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  // Tiêu đề
  ctx.fillStyle = "#FFD700";
  ctx.font = "bold 30px Arial";
  ctx.textAlign = "center";
  ctx.fillText("🎲 TÀI XỈU CASINO 🎲", width / 2, 45);

  // Vẽ 3 viên xúc xắc
  const diceSize = 90;
  const spacing = 20;
  const startX = (width - (diceSize * 3 + spacing * 2)) / 2;

  for (let i = 0; i < dice.length; i++) {
    drawDie(ctx, startX + i * (diceSize + spacing), 75, diceSize, dice[i]);
  }

  // Tổng điểm
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(width / 2 - 100, 185, 200, 40);
  ctx.fillStyle = "#FFE066";
  ctx.font = "bold 22px Arial";
  ctx.fillText(`TỔNG: ${total}`, width / 2, 215);

  // Kết quả Tài/Xỉu
  const resultColor = result === "tài" ? "#ff6b6b" : "#4ecdc4";
  ctx.fillStyle = resultColor;
  ctx.font = "bold 38px Arial";
  ctx.fillText(result.toUpperCase(), width / 2, 280);

  // Thắng/Thua
  const isWin = outcome === "thắng";
  ctx.fillStyle = isWin ? "#00ff88" : "#ff4444";
  ctx.font = "bold 30px Arial";
  ctx.fillText(isWin ? "🎉 THẮNG CUỘC 🎉" : "💀 THUA CUỘC 💀", width / 2, 335);

  // Thông tin
  ctx.fillStyle = "#CCCCCC";
  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`👤 ${(userName || "Người chơi").substring(0, 20)}`, 30, height - 70);
  ctx.fillText(`🎯 Cược: ${bet.toLocaleString()}đ`, 30, height - 42);
  ctx.fillText(`💰 Số dư: ${balance.toLocaleString()}đ`, 30, height - 14);

  // Footer
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "12px Arial";
  ctx.fillText("Casino Online", width - 30, height - 15);

  return canvas.toBuffer();
}

// ═══════════════════════════════════════════════════════
//  🚀 MAIN
// ═══════════════════════════════════════════════════════
module.exports.run = async ({ api, event, args, Currencies, Users }) => {
  const { threadID, messageID, senderID } = event;

  if (args.length < 2) {
    return api.sendMessage(
      `🎲 HƯỚNG DẪN CHƠI TÀI XỈU 🎲\n\n` +
      `Cách dùng: /taixiu [tài/xỉu] [số tiền]\n\n` +
      `Ví dụ:\n/tai xiu tài 50000\n/taixiu xỉu 100000\n\n` +
      `Luật chơi:\n• 3 xúc xắc → Tổng 4-10: XỈU\n• 3 xúc xắc → Tổng 11-18: TÀI`,
      threadID, messageID
    );
  }

  const choice = args[0].toLowerCase();
  const bet = parseInt(args[1]);

  if (!["tài", "xỉu"].includes(choice)) {
    return api.sendMessage("❌ Chỉ được chọn 'tài' hoặc 'xỉu'!", threadID, messageID);
  }

  if (isNaN(bet) || bet < 1000) {
    return api.sendMessage("❌ Số tiền cược phải là số và tối thiểu 1,000đ!", threadID, messageID);
  }

  const userData = await Currencies.getData(senderID);
  const userMoney = userData.money;
  const userName = await Users.getNameUser(senderID);

  if (userMoney < bet) {
    return api.sendMessage(`💸 Bạn không đủ tiền!\n💰 Số dư: ${userMoney.toLocaleString()}đ`, threadID, messageID);
  }

  // Tung xúc xắc
  const dice = [
    Math.floor(Math.random() * 6) + 1,
    Math.floor(Math.random() * 6) + 1,
    Math.floor(Math.random() * 6) + 1
  ];
  const total = dice[0] + dice[1] + dice[2];
  const result = total <= 10 ? "xỉu" : "tài";

  let outcome, balance;
  if (choice === result) {
    await Currencies.increaseMoney(senderID, bet);
    balance = userMoney + bet;
    outcome = "thắng";
  } else {
    await Currencies.decreaseMoney(senderID, bet);
    balance = userMoney - bet;
    outcome = "thua";
  }

  // Vẽ canvas
  const imgBuffer = await drawResult(dice, total, result, outcome, balance, bet, userName);
  const cacheDir = path.join(__dirname, "cache");
  await fs.ensureDir(cacheDir);
  const filePath = path.join(cacheDir, `taixiu_${Date.now()}.png`);
  fs.writeFileSync(filePath, imgBuffer);

  // Gửi kết quả
  const winIcon = outcome === "thắng" ? "🎉" : "😢";
  const msg = `${winIcon} KẾT QUẢ ${winIcon}\n\n` +
              `🎲 ${dice.join(" ● ")}\n` +
              `📊 Tổng: ${total} → ${result.toUpperCase()}\n` +
              `💰 ${outcome === "thắng" ? `+${bet.toLocaleString()}đ` : `-${bet.toLocaleString()}đ`}\n` +
              `💎 Số dư: ${balance.toLocaleString()}đ`;

  api.sendMessage({
    body: msg,
    attachment: fs.createReadStream(filePath)
  }, threadID, () => {
    fs.unlinkSync(filePath);
  }, messageID);
};