module.exports.config = {
  name: "tamquoc",
  version: "4.0.0",
  hasPermssion: 0,
  credits: "Lunar",
  description: "Tam Quốc Diễn Nghĩa - AI Thông Minh",
  commandCategory: "Game",
  usages: "/tamquoc [help|info|phe|chieumoc|muatg|dathanh|giaotranh|nghia|sukien|xephang|taphop|thangtien|tinhhuong|traloi]",
  cooldowns: 5
};

const playerData = new Map();
const playerNationName = new Map();
const pendingSituations = new Map(); // Lưu tình huống đang chờ xử lý

const generals = {
  thuc: [
    { name: "Quan Vũ", power: 98, skill: "Thanh Long Yển Nguyệt - Chém tướng địch giảm 20% sức mạnh", cost: 500000, level: 1, exp: 0, loyalty: 100 },
    { name: "Trương Phi", power: 95, skill: "Hầu tử - Gầm thét khiến địch khiếp sợ", cost: 400000, level: 1, exp: 0, loyalty: 100 },
    { name: "Triệu Vân", power: 96, skill: "Cứu ấu chúa - Bất tử 1 lần/tranh", cost: 450000, level: 1, exp: 0, loyalty: 100 },
    { name: "Gia Cát Lượng", power: 100, skill: "Khổng Minh đèn lồng - Dự đoán thời tiết tăng 30% sát thương", cost: 600000, level: 1, exp: 0, loyalty: 100 },
    { name: "Mã Siêu", power: 94, skill: "Tây Lương thiết kỵ - Xung phong tăng 25% sát thương", cost: 350000, level: 1, exp: 0, loyalty: 100 },
    { name: "Hoàng Trung", power: 92, skill: "Bách bộ xuyên dương - Bắn tỉa giảm 30% máu địch", cost: 320000, level: 1, exp: 0, loyalty: 100 },
    { name: "Ngụy Diên", power: 88, skill: "Phản cốt - Đánh sau tăng 40% sát thương", cost: 280000, level: 1, exp: 0, loyalty: 100 },
    { name: "Khương Duy", power: 90, skill: "Kế thừa y bát - Sao chép kỹ năng địch", cost: 300000, level: 1, exp: 0, loyalty: 100 },
    { name: "Pháp Chính", power: 85, skill: "Hiến kế - Tăng 15% sức mạnh đồng đội", cost: 250000, level: 1, exp: 0, loyalty: 100 },
    { name: "Nghiêm Nhan", power: 83, skill: "Lão tướng - Càng đánh càng mạnh", cost: 220000, level: 1, exp: 0, loyalty: 100 }
  ],
  ngo: [
    { name: "Tôn Sách", power: 92, skill: "Tiểu Bá Vương - Đánh bại địch yếu hơn hồi 30% máu", cost: 400000, level: 1, exp: 0, loyalty: 100 },
    { name: "Chu Du", power: 95, skill: "Hỏa công Xích Bích - Thiêu đốt toàn bộ phe địch", cost: 450000, level: 1, exp: 0, loyalty: 100 },
    { name: "Lục Tốn", power: 90, skill: "Hỏa công Liên Hoàn - Sát thương lan", cost: 350000, level: 1, exp: 0, loyalty: 100 },
    { name: "Cam Ninh", power: 89, skill: "Cẩm Phiên tặc - Đánh lén tăng 50% crit", cost: 300000, level: 1, exp: 0, loyalty: 100 },
    { name: "Thái Sử Từ", power: 88, skill: "Thần tiễn - Bắn 2 phát 1 lần", cost: 280000, level: 1, exp: 0, loyalty: 100 },
    { name: "Hoàng Cái", power: 86, skill: "Khổ nhục kế - Chịu đòn tăng 200% phản đòn", cost: 260000, level: 1, exp: 0, loyalty: 100 },
    { name: "Chu Thái", power: 84, skill: "Cứu chúa - Chắn đòn cho đồng đội", cost: 240000, level: 1, exp: 0, loyalty: 100 },
    { name: "Lã Mông", power: 87, skill: "Cách tân học tập - Copy 20% sức mạnh địch", cost: 270000, level: 1, exp: 0, loyalty: 100 },
    { name: "Hàn Đương", power: 82, skill: "Lão tướng trung thành - Tăng phòng thủ 300%", cost: 230000, level: 1, exp: 0, loyalty: 100 },
    { name: "Từ Thịnh", power: 81, skill: "Trọng giáp - Giảm 50% sát thương", cost: 210000, level: 1, exp: 0, loyalty: 100 }
  ],
  nguy: [
    { name: "Tào Tháo", power: 99, skill: "Manh Đức - Tập hợp đồng minh tăng 15% sức mạnh", cost: 550000, level: 1, exp: 0, loyalty: 100 },
    { name: "Tư Mã Ý", power: 98, skill: "Nhẫn nhục - Chờ thời cơ phản đòn 300%", cost: 500000, level: 1, exp: 0, loyalty: 100 },
    { name: "Hạ Hầu Đôn", power: 92, skill: "Độc nhãn - Mất mắt tăng 200% sát thương", cost: 380000, level: 1, exp: 0, loyalty: 100 },
    { name: "Trương Liêu", power: 93, skill: "Uy chấn Tiêu Dao Tân - Đánh tan đội hình địch", cost: 400000, level: 1, exp: 0, loyalty: 100 },
    { name: "Từ Hoảng", power: 88, skill: "Đại phủ - Chém mạnh gây choáng", cost: 300000, level: 1, exp: 0, loyalty: 100 },
    { name: "Hạ Hầu Uyên", power: 90, skill: "Thần tốc - Đánh trước tăng 50% sát thương", cost: 320000, level: 1, exp: 0, loyalty: 100 },
    { name: "Trương Cáp", power: 89, skill: "Cơ động - Né tránh 40% đòn đánh", cost: 310000, level: 1, exp: 0, loyalty: 100 },
    { name: "Tào Nhân", power: 87, skill: "Phòng thủ kiên cố - Tăng 200% giáp cho đồng minh", cost: 290000, level: 1, exp: 0, loyalty: 100 },
    { name: "Tào Chân", power: 85, skill: "Dũng mãnh - Hồi 20% máu mỗi lượt", cost: 270000, level: 1, exp: 0, loyalty: 100 },
    { name: "Quách Gia", power: 91, skill: "Quỷ tài - Đoán trước bước đi của địch", cost: 340000, level: 1, exp: 0, loyalty: 100 }
  ]
};

const cities = [
  { name: "Lạc Dương", owner: null, defense: 1000, gold: 50000, food: 10000, population: 500000, type: "Kinh đô" },
  { name: "Thành Đô", owner: null, defense: 800, gold: 40000, food: 15000, population: 400000, type: "Phủ" },
  { name: "Kiến Nghiệp", owner: null, defense: 900, gold: 45000, food: 12000, population: 450000, type: "Phủ" },
  { name: "Hứa Xương", owner: null, defense: 850, gold: 42000, food: 11000, population: 420000, type: "Phủ" },
  { name: "Tây Lương", owner: null, defense: 600, gold: 30000, food: 8000, population: 300000, type: "Quận" },
  { name: "Kinh Châu", owner: null, defense: 950, gold: 55000, food: 20000, population: 600000, type: "Trọng trấn" },
  { name: "Duyện Châu", owner: null, defense: 700, gold: 35000, food: 13000, population: 380000, type: "Quận" },
  { name: "Thanh Châu", owner: null, defense: 650, gold: 32000, food: 14000, population: 350000, type: "Quận" },
  { name: "Từ Châu", owner: null, defense: 680, gold: 33000, food: 13500, population: 360000, type: "Quận" },
  { name: "Dương Châu", owner: null, defense: 720, gold: 36000, food: 14500, population: 390000, type: "Quận" }
];

// Hàm tạo tình huống dựa trên tình hình quốc gia
function generateSituation(player) {
  const situations = [];

  // Tính toán chỉ số quốc gia
  const totalPower = player.generals.reduce((sum, g) => sum + g.power, 0);
  const avgLoyalty = player.generals.length > 0 
    ? player.generals.reduce((sum, g) => sum + g.loyalty, 0) / player.generals.length 
    : 100;
  const cityCount = player.cities.length;
  const hasCapital = player.cities.includes("Lạc Dương");

  // Tình huống dựa vào vàng
  if (player.gold < 50000) {
    situations.push({
      title: "💰 KHỐN KHỔ VÌ NGHÈO",
      desc: `Quốc khố chỉ còn ${player.gold.toLocaleString()} vàng, không đủ trả lương cho quan lại và quân lính. Họ đang réo gào đòi nợ. Ngài sẽ làm gì?`,
      context: {
        type: "economic",
        severity: player.gold < 20000 ? "critical" : "serious"
      }
    });
  }

  // Tình huống dựa vào dân số
  if (player.population < 200000) {
    situations.push({
      title: "👥 DÂN SỐ SUY GIẢM",
      desc: `Dân số chỉ còn ${player.population.toLocaleString()} người, nhiều làng mạc bị bỏ hoang. Thiếu nhân lực sản xuất và tuyển quân.`,
      context: {
        type: "demographic",
        severity: player.population < 100000 ? "critical" : "serious"
      }
    });
  }

  // Tình huống dựa vào lương thực
  if (player.food < 10000) {
    situations.push({
      title: "🌾 NẠN ĐÓI ĐE DỌA",
      desc: `Kho lương chỉ còn ${player.food.toLocaleString()} đơn vị, đủ ăn trong 1 tháng. Sắp tới sẽ có nạn đói lớn.`,
      context: {
        type: "food",
        severity: player.food < 5000 ? "critical" : "serious"
      }
    });
  }

  // Tình huống dựa vào trung thành của tướng
  if (avgLoyalty < 60) {
    const disloyalGenerals = player.generals.filter(g => g.loyalty < 50).map(g => g.name).join(", ");
    situations.push({
      title: "⚔️ TƯỚNG SẮP LÀM PHẢN",
      desc: `Các tướng ${disloyalGenerals} đang bí mật liên lạc với phe địch. Họ bất mãn vì không được trọng dụng.`,
      context: {
        type: "loyalty",
        severity: avgLoyalty < 30 ? "critical" : "serious"
      }
    });
  }

  // Tình huống dựa vào số thành
  if (cityCount === 0) {
    situations.push({
      title: "🏰 MẤT NƯỚC",
      desc: "Ngài đã mất hết thành trì! Quân đội tan rã, tướng sĩ bỏ trốn. Làm sao để khôi phục cơ đồ?",
      context: {
        type: "survival",
        severity: "critical"
      }
    });
  } else if (cityCount === 1 && !hasCapital) {
    situations.push({
      title: "⚡ THẾ CÔ ĐƠN",
      desc: "Chỉ còn một thành nhỏ, bị các nước lớn xung quanh dòm ngó. Làm sao để tồn tại?",
      context: {
        type: "survival",
        severity: "serious"
      }
    });
  }

  // Tình huống dựa vào sức mạnh quân sự
  if (totalPower < 200) {
    situations.push({
      title: "🛡️ QUÂN ĐỘI YẾU KÉM",
      desc: `Tổng sức mạnh quân đội chỉ ${totalPower}, yếu nhất trong các nước chư hầu. Nước láng giềng đang lăm le xâm lược.`,
      context: {
        type: "military",
        severity: totalPower < 100 ? "critical" : "serious"
      }
    });
  }

  // Tình huống ngẫu nhiên nếu không có vấn đề gì đặc biệt
  if (situations.length === 0) {
    const randomEvents = [
      {
        title: "🎭 SỨ GIẢ TRIỀU CỐNG",
        desc: `Sứ giả nước ${player.nationName} đi triều cống bị cướp mất vàng. Mất mặt với chư hầu.`,
        context: { type: "diplomatic", severity: "normal" }
      },
      {
        title: "🏹 PHÁT HIỆN MỎ VÀNG",
        desc: "Dân làng phát hiện mỏ vàng lớn ở biên giới. Khai thác hay giữ bí mật?",
        context: { type: "economic", severity: "normal" }
      },
      {
        title: "📜 CỐ NHÂN TÌM ĐẾN",
        desc: "Một ẩn sĩ tài ba tìm đến xin phò tá. Ông ta yêu cầu 50.000 vàng tiền lót tay.",
        context: { type: "recruitment", severity: "normal" }
      }
    ];
    situations.push(randomEvents[Math.floor(Math.random() * randomEvents.length)]);
  }

  return situations[Math.floor(Math.random() * situations.length)];
}

// Hàm đánh giá câu trả lời dựa trên tình hình quốc gia
function evaluateAnswer(situation, playerAnswer, player) {
  const answer = playerAnswer.toLowerCase();
  const context = situation.context;

  let score = 0;
  let feedback = [];
  let rewards = {
    gold: 0,
    food: 0,
    population: 0,
    stability: 0,
    power: 0,
    loyalty: 0
  };

  // Phân tích câu trả lời
  const wordCount = answer.split(" ").length;
  const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0);

  // 1. Đánh giá độ dài và chi tiết
  if (wordCount >= 50) {
    score += 30;
    feedback.push("✓ Kế sách rất chi tiết, có chiều sâu");
  } else if (wordCount >= 30) {
    score += 20;
    feedback.push("✓ Kế sách khá chi tiết");
  } else if (wordCount >= 15) {
    score += 10;
    feedback.push("✓ Kế sách tương đối đầy đủ");
  } else {
    score -= 20;
    feedback.push("❌ Kế sách quá ngắn, thiếu chi tiết");
  }

  // 2. Đánh giá số lượng giải pháp
  if (sentences.length >= 5) {
    score += 20;
    feedback.push("✓ Đưa ra nhiều giải pháp cụ thể");
  } else if (sentences.length >= 3) {
    score += 10;
    feedback.push("✓ Có một vài giải pháp");
  } else {
    score -= 10;
    feedback.push("⚠️ Quá ít giải pháp");
  }

  // 3. Đánh giá dựa trên loại tình huống
  const relevantKeywords = {
    economic: ["vàng", "tiền", "thuế", "kinh tế", "buôn bán", "sản xuất", "khai thác", "mỏ", "lương"],
    military: ["quân", "lính", "đánh", "chiến", "phòng thủ", "tấn công", "binh", "vũ khí"],
    diplomatic: ["sứ", "ngoại giao", "liên minh", "hòa", "thông gia", "cống nạp", "kết nghĩa"],
    demographic: ["dân", "người", "di dân", "khai hoang", "làng", "xã", "phúc lợi"],
    food: ["lương", "thực", "ăn", "đói", "mùa màng", "ruộng", "nông nghiệp"],
    loyalty: ["tướng", "trung thành", "ban thưởng", "phong tước", "trọng dụng", "tin tưởng"],
    survival: ["tồn tại", "sống", "phục quốc", "khôi phục", "ẩn náu", "chờ thời"],
    recruitment: ["chiêu mộ", "tuyển", "hiền tài", "ẩn sĩ", "phò tá", "dụng nhân"]
  };

  const keywords = relevantKeywords[context.type] || [];
  let keywordMatches = 0;

  for (let keyword of keywords) {
    const regex = new RegExp(keyword, "gi");
    const matches = (answer.match(regex) || []).length;
    keywordMatches += matches;
  }

  if (keywordMatches >= 5) {
    score += 30;
    feedback.push(`✓ Hiểu rõ vấn đề ${context.type}`);
  } else if (keywordMatches >= 3) {
    score += 15;
    feedback.push(`✓ Có hiểu biết về ${context.type}`);
  } else if (keywordMatches === 0) {
    score -= 30;
    feedback.push(`❌ Không liên quan đến ${context.type}`);
  }

  // 4. Đánh giá tính khả thi dựa trên nguồn lực
  const goldMentions = (answer.match(/vàng|tiền|gold/gi) || []).length;
  const armyMentions = (answer.match(/quân|lính|binh/gi) || []).length;
  const peopleMentions = (answer.match(/dân|người/gi) || []).length;

  if (goldMentions > 0 && player.gold < 10000) {
    score -= 20;
    feedback.push("⚠️ Dùng vàng nhưng quốc khố đang rỗng");
  }

  if (armyMentions > 0 && player.generals.length === 0) {
    score -= 20;
    feedback.push("⚠️ Dùng quân nhưng không có tướng");
  }

  if (peopleMentions > 0 && player.population < 50000) {
    score -= 20;
    feedback.push("⚠️ Huy động dân nhưng dân số quá ít");
  }

  // 5. Đánh giá dựa trên mức độ nghiêm trọng
  if (context.severity === "critical") {
    if (score >= 50) {
      score += 30;
      feedback.push("✨ Xuất sắc! Giải quyết tốt tình thế ngàn cân treo sợi tóc");
    } else {
      score -= 50;
      feedback.push("💔 Thất bại! Không đủ sức cứu vãn tình thế");
    }
  } else if (context.severity === "serious") {
    if (score >= 40) {
      score += 20;
      feedback.push("🌟 Tốt! Vượt qua khó khăn");
    } else {
      score -= 30;
      feedback.push("😔 Không ổn! Tình hình sẽ xấu đi");
    }
  }

  // Tính điểm cuối cùng (giới hạn 0-100)
  score = Math.max(0, Math.min(100, score));

  // Tính phần thưởng dựa trên điểm số và tình huống
  if (score >= 70) {
    // Hưng thịnh
    rewards.gold = Math.floor(player.gold * 0.3);
    rewards.food = Math.floor(player.food * 0.3);
    rewards.population = Math.floor(player.population * 0.1);
    rewards.stability = 50;
    rewards.power = 100;
    rewards.loyalty = 20;

    return {
      passed: true,
      score: score,
      feedback: `🎉 ĐẠI THẮNG! Quốc gia hưng thịnh!\n\n${feedback.join("\n")}\n\nĐiểm: ${score}/100`,
      rewards: rewards,
      prosperity: true
    };
  } else if (score >= 50) {
    // Bình thường
    rewards.gold = Math.floor(player.gold * 0.1);
    rewards.food = Math.floor(player.food * 0.1);
    rewards.population = Math.floor(player.population * 0.05);
    rewards.stability = 20;
    rewards.power = 30;
    rewards.loyalty = 10;

    return {
      passed: true,
      score: score,
      feedback: `👍 TẠM ỔN! Vượt qua thử thách!\n\n${feedback.join("\n")}\n\nĐiểm: ${score}/100`,
      rewards: rewards,
      prosperity: false
    };
  } else {
    // Thất bại
    return {
      passed: false,
      score: score,
      feedback: `💔 THẤT BẠI! Quốc gia suy vong!\n\n${feedback.join("\n")}\n\nĐiểm: ${score}/100`,
      punishment: {
        gold: -Math.floor(player.gold * 0.5),
        food: -Math.floor(player.food * 0.5),
        population: -Math.floor(player.population * 0.3),
        stability: -50,
        cities: player.cities.length > 0 ? -1 : 0
      }
    };
  }
}

module.exports.run = async ({ event, api, args }) => {
  const { threadID, messageID, senderID, body } = event;
  const action = args[0]?.toLowerCase() || "help";

  if (!playerData.has(senderID)) {
    playerData.set(senderID, {
      phe: null,
      gold: 200000,
      generals: [],
      cities: [],
      level: 1,
      exp: 0,
      nghiaHuynh: [],
      battles: 0,
      nationName: null,
      food: 50000,
      population: 500000,
      stability: 100,
      alliances: [],
      achievements: [],
      history: []
    });
  }

  const player = playerData.get(senderID);

  // XỬ LÝ TÌNH HUỐNG ĐANG CHỜ - KHÔNG CẦN LỆNH
  if (pendingSituations.has(senderID) && !body.startsWith("/")) {
    // Người dùng đang trả lời tình huống mà không dùng lệnh
    const pending = pendingSituations.get(senderID);
    const userAnswer = body;

    // Gửi tin nhắn thông báo đang xử lý
    api.sendMessage("⏳ Đang thỉnh ý AI đánh giá kế sách của ngài...", threadID);

    const result = evaluateAnswer(pending.situation, userAnswer, player);

    // Lưu vào lịch sử
    player.history.push({
      situation: pending.situation.title,
      answer: userAnswer,
      score: result.score,
      date: new Date().toLocaleString()
    });

    if (result.passed) {
      // Cộng thưởng
      player.gold += result.rewards.gold;
      player.food += result.rewards.food;
      player.population += result.rewards.population;
      player.stability += result.rewards.stability;

      // Tăng sức mạnh và trung thành cho tướng
      if (player.generals.length > 0) {
        player.generals = player.generals.map(g => ({
          ...g,
          power: g.power + Math.floor(result.rewards.power / player.generals.length),
          loyalty: Math.min(100, g.loyalty + result.rewards.loyalty)
        }));
      }

      // Nếu hưng thịnh, thêm thành mới
      if (result.prosperity) {
        const availableCities = cities.filter(c => !c.owner && !player.cities.includes(c.name));
        if (availableCities.length > 0) {
          const newCity = availableCities[Math.floor(Math.random() * availableCities.length)];
          player.cities.push(newCity.name);
          newCity.owner = senderID;

          api.sendMessage(
            `✨ QUỐC GIA HƯNG THỊNH!\n\n` +
            `${result.feedback}\n\n` +
            `🏆 PHẦN THƯỞNG LỚN:\n` +
            `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
            `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
            `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
            `⭐ Ổn định: +${result.rewards.stability}\n` +
            `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
            `🤝 Trung thành: +${result.rewards.loyalty}\n\n` +
            `🏰 CHIẾM THÊM THÀNH: ${newCity.name}!`,
            threadID, messageID
          );
        } else {
          api.sendMessage(
            `✨ QUỐC GIA HƯNG THỊNH!\n\n` +
            `${result.feedback}\n\n` +
            `🏆 PHẦN THƯỞNG LỚN:\n` +
            `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
            `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
            `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
            `⭐ Ổn định: +${result.rewards.stability}\n` +
            `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
            `🤝 Trung thành: +${result.rewards.loyalty}`,
            threadID, messageID
          );
        }
      } else {
        api.sendMessage(
          `✅ VƯỢT QUA THỬ THÁCH!\n\n` +
          `${result.feedback}\n\n` +
          `🏆 PHẦN THƯỞNG:\n` +
          `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
          `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
          `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
          `⭐ Ổn định: +${result.rewards.stability}\n` +
          `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
          `🤝 Trung thành: +${result.rewards.loyalty}`,
          threadID, messageID
        );
      }

      player.achievements.push({
        title: pending.situation.title,
        score: result.score,
        prosperity: result.prosperity,
        date: new Date().toLocaleString()
      });

    } else {
      // Phạt
      player.gold += result.punishment.gold;
      player.food += result.punishment.food;
      player.population += result.punishment.population;
      player.stability += result.punishment.stability;

      // Giảm trung thành của tướng
      player.generals = player.generals.map(g => ({
        ...g,
        loyalty: Math.max(0, g.loyalty - 30)
      }));

      let cityLost = "";
      if (result.punishment.cities < 0 && player.cities.length > 0) {
        const lostCity = player.cities.pop();
        cityLost = `\n🏰 Mất thành: ${lostCity}`;

        // Cập nhật chủ sở hữu thành
        const cityData = cities.find(c => c.name === lostCity);
        if (cityData) cityData.owner = null;
      }

      api.sendMessage(
        `💔 QUỐC GIA SUY VONG!\n\n` +
        `${result.feedback}\n\n` +
        `⚡ HẬU QUẢ:\n` +
        `💰 Vàng: ${result.punishment.gold.toLocaleString()}\n` +
        `🌾 Lương: ${result.punishment.food.toLocaleString()}\n` +
        `👥 Dân: ${result.punishment.population.toLocaleString()}\n` +
        `⭐ Ổn định: ${result.punishment.stability}\n` +
        `🤝 Trung thành tướng: -30${cityLost}`,
        threadID, messageID
      );

      // Kiểm tra nếu quốc gia sụp đổ hoàn toàn
      if (player.cities.length === 0 || player.population <= 0 || player.stability <= 0) {
        playerData.delete(senderID);
        playerNationName.delete(player.nationName);
        api.sendMessage(
          `☠️ QUỐC GIA DIỆT VONG!\n\n` +
          `Ngài đã đánh mất đất nước! Hãy bắt đầu lại từ đầu.`,
          threadID, messageID
        );
      }
    }

    pendingSituations.delete(senderID);
    return;
  }

  // XỬ LÝ LỆNH TRALOI
  if (action === "traloi") {
    if (!pendingSituations.has(senderID)) {
      return api.sendMessage("❌ Bạn không có tình huống nào đang chờ xử lý! Hãy dùng /tamquoc tinhhuong trước.", threadID, messageID);
    }

    const answer = args.slice(1).join(" ");
    if (!answer) {
      return api.sendMessage("❌ Vui lòng nhập câu trả lời!\nVí dụ: /tamquoc traloi Kế sách của thần là...", threadID, messageID);
    }

    const pending = pendingSituations.get(senderID);

    // Gửi tin nhắn thông báo đang xử lý
    api.sendMessage("⏳ Đang thỉnh ý AI đánh giá kế sách của ngài...", threadID);

    const result = evaluateAnswer(pending.situation, answer, player);

    // Lưu vào lịch sử
    player.history.push({
      situation: pending.situation.title,
      answer: answer,
      score: result.score,
      date: new Date().toLocaleString()
    });

    if (result.passed) {
      // Cộng thưởng
      player.gold += result.rewards.gold;
      player.food += result.rewards.food;
      player.population += result.rewards.population;
      player.stability += result.rewards.stability;

      // Tăng sức mạnh và trung thành cho tướng
      if (player.generals.length > 0) {
        player.generals = player.generals.map(g => ({
          ...g,
          power: g.power + Math.floor(result.rewards.power / player.generals.length),
          loyalty: Math.min(100, g.loyalty + result.rewards.loyalty)
        }));
      }

      // Nếu hưng thịnh, thêm thành mới
      if (result.prosperity) {
        const availableCities = cities.filter(c => !c.owner && !player.cities.includes(c.name));
        if (availableCities.length > 0) {
          const newCity = availableCities[Math.floor(Math.random() * availableCities.length)];
          player.cities.push(newCity.name);
          newCity.owner = senderID;

          api.sendMessage(
            `✨ QUỐC GIA HƯNG THỊNH!\n\n` +
            `${result.feedback}\n\n` +
            `🏆 PHẦN THƯỞNG LỚN:\n` +
            `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
            `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
            `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
            `⭐ Ổn định: +${result.rewards.stability}\n` +
            `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
            `🤝 Trung thành: +${result.rewards.loyalty}\n\n` +
            `🏰 CHIẾM THÊM THÀNH: ${newCity.name}!`,
            threadID, messageID
          );
        } else {
          api.sendMessage(
            `✨ QUỐC GIA HƯNG THỊNH!\n\n` +
            `${result.feedback}\n\n` +
            `🏆 PHẦN THƯỞNG LỚN:\n` +
            `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
            `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
            `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
            `⭐ Ổn định: +${result.rewards.stability}\n` +
            `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
            `🤝 Trung thành: +${result.rewards.loyalty}`,
            threadID, messageID
          );
        }
      } else {
        api.sendMessage(
          `✅ VƯỢT QUA THỬ THÁCH!\n\n` +
          `${result.feedback}\n\n` +
          `🏆 PHẦN THƯỞNG:\n` +
          `💰 Vàng: +${result.rewards.gold.toLocaleString()}\n` +
          `🌾 Lương: +${result.rewards.food.toLocaleString()}\n` +
          `👥 Dân: +${result.rewards.population.toLocaleString()}\n` +
          `⭐ Ổn định: +${result.rewards.stability}\n` +
          `🏹 Sức mạnh tướng: +${player.generals.length > 0 ? Math.floor(result.rewards.power / player.generals.length) : 0}\n` +
          `🤝 Trung thành: +${result.rewards.loyalty}`,
          threadID, messageID
        );
      }

      player.achievements.push({
        title: pending.situation.title,
        score: result.score,
        prosperity: result.prosperity,
        date: new Date().toLocaleString()
      });

    } else {
      // Phạt
      player.gold += result.punishment.gold;
      player.food += result.punishment.food;
      player.population += result.punishment.population;
      player.stability += result.punishment.stability;

      // Giảm trung thành của tướng
      player.generals = player.generals.map(g => ({
        ...g,
        loyalty: Math.max(0, g.loyalty - 30)
      }));

      let cityLost = "";
      if (result.punishment.cities < 0 && player.cities.length > 0) {
        const lostCity = player.cities.pop();
        cityLost = `\n🏰 Mất thành: ${lostCity}`;

        // Cập nhật chủ sở hữu thành
        const cityData = cities.find(c => c.name === lostCity);
        if (cityData) cityData.owner = null;
      }

      api.sendMessage(
        `💔 QUỐC GIA SUY VONG!\n\n` +
        `${result.feedback}\n\n` +
        `⚡ HẬU QUẢ:\n` +
        `💰 Vàng: ${result.punishment.gold.toLocaleString()}\n` +
        `🌾 Lương: ${result.punishment.food.toLocaleString()}\n` +
        `👥 Dân: ${result.punishment.population.toLocaleString()}\n` +
        `⭐ Ổn định: ${result.punishment.stability}\n` +
        `🤝 Trung thành tướng: -30${cityLost}`,
        threadID, messageID
      );

      // Kiểm tra nếu quốc gia sụp đổ hoàn toàn
      if (player.cities.length === 0 || player.population <= 0 || player.stability <= 0) {
        playerData.delete(senderID);
        playerNationName.delete(player.nationName);
        api.sendMessage(
          `☠️ QUỐC GIA DIỆT VONG!\n\n` +
          `Ngài đã đánh mất đất nước! Hãy bắt đầu lại từ đầu.`,
          threadID, messageID
        );
      }
    }

    pendingSituations.delete(senderID);
    return;
  }

  switch(action) {
    case "help":
      return api.sendMessage(
        "🏮 TAM QUỐC DIỄN NGHĨA 🏮\n\n" +
        "📌 LỆNH CƠ BẢN:\n" +
        "› /tamquoc phe [thuc|ngo|nguy] [tên_quốc] - Chọn phe và đặt tên nước\n" +
        "› /tamquoc info - Xem thông tin quốc gia\n" +
        "› /tamquoc chieumoc - Xem danh sách tướng\n" +
        "› /tamquoc muatg [tên tướng] - Mua tướng\n" +
        "› /tamquoc dathanh [tên thành] - Đánh thành\n" +
        "› /tamquoc giaotranh [tên_quốc] - Giao tranh\n" +
        "› /tamquoc nghia [tên_quốc] - Kết nghĩa\n\n" +
        "🤖 LỆNH ĐẶC BIỆT:\n" +
        "› /tamquoc tinhhuong - Đối mặt với tình huống (dựa trên tình hình thực tế)\n" +
        "› /tamquoc traloi [câu trả lời] - Trả lời tình huống đang chờ\n" +
        "› /tamquoc lichsu - Xem lịch sử xử lý tình huống\n" +
        "› /tamquoc thanhtich - Xem thành tích đã đạt được\n\n" +
        "💡 LƯU Ý QUAN TRỌNG:\n" +
        "• Tình huống được tạo dựa trên tình hình thực tế của quốc gia bạn\n" +
        "• Nếu qua được, quốc gia HƯNG THỊNH và nhận thưởng lớn\n" +
        "• Nếu không qua, quốc gia SUY VONG và mất mát nặng\n" +
        "• Hãy trình bày kế sách chi tiết, có nhiều giải pháp cụ thể!",
        threadID, messageID
      );

    case "tinhhuong":
      if (!player.phe || !player.nationName) {
        return api.sendMessage("❌ Bạn cần chọn phe và đặt tên nước trước!", threadID, messageID);
      }

      const situation = generateSituation(player);
      pendingSituations.set(senderID, { situation: situation });

      return api.sendMessage(
        `🤖 AI TAM QUỐC - TÌNH HUỐNG ĐẶC BIỆT\n\n` +
        `🏰 Quốc gia: ${player.nationName}\n` +
        `📊 Cấp độ: ${player.level}\n` +
        `💰 Vàng: ${player.gold.toLocaleString()}\n` +
        `👥 Dân số: ${player.population.toLocaleString()}\n` +
        `⭐ Ổn định: ${player.stability}\n\n` +
        `🎯 ${situation.title}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `${situation.desc}\n\n` +
        `⚠️ Mức độ: ${situation.context.severity === "critical" ? "NGUY CẤP" : situation.context.severity === "serious" ? "NGHIÊM TRỌNG" : "BÌNH THƯỜNG"}\n\n` +
        `📝 HÃY TRÌNH BÀY KẾ SÁCH CỦA NGÀI:\n` +
        `(Dùng /tamquoc traloi [câu trả lời] để trả lời)`,
        threadID, messageID
      );

    case "lichsu":
      if (player.history.length === 0) {
        return api.sendMessage("📜 Chưa có lịch sử xử lý tình huống nào!", threadID, messageID);
      }

      let historyMsg = "📜 LỊCH SỬ XỬ LÝ TÌNH HUỐNG:\n\n";
      player.history.slice(-5).reverse().forEach((h, i) => {
        historyMsg += `${i+1}. ${h.situation}\n`;
        historyMsg += `   📊 Điểm: ${h.score}/100\n`;
        historyMsg += `   📅 ${h.date}\n\n`;
      });

      return api.sendMessage(historyMsg, threadID, messageID);

    case "thanhtich":
      if (player.achievements.length === 0) {
        return api.sendMessage("🏆 Chưa có thành tích nào!", threadID, messageID);
      }

      let achievementMsg = "🏆 THÀNH TÍCH ĐẠT ĐƯỢC:\n\n";
      player.achievements.slice(-5).reverse().forEach((a, i) => {
        achievementMsg += `${i+1}. ${a.title}\n`;
        achievementMsg += `   📊 Điểm: ${a.score}/100\n`;
        if (a.prosperity) achievementMsg += `   ✨ QUỐC GIA HƯNG THỊNH\n`;
        achievementMsg += `   📅 ${a.date}\n\n`;
      });

      return api.sendMessage(achievementMsg, threadID, messageID);

    case "phe":
      const phe = args[1]?.toLowerCase();
      const nationName = args[2]?.toLowerCase();

      if (!phe || !["thuc", "ngo", "nguy"].includes(phe)) {
        return api.sendMessage("❌ Chọn phe: thuc, ngo, nguy\nVí dụ: /tamquoc phe thuc daiviet", threadID, messageID);
      }

      if (!nationName) {
        return api.sendMessage("❌ Bạn cần nhập tên quốc gia (không dấu, không viết hoa)", threadID, messageID);
      }

      for (let [id, data] of playerData) {
        if (data.nationName === nationName) {
          return api.sendMessage(`❌ Tên quốc gia "${nationName}" đã được sử dụng!`, threadID, messageID);
        }
      }

      player.phe = phe;
      player.nationName = nationName;
      playerNationName.set(nationName, senderID);

      return api.sendMessage(
        `✅ ĐĂNG KÝ THÀNH CÔNG!\n\n` +
        `🏰 Quốc gia: ${nationName}\n` +
        `⚔️ Phe: ${phe.toUpperCase()}\n` +
        `💰 Vàng khởi nghiệp: 200.000\n` +
        `👥 Dân số: 500.000\n` +
        `🌾 Lương thực: 50.000\n\n` +
        `Hãy dùng /tamquoc tinhhuong để đối mặt với thử thách đầu tiên!`,
        threadID, messageID
      );

    case "info":
      const totalPower = player.generals.reduce((sum, g) => sum + g.power, 0);
      const avgLoyalty = player.generals.length > 0 
        ? Math.floor(player.generals.reduce((sum, g) => sum + g.loyalty, 0) / player.generals.length) 
        : 0;

      return api.sendMessage(
        `🏰 THÔNG TIN QUỐC GIA ${player.nationName?.toUpperCase() || "CHƯA ĐẶT TÊN"}\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `⚔️ Phe: ${player.phe?.toUpperCase() || "Chưa chọn"}\n` +
        `📊 Cấp độ: ${player.level}\n` +
        `✨ EXP: ${player.exp}\n\n` +
        `💰 TÀI NGUYÊN:\n` +
        `• Vàng: ${player.gold.toLocaleString()}\n` +
        `• Lương thực: ${player.food.toLocaleString()}\n` +
        `• Dân số: ${player.population.toLocaleString()}\n` +
        `• Ổn định: ${player.stability}/100\n\n` +
        `⚡ QUÂN SỰ:\n` +
        `• Tướng lĩnh: ${player.generals.length}\n` +
        `• Sức mạnh: ${totalPower}\n` +
        `• Trung thành TB: ${avgLoyalty}\n\n` +
        `🏰 LÃNH THỔ:\n` +
        `• Thành trì: ${player.cities.length}\n` +
        `• Danh sách: ${player.cities.join(", ") || "Chưa có"}\n\n` +
        `🤝 NGOẠI GIAO:\n` +
        `• Nghĩa huynh: ${player.nghiaHuynh.length}\n` +
        `• Giao tranh: ${player.battles}\n` +
        `• Thành tích: ${player.achievements.length}`,
        threadID, messageID
      );

    // Các case khác giữ nguyên...
    default:
      return api.sendMessage("❌ Lệnh không hợp lệ! Dùng /tamquoc help", threadID, messageID);
  }
};