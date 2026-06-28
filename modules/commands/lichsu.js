module.exports.config = {
  name: "lichsu",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Lunar",
  description: "Du hành thời gian - Gặp gỡ nhân vật lịch sử",
  commandCategory: "Game",
  usages: "/lichsu [help|dulich|gapgo|thaydoi|covat]",
  cooldowns: 5
};

const historicalFigures = [
  {
    name: "Hai Bà Trưng",
    era: "40 - 43",
    location: "Mê Linh",
    gift: "Nỏ thần",
    dialogue: "Hỡi các con dân Việt, hãy cùng ta đánh đuổi giặc Tô!"
  },
  {
    name: "Ngô Quyền",
    era: "938",
    location: "Sông Bạch Đằng",
    gift: "Cọc gỗ",
    dialogue: "Ta đã đánh tan quân Nam Hán trên sông Bạch Đằng!"
  },
  {
    name: "Trần Hưng Đạo",
    era: "1288",
    location: "Vạn Kiếp",
    gift: "Binh thư yếu lược",
    dialogue: "Vua tôi đồng lòng, anh em hòa thuận, cả nước chung sức - ắt đánh tan quân Nguyên!"
  },
  {
    name: "Lê Lợi",
    era: "1428",
    location: "Lam Sơn",
    gift: "Gươm thần",
    dialogue: "Ta đã trả gươm cho Rùa thần, đất nước thanh bình!"
  },
  {
    name: "Quang Trung",
    era: "1789",
    location: "Đống Đa",
    gift: "Chiến bào",
    dialogue: "Đánh cho để dài tóc, đánh cho để đen răng!"
  },
  {
    name: "Bác Hồ",
    era: "1945",
    location: "Quảng trường Ba Đình",
    gift: "Tuyên ngôn độc lập",
    dialogue: "Không có gì quý hơn độc lập tự do!"
  }
];

const playerTime = new Map();

module.exports.run = async ({ event, api, Currencies, args }) => {
  const { threadID, messageID, senderID } = event;
  const action = args[0]?.toLowerCase() || "help";

  if (!playerTime.has(senderID)) {
    playerTime.set(senderID, {
      currentEra: "2024",
      artifacts: [],
      metPeople: [],
      timeline: [],
      energy: 100,
      money: 100000
    });
  }

  const player = playerTime.get(senderID);

  switch(action) {
    case "help":
      return api.sendMessage(
        "⏳ MÁY DU HÀNH THỜI GIAN ⏳\n\n" +
        "📌 LỆNH:\n" +
        "› /lichsu dulich [thời đại] - Du lịch quá khứ\n" +
        "› /lichsu gapgo - Gặp nhân vật lịch sử\n" +
        "› /lichsu thaydoi [hành động] - Thay đổi lịch sử\n" +
        "› /lichsu covat - Xem cổ vật thu thập\n" +
        "› /lichsu info - Thông tin du hành",
        threadID, messageID
      );

    case "dulich":
      if (player.energy < 10) {
        return api.sendMessage("❌ Hết năng lượng!", threadID, messageID);
      }

      player.energy -= 10;
      const randomFigure = historicalFigures[Math.floor(Math.random() * historicalFigures.length)];
      player.currentEra = randomFigure.era;

      return api.sendMessage(
        `🌀 ĐANG DU HÀNH...\n\n` +
        `📍 Thời đại: ${randomFigure.era}\n` +
        `📍 Địa điểm: ${randomFigure.location}\n` +
        `💫 Nhân vật: ${randomFigure.name}\n\n` +
        `Dùng /lichsu gapgo để gặp nhân vật!`,
        threadID, messageID
      );

    case "gapgo":
      const figure = historicalFigures.find(f => f.era === player.currentEra);
      if (!figure) {
        return api.sendMessage("❌ Chưa du lịch đến thời đại nào!", threadID, messageID);
      }

      if (player.metPeople.includes(figure.name)) {
        return api.sendMessage(`Bạn đã gặp ${figure.name} rồi!`, threadID, messageID);
      }

      player.metPeople.push(figure.name);
      player.artifacts.push({
        name: figure.gift,
        era: figure.era,
        from: figure.name
      });

      return api.sendMessage(
        `💬 ${figure.name}: "${figure.dialogue}"\n\n` +
        `🎁 Bạn nhận được: ${figure.gift}`,
        threadID, messageID
      );

    case "thaydoi":
      const action2 = args.slice(1).join(" ");

      if (player.energy < 30) {
        return api.sendMessage("❌ Cần 30 năng lượng để thay đổi lịch sử!", threadID, messageID);
      }

      player.energy -= 30;

      const paradox = Math.random() < 0.3;

      if (paradox) {
        player.money = Math.floor(player.money * 0.5);
        return api.sendMessage(
          "⚠️ NGHỊCH LÝ THỜI GIAN!\n" +
          "Bạn đã tạo ra thực tại song song!\n" +
          "💰 Mất 50% tài sản!",
          threadID, messageID
        );
      }

      player.timeline.push({
        action: action2,
        era: player.currentEra,
        success: true
      });

      const reward = Math.floor(Math.random() * 100000) + 50000;
      player.money += reward;

      return api.sendMessage(
        "✅ LỊCH SỬ THAY ĐỔI!\n" +
        `Bạn đã ${action2}\n` +
        `💰 Nhận: ${reward.toLocaleString()}$`,
        threadID, messageID
      );

    case "covat":
      if (player.artifacts.length === 0) {
        return api.sendMessage("❌ Chưa có cổ vật nào!", threadID, messageID);
      }

      let msg = "🏺 BẢO TÀNG CỔ VẬT 🏺\n\n";
      player.artifacts.forEach((a, i) => {
        msg += `${i+1}. ${a.name}\n`;
        msg += `   Thời: ${a.era}\n`;
        msg += `   Từ: ${a.from}\n\n`;
      });

      return api.sendMessage(msg, threadID, messageID);

    case "info":
      return api.sendMessage(
        "⏳ THÔNG TIN DU HÀNH ⏳\n\n" +
        `📍 Hiện tại: ${player.currentEra}\n` +
        `⚡ Năng lượng: ${player.energy}/100\n` +
        `💰 Tiền: ${player.money.toLocaleString()}$\n` +
        `🏺 Cổ vật: ${player.artifacts.length}\n` +
        `👤 Đã gặp: ${player.metPeople.length} nhân vật\n` +
        `📜 Sự kiện đã thay đổi: ${player.timeline.length}`,
        threadID, messageID
      );
  }
};