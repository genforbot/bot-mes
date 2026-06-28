const os = require("os");
const moment = require("moment-timezone");
const fs = require("fs-extra");
const { createCanvas, registerFont } = require("canvas");
const path = require("path");

// Font Poppins (nếu có)
const fontPath = path.join(__dirname, "fonts", "Poppins-Regular.ttf");
const fontBoldPath = path.join(__dirname, "fonts", "Poppins-Bold.ttf");
try {
  if (fs.existsSync(fontPath)) registerFont(fontPath, { family: "Poppins" });
  if (fs.existsSync(fontBoldPath)) registerFont(fontBoldPath, { family: "Poppins", weight: "bold" });
} catch(e) {}

module.exports.config = {
  name: "upt1",
  version: "9.0.0",
  hasPermission: 0,
  credits: "Shade Lunar",
  description: "Thông tin hệ thống bot - VIP Edition",
  commandCategory: "Hệ Thống",
  cooldowns: 5
};

function getPrimaryIP() {
  const nets = os.networkInterfaces();
  for (const net of Object.values(nets)) {
    for (const n of net) {
      if (n.family === "IPv4" && !n.internal) return n.address;
    }
  }
  return "127.0.0.1";
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function formatBytes(bytes) {
  return (bytes / 1073741824).toFixed(1) + "GB";
}

function roundRect(ctx, x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  return ctx;
}

module.exports.run = async ({ api, event, Users }) => {
  try {
    const name = await Users.getNameUser(event.senderID);
    const uptimeSec = process.uptime();

    const totalMem = os.totalmem();
    const usedMem = totalMem - os.freemem();
    const memPercent = ((usedMem / totalMem) * 100).toFixed(1);
    const cpuCount = os.cpus().length;
    const cpuModel = (os.cpus()[0]?.model || "CPU").substring(0, 22);
    const now = moment().tz("Asia/Ho_Chi_Minh");
    const bootTime = moment().tz("Asia/Ho_Chi_Minh").subtract(uptimeSec, "seconds");

    const width = 800;
    const height = 560;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");
    const mainFont = "Poppins, 'Segoe UI', Arial, sans-serif";

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#0a0e27");
    grad.addColorStop(1, "#12163a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative
    ctx.beginPath();
    ctx.arc(width - 50, 50, 100, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(88, 166, 255, 0.04)";
    ctx.fill();

    // ===== HEADER =====
    ctx.fillStyle = "rgba(22, 27, 34, 0.85)";
    ctx.fillRect(0, 0, width, 75);
    ctx.fillStyle = "#58a6ff";
    ctx.font = `bold 30px ${mainFont}`;
    ctx.fillText("SHADE LUNAR", 30, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = `13px ${mainFont}`;
    ctx.fillText("BOT SYSTEM", 30, 70);

    // Status badge
    ctx.fillStyle = "#238636";
    ctx.beginPath();
    roundRect(ctx, width - 110, 22, 85, 28, 14);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 11px ${mainFont}`;
    ctx.fillText("● ONLINE", width - 102, 41);

    // ===== STAT CARDS (2x3) =====
    const cardW = (width - 50) / 2;
    const cardH = 72;
    let startY = 100;

    const stats = [
      { icon: "⏰", label: "TIME", value: now.format("HH:mm:ss"), sub: now.format("DD/MM/YYYY") },
      { icon: "⚡", label: "UPTIME", value: formatUptime(uptimeSec), sub: "hoạt động" },
      { icon: "💾", label: "RAM", value: `${memPercent}%`, sub: `${formatBytes(usedMem)} / ${formatBytes(totalMem)}` },
      { icon: "🧠", label: "CPU", value: `${cpuCount}C`, sub: cpuModel },
      { icon: "🌐", label: "IP", value: getPrimaryIP(), sub: "public" },
      { icon: "🚀", label: "BOOT", value: bootTime.format("HH:mm"), sub: bootTime.format("DD/MM") }
    ];

    for (let i = 0; i < stats.length; i++) {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const x = 20 + col * (cardW + 10);
      const y = startY + row * (cardH + 10);

      // Card bg
      ctx.fillStyle = "rgba(22, 27, 34, 0.7)";
      ctx.beginPath();
      roundRect(ctx, x, y, cardW, cardH, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(88, 166, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      roundRect(ctx, x, y, cardW, cardH, 12);
      ctx.stroke();

      ctx.font = `22px ${mainFont}`;
      ctx.fillStyle = "#58a6ff";
      ctx.fillText(stats[i].icon, x + 14, y + 32);

      ctx.font = `bold 10px ${mainFont}`;
      ctx.fillStyle = "#8b949e";
      ctx.fillText(stats[i].label, x + 48, y + 22);

      ctx.font = `bold 18px ${mainFont}`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(stats[i].value, x + 48, y + 48);

      ctx.font = `10px ${mainFont}`;
      ctx.fillStyle = "#6e7681";
      ctx.fillText(stats[i].sub, x + 48, y + 64);
    }

    // ===== RAM BAR =====
    const barY = startY + 265; // Tách biệt hoàn toàn khỏi cards
    ctx.font = `bold 11px ${mainFont}`;
    ctx.fillStyle = "#8b949e";
    ctx.fillText("📊 RAM USAGE", 25, barY - 5);

    ctx.fillStyle = "#21262d";
    ctx.fillRect(25, barY, width - 50, 10);
    ctx.fillStyle = "#58a6ff";
    ctx.fillRect(25, barY, (width - 50) * (memPercent / 100), 10);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 11px ${mainFont}`;
    ctx.fillText(`${memPercent}%`, width - 50, barY - 5);

    // ===== CPU CHART =====
    const chartY = barY + 35;
    ctx.font = `bold 11px ${mainFont}`;
    ctx.fillStyle = "#8b949e";
    ctx.fillText("📈 CPU LOAD", 25, chartY - 3);

    const chartW = width - 50;
    const chartH = 38;
    const loads = [18, 35, 42, 29, 51, 44, 38, 47, 36, 30, 33, 39];
    const step = chartW / loads.length;

    ctx.beginPath();
    ctx.strokeStyle = "#58a6ff";
    ctx.lineWidth = 2;
    for (let i = 0; i < loads.length; i++) {
      const x = 25 + i * step;
      const pointY = chartY + 8 + chartH - (loads[i] / 100) * chartH;
      if (i === 0) ctx.moveTo(x, pointY);
      else ctx.lineTo(x, pointY);
    }
    ctx.stroke();

    // Fill under line
    ctx.lineTo(25 + chartW, chartY + 8 + chartH);
    ctx.lineTo(25, chartY + 8 + chartH);
    ctx.fillStyle = "rgba(88, 166, 255, 0.08)";
    ctx.fill();

    // ===== FOOTER =====
    ctx.fillStyle = "rgba(22, 27, 34, 0.9)";
    ctx.fillRect(0, height - 38, width, 38);
    ctx.font = `10px ${mainFont}`;
    ctx.fillStyle = "#58a6ff";
    ctx.fillText("ZETA BOT", 25, height - 14);
    ctx.fillStyle = "#6e7681";
    ctx.fillText(`PID ${process.pid}  |  NODE ${process.version}`, width - 190, height - 14);

    // Save
    const outPath = path.join(__dirname, "shade_uptime_fixed.png");
    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

    await api.sendMessage(
      { body: "👑 **SHADE LUNAR • ZETA BOT**\n━━━━━━━━━━━━━━━━━━\n✅ Hệ thống đang hoạt động", 
        attachment: fs.createReadStream(outPath) },
      event.threadID,
      () => { try { fs.unlinkSync(outPath); } catch(e) {} },
      event.messageID
    );
  } catch (err) {
    console.error(err);
    api.sendMessage("❌ Lỗi: " + err.message, event.threadID);
  }
};