// ==== MODULE QUÉT FILE TÌM LINK FACEBOOK (CHẠY TRÊN REPLIT) ====

module.exports.config = {
  name: "scanlink",
  version: "1.0.0",
  hasPermission: 0,
  credits: "YourName",
  description: "Quét toàn bộ file tìm facebook.com/TatsuYTB",
  commandCategory: "Hệ thống",
  usages: "scanlink",
  cooldowns: 30
};

const fs = require("fs-extra");
const path = require("path");

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;

  // Gửi thông báo bắt đầu quét
  await api.sendMessage("🔍 Đang quét toàn bộ file... Vui lòng chờ!", threadID);

  const targetText = "facebook.com/TatsuYTB";
  const results = [];

  // Lấy đường dẫn thư mục gốc của bot (Replit)
  const rootDir = process.cwd();

  // Hàm quét toàn bộ thư mục không bỏ qua gì
  async function scanDirectory(dirPath) {
    try {
      const items = await fs.readdir(dirPath);

      for (const item of items) {
        const fullPath = path.join(dirPath, item);

        try {
          const stats = await fs.stat(fullPath);

          if (stats.isDirectory()) {
            // Quét thư mục con (không bỏ qua thư mục nào)
            await scanDirectory(fullPath);
          } 
          else if (stats.isFile()) {
            try {
              // Đọc file dưới dạng text
              const content = await fs.readFile(fullPath, "utf8");

              if (content.includes(targetText)) {
                // Đếm số lần xuất hiện
                const count = (content.match(new RegExp(targetText, "gi")) || []).length;
                results.push({
                  path: fullPath,
                  count: count
                });
              }
            } catch (err) {
              // Bỏ qua file không đọc được (binary, permission...)
              // Không log để tránh spam
            }
          }
        } catch (err) {
          // Bỏ qua thư mục/file không truy cập được
        }
      }
    } catch (err) {
      // Bỏ qua lỗi
    }
  }

  // Bắt đầu quét
  const startTime = Date.now();
  await scanDirectory(rootDir);
  const endTime = Date.now();
  const scanTime = ((endTime - startTime) / 1000).toFixed(2);

  // Tạo kết quả
  if (results.length === 0) {
    return api.sendMessage(
      `🔍 KẾT QUẢ QUÉT FILE\n\n` +
      `📍 Link tìm kiếm: ${targetText}\n` +
      `📂 Tổng số file tìm thấy: 0\n` +
      `⏱️ Thời gian quét: ${scanTime} giây\n\n` +
      `✅ Không tìm thấy file nào chứa link trên!`,
      threadID,
      messageID
    );
  }

  // Format kết quả
  let resultMsg = `🔍 KẾT QUẢ QUÉT FILE\n\n`;
  resultMsg += `📍 Link tìm kiếm: ${targetText}\n`;
  resultMsg += `📂 Tổng số file tìm thấy: ${results.length}\n`;
  resultMsg += `⏱️ Thời gian quét: ${scanTime} giây\n\n`;
  resultMsg += `📁 DANH SÁCH FILE:\n`;
  resultMsg += `────────────────\n`;

  for (let i = 0; i < Math.min(results.length, 50); i++) { // Giới hạn 50 file để tránh spam
    const file = results[i];
    const relativePath = path.relative(rootDir, file.path);
    resultMsg += `${i + 1}. ${relativePath}\n`;
    resultMsg += `   → Số lần xuất hiện: ${file.count}\n\n`;
  }

  if (results.length > 50) {
    resultMsg += `\n... và ${results.length - 50} file khác.\n`;
    resultMsg += `💡 Dùng "scanlink full" để xem toàn bộ.`;
  }

  // Nếu có arg "full" thì gửi file txt
  if (args[0] === "full" && results.length > 0) {
    const txtPath = path.join(__dirname, "cache", "scanlink_results.txt");
    await fs.ensureDir(path.join(__dirname, "cache"));

    let fullContent = `KẾT QUẢ QUÉT FILE\n`;
    fullContent += `Link tìm kiếm: ${targetText}\n`;
    fullContent += `Thời gian quét: ${scanTime} giây\n`;
    fullContent += `Tổng số file: ${results.length}\n`;
    fullContent += `────────────────────────────────\n\n`;

    for (let i = 0; i < results.length; i++) {
      const file = results[i];
      const relativePath = path.relative(rootDir, file.path);
      fullContent += `${i + 1}. ${relativePath}\n`;
      fullContent += `   Số lần xuất hiện: ${file.count}\n`;
      fullContent += `   Đường dẫn đầy đủ: ${file.path}\n\n`;
    }

    await fs.writeFile(txtPath, fullContent, "utf8");

    return api.sendMessage(
      {
        body: `🔍 Đã tìm thấy ${results.length} file chứa "${targetText}".\n📄 File kết quả đính kèm bên dưới:`,
        attachment: fs.createReadStream(txtPath)
      },
      threadID,
      () => {
        fs.unlink(txtPath).catch(() => {});
      },
      messageID
    );
  }

  // Gửi kết quả
  await api.sendMessage(resultMsg, threadID, messageID);

  // Nếu có nhiều hơn 50 file, gợi ý dùng "full"
  if (results.length > 50) {
    api.sendMessage(
      `💡 Có ${results.length} file. Dùng "scanlink full" để xuất toàn bộ danh sách ra file txt.`,
      threadID,
      messageID
    );
  }
};