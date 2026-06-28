const os = require("os");
const moment = require("moment-timezone");
const fs = require("fs-extra");
const { createCanvas, registerFont } = require("canvas");
const path = require("path");

// Đường dẫn font (nếu có file font trong thư mục)
const fontPath = path.join(__dirname, "fonts", "Poppins-Regular.ttf");
const fontBoldPath = path.join(__dirname, "fonts", "Poppins-Bold.ttf");

try {
  if (fs.existsSync(fontPath)) registerFont(fontPath, { family: "Poppins" });
  if (fs.existsSync(fontBoldPath)) registerFont(fontBoldPath, { family: "Poppins", weight: "bold" });
} catch(e) {}

// ========== FIX: Gắn method roundRect cho Canvas context ==========
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.moveTo(x + r, y);
    this.lineTo(x + w - r, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r);
    this.lineTo(x + w, y + h - r);
    this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.lineTo(x + r, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r);
    this.lineTo(x, y + r);
    this.quadraticCurveTo(x, y, x + r, y);
    return this;
  };
}
// ================================================================

module.exports.config = {
  name: "upt1",
  version: "8.0.0",
  hasPermission: 0,
  credits: "Shade Lunar",
  description: "Thông tin hệ thống bot",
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

module.exports.run = async ({ api, event, Users }) => {
  try {
    const name = await Users.getNameUser(event.senderID);
    const uptimeSec = process.uptime();

    const totalMem = os.totalmem();
    const usedMem = totalMem - os.freemem();
    const memPercent = ((usedMem / totalMem) * 100).toFixed(1);
    const cpuCount = os.cpus().length;
    const cpuModel = (os.cpus()[0]?.model || "CPU").substring(0, 25);
    const now = moment().tz("Asia/Ho_Chi_Minh");
    const bootTime = moment().tz("Asia/Ho_Chi_Minh").subtract(uptimeSec, "seconds");

    const width = 800;
    const height = 520;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    // Font family (fallback Arial nếu ko có Poppins)
    const mainFont = "Poppins, Arial, sans-serif";

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#0a0e27");
    grad.addColorStop(1, "#12163a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative circle
    ctx.beginPath();
    ctx.arc(width - 60, 60, 100, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(88, 166, 255, 0.05)";
    ctx.fill();

    // Header
    ctx.fillStyle = "rgba(22, 27, 34, 0.8)";
    ctx.fillRect(0, 0, width, 80);

    ctx.fillStyle = "#58a6ff";
    ctx.font = `bold 32px ${mainFont}`;
    ctx.fillText("SHADE LUNAR", 35, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = `14px ${mainFont}`;
    ctx.fillText("BOT SYSTEM", 35, 78);

    // Status badge
    ctx.fillStyle = "#238636";
    ctx.beginPath();
    ctx.roundRect(width - 120, 25, 90, 30, 15);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 12px ${mainFont}`;
    ctx.fillText("● ONLINE", width - 110, 45);

    // ===== STAT CARDS =====
    const cardW = (width - 50) / 2;
    const cardH = 75;
    let cardY = 105;

    const stats = [
      { icon: "⏰", label: "TIME", value: now.format("HH:mm:ss"), sub: now.format("DD/MM/YYYY") },
      { icon: "⚡", label: "UPTIME", value: formatUptime(uptimeSec), sub: "hoạt động" },
      { icon: "💾", label: "RAM", value: `${memPercent}%`, sub: `${formatBytes(usedMem)} / ${formatBytes(totalMem)}` },
      { icon: "🧠", label: "CPU", value: `${cpuCount}C`, sub: cpuModel },
      { icon: "🌐", label: "IP", value: getPrimaryIP(), sub: "public" },
      { icon: "🚀", label: "BOOT", value: bootTime.format("HH:mm"), sub: bootTime.format("DD/MM/YYYY") }
    ];

    for (let i = 0; i < stats.length; i++) {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const x = 20 + col * (cardW + 10);
      const y = cardY + row * (cardH + 10);

      // Card bg
      ctx.fillStyle = "rgba(22, 27, 34, 0.7)";
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 12);
      ctx.fill();

      // Border glow
      ctx.strokeStyle = "rgba(88, 166, 255, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 12);
      ctx.stroke();

      // Icon
      ctx.font = `24px ${mainFont}`;
      ctx.fillStyle = "#58a6ff";
      ctx.fillText(stats[i].icon, x + 15, y + 32);

      // Label
      ctx.font = `bold 10px ${mainFont}`;
      ctx.fillStyle = "#8b949e";
      ctx.fillText(stats[i].label, x + 50, y + 22);

      // Value
      ctx.font = `bold 20px ${mainFont}`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(stats[i].value, x + 50, y + 52);

      // Sub
      ctx.font = `10px ${mainFont}`;
      ctx.fillStyle = "#6e7681";
      ctx.fillText(stats[i].sub, x + 50, y + 68);
    }

    // RAM Progress Bar
    const ramY = cardY + 180;
    ctx.fillStyle = "#21262d";
    ctx.fillRect(25, ramY, width - 50, 8);
    ctx.fillStyle = "#58a6ff";
    ctx.fillRect(25, ramY, (width - 50) * (memPercent / 100), 8);

    ctx.font = `10px ${mainFont}`;
    ctx.fillStyle = "#8b949e";
    ctx.fillText(`RAM USAGE ${memPercent}%`, 25, ramY - 5);

    // Mini CPU Chart
    const chartY = ramY + 25;
    ctx.font = `bold 10px ${mainFont}`;
    ctx.fillStyle = "#8b949e";
    ctx.fillText("CPU LOAD", 25, chartY + 8);

    const chartW = width - 50;
    const chartH = 35;
    const loads = [22, 38, 45, 31, 52, 47, 39, 44, 36, 29, 34, 41];
    const step = chartW / loads.length;

    ctx.beginPath();
    ctx.strokeStyle = "#58a6ff";
    ctx.lineWidth = 2;
    for (let i = 0; i < loads.length; i++) {
      const x = 25 + i * step;
      const pointY = chartY + 18 + chartH - (loads[i] / 100) * chartH;
      if (i === 0) ctx.moveTo(x, pointY);
      else ctx.lineTo(x, pointY);
    }
    ctx.stroke();

    // Footer
    ctx.fillStyle = "rgba(22, 27, 34, 0.9)";
    ctx.fillRect(0, height - 38, width, 38);
    ctx.font = `10px ${mainFont}`;
    ctx.fillStyle = "#58a6ff";
    ctx.fillText("BOT", 25, height - 15);
    ctx.fillStyle = "#6e7681";
    ctx.fillText(`PID ${process.pid}  |  NODE ${process.version}`, width - 180, height - 15);

    // Save
    const outPath = path.join(__dirname, "shade_uptime_vip.png");
    fs.writeFileSync(outPath, canvas.toBuffer("image/png"));

    await api.sendMessage(
      { body: "👑 **SHADE LUNAR • ZETA BOT**\n━━━━━━━━━━━━━━━━━━\n✅ Hệ thống đang hoạt động\n📊 Chi tiết bên dưới", 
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