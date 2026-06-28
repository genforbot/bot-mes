module.exports.config = {
  name: "haiquan",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Lunar",
  description: "Hải quan - Bắt hàng lậu hoặc buôn lậu",
  commandCategory: "Game",
  usages: "/haiquan [help|phe|kiemtra|buon|nangcap|thoathiem]",
  cooldowns: 5
};

const playerHaiquan = new Map();

module.exports.run = async ({ event, api, Currencies, args }) => {
  const { threadID, messageID, senderID } = event;
  const action = args[0]?.toLowerCase() || "help";

  if (!playerHaiquan.has(senderID)) {
    playerHaiquan.set(senderID, {
      phe: null, // "haiq" or "buon"
      level: 1,
      reputation: 50,
      money: 100000,
      contraband: [],
      caught: 0,
      successful: 0
    });
  }

  const player = playerHaiquan.get(senderID);

  switch(action) {
    case "help":
      return api.sendMessage(
        "🚢 HẢI QUAN - BUÔN LẬU 🚢\n\n" +
        "📌 CHỌN PHE:\n" +
        "› /haiquan phe haiq - Nhập vai hải quan\n" +
        "› /haiquan phe buon - Nhập vai buôn lậu\n\n" +
        "📌 LỆNH:\n" +
        "› /haiquan kiemtra - Kiểm tra hàng (hải quan)\n" +
        "› /haiquan buon [hàng] [số tiền] - Buôn lậu\n" +
        "› /haiquan nangcap - Nâng cấp thiết bị\n" +
        "› /haiquan thoathiem - Thỏa hiệp với phe kia\n" +
        "› /haiquan info - Xem thông tin",
        threadID, messageID
      );

    case "phe":
      const phe = args[1]?.toLowerCase();
      if (!phe || !["haiq", "buon"].includes(phe)) {
        return api.sendMessage("❌ Chọn phe: haiq hoặc buon", threadID, messageID);
      }
      player.phe = phe;
      return api.sendMessage(
        phe === "haiq" ? 
        "✅ Bạn là HẢI QUAN - Bắt hàng lậu!" : 
        "✅ Bạn là BUÔN LẬU - Trốn hải quan!",
        threadID, messageID
      );

    case "kiemtra":
      if (player.phe !== "haiq") {
        return api.sendMessage("❌ Bạn không phải hải quan!", threadID, messageID);
      }

      const random = Math.random();
      if (random < 0.3) {
        const fine = Math.floor(Math.random() * 50000) + 10000;
        player.money += fine;
        player.caught++;

        return api.sendMessage(
          `🚨 BẮT ĐƯỢC HÀNG LẬU!\n` +
          `💰 Phạt: ${fine.toLocaleString()}$`,
          threadID, messageID
        );
      } else {
        return api.sendMessage(
          "✅ Không phát hiện vi phạm",
          threadID, messageID
        );
      }

    case "buon":
      if (player.phe !== "buon") {
        return api.sendMessage("❌ Bạn không phải dân buôn!", threadID, messageID);
      }

      const amount = parseInt(args[2]);
      if (isNaN(amount) || amount > player.money) {
        return api.sendMessage("❌ Số tiền không hợp lệ!", threadID, messageID);
      }

      player.money -= amount;

      const success = Math.random() < (player.reputation / 100);

      if (success) {
        const profit = amount * 2;
        player.money += profit;
        player.successful++;

        return api.sendMessage(
          `🎉 BUÔN LẬU THÀNH CÔNG!\n` +
          `Vốn: ${amount.toLocaleString()}$\n` +
          `Lời: ${(profit - amount).toLocaleString()}$`,
          threadID, messageID
        );
      } else {
        player.caught++;
        player.reputation -= 10;

        return api.sendMessage(
          `😭 BỊ BẮT! Mất trắng ${amount.toLocaleString()}$`,
          threadID, messageID
        );
      }

    case "thoathiem":
      if (player.reputation < 30) {
        return api.sendMessage("❌ Uy tín quá thấp để thỏa hiệp!", threadID, messageID);
      }

      const bribe = Math.floor(Math.random() * 50000) + 10000;

      if (player.money < bribe) {
        return api.sendMessage(`❌ Cần ${bribe.toLocaleString()}$ để thỏa hiệp!`, threadID, messageID);
      }

      player.money -= bribe;
      player.reputation += 20;

      return api.sendMessage(
        `🤝 THỎA HIỆP THÀNH CÔNG!\n` +
        `Mất: ${bribe.toLocaleString()}$\n` +
        `Uy tín: +20`,
        threadID, messageID
      );
  }
};