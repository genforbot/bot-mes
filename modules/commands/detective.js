module.exports.config = {
  name: "detective",
  version: "3.5.0",
  hasPermssion: 0,
  credits: "Lunar",
  description: "Thám tử",
  commandCategory: "Game",
  usages: "/detective [new|join|investigate|clues|solve|quit]",
  cooldowns: 3
};

const axios = require('axios');
const activeCases = new Map(); // Vụ án đang chơi
const caseList = new Map(); // Danh sách vụ án có sẵn

// CẤU HÌNH OPENROUTER API
const OPENROUTER_API_KEY = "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";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEEPSEEK_MODEL = "deepseek/deepseek-v3.2"; // Model FREE VIP

// Cache để tránh gọi API liên tục
const caseCache = new Map();

// Hàm gọi OpenRouter API
async function callOpenRouter(prompt, systemPrompt = "Bạn là AI tạo vụ án trinh thám chuyên nghiệp.") {
  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://www.facebook.com', // Thay bằng domain của bạn
          'X-Title': 'Messenger Detective Game'
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("OpenRouter API Error:", error.response?.data || error.message);
    throw error;
  }
}

module.exports.run = async ({ event, api, args, Users }) => {
  const { threadID, messageID, senderID } = event;
  const action = args[0]?.toLowerCase() || "help";
  const userName = (await Users.getData(senderID)).name || "Người chơi";

  // ==================== HELP ====================
  if (action === "help") {
    return api.sendMessage(
      "🕵️ DETECTIVE - PHÁ ÁN 🕵️\n\n" +
      "📌 CÁCH CHƠI:\n" +
      "• DEEPSEEK AI sẽ tạo ra vụ án bí ẩn\n" +
      "• Bạn điều tra, thu thập manh mối\n" +
      "• Tìm ra hung thủ để qua ải\n\n" +

      "🔍 CÁC LỆNH:\n" +
      "├ /detective new - Bắt đầu vụ án mới (AI tạo)\n" +
      "├ /detective list - Xem danh sách vụ án\n" +
      "├ /detective join [ID] - Tham gia vụ án\n" +
      "├ /detective info - Xem thông tin vụ án\n" +
      "├ /detective investigate [địa điểm] - Tìm manh mối\n" +
      "├ /detective clues - Xem manh mối đã có\n" +
      "├ /detective suspects - Xem nghi phạm\n" +
      "├ /detective interrogate [tên] - Thẩm vấn\n" +
      "├ /detective solve [tên] - Đưa ra lời giải\n" +
      "├ /detective quit - Bỏ cuộc",
      threadID, messageID
    );
  }

  // ==================== NEW CASE (AI TẠO) ====================
  if (action === "new") {
    const loading = await api.sendMessage("⏳ DEEPSEEK AI đang tạo vụ án mới...", threadID);

    try {
      const prompt = `Tạo một vụ án mạng bí ẩn với các thông tin sau (trả về JSON thuần túy, không giải thích):
      {
        "title": "Tên vụ án hấp dẫn",
        "scene": "Bối cảnh xảy ra án mạng (địa điểm, thời gian, tình huống)",
        "victim": {
          "name": "Tên nạn nhân",
          "age": "Tuổi",
          "job": "Nghề nghiệp",
          "description": "Mô tả về nạn nhân"
        },
        "suspects": [
          {
            "name": "Tên nghi phạm 1",
            "age": "Tuổi",
            "job": "Nghề nghiệp",
            "relationship": "Quan hệ với nạn nhân",
            "motive": "Động cơ có thể",
            "alibi": "Bằng chứng ngoại phạm",
            "personality": "Tính cách"
          },
          {
            "name": "Tên nghi phạm 2",
            "age": "Tuổi",
            "job": "Nghề nghiệp",
            "relationship": "Quan hệ với nạn nhân",
            "motive": "Động cơ có thể",
            "alibi": "Bằng chứng ngoại phạm",
            "personality": "Tính cách"
          },
          {
            "name": "Tên nghi phạm 3",
            "age": "Tuổi",
            "job": "Nghề nghiệp",
            "relationship": "Quan hệ với nạn nhân",
            "motive": "Động cơ có thể",
            "alibi": "Bằng chứng ngoại phạm",
            "personality": "Tính cách"
          },
          {
            "name": "Tên nghi phạm 4",
            "age": "Tuổi",
            "job": "Nghề nghiệp",
            "relationship": "Quan hệ với nạn nhân",
            "motive": "Động cơ có thể",
            "alibi": "Bằng chứng ngoại phạm",
            "personality": "Tính cách"
          }
        ],
        "real_killer": "Tên hung thủ thật (phải trùng với 1 trong 4 nghi phạm)",
        "murder_weapon": "Hung khí",
        "murder_time": "Thời gian gây án",
        "murder_location": "Địa điểm gây án",
        "clues": [
          {
            "location": "Địa điểm 1 (vd: Phòng khách)",
            "description": "Manh mối tìm thấy ở đây",
            "importance": "cao/thấp"
          },
          {
            "location": "Địa điểm 2 (vd: Phòng ngủ)",
            "description": "Manh mối tìm thấy ở đây",
            "importance": "cao/thấp"
          },
          {
            "location": "Địa điểm 3 (vd: Nhà bếp)",
            "description": "Manh mối tìm thấy ở đây",
            "importance": "cao/thấp"
          },
          {
            "location": "Địa điểm 4 (vd: Vườn sau)",
            "description": "Manh mối tìm thấy ở đây",
            "importance": "cao/thấp"
          },
          {
            "location": "Địa điểm 5 (vd: Tầng hầm)",
            "description": "Manh mối tìm thấy ở đây",
            "importance": "cao/thấp"
          }
        ],
        "difficulty": "dễ/trung bình/khó"
      }`;

      const aiResponse = await callOpenRouter(prompt, "Bạn là nhà văn trinh thám chuyên nghiệp. Tạo vụ án hấp dẫn, logic.");

      // Parse JSON từ response
      let caseData;
      try {
        // Tìm JSON trong response (đề phòng AI trả thêm text)
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          caseData = JSON.parse(jsonMatch[0]);
        } else {
          caseData = JSON.parse(aiResponse);
        }
      } catch (e) {
        console.error("JSON parse error:", e);
        throw new Error("AI trả về định dạng không hợp lệ");
      }

      // Thêm ID và trạng thái
      const caseId = Date.now().toString().slice(-6);
      caseData.id = caseId;
      caseData.creator = senderID;
      caseData.creatorName = userName;
      caseData.status = "open";
      caseData.players = [];
      caseData.foundClues = [];
      caseData.interrogations = [];

      // Đánh dấu manh mối chưa tìm thấy
      caseData.clues = caseData.clues.map(c => ({ ...c, found: false }));

      // Lưu vào database
      caseList.set(caseId, caseData);

      api.unsendMessage(loading.messageID);

      return api.sendMessage(
        `✅ DEEPSEEK ĐÃ TẠO VỤ ÁN MỚI!\n\n` +
        `🆔 MÃ SỐ: ${caseId}\n` +
        `📌 TÊN VỤ: ${caseData.title}\n` +
        `🎯 ĐỘ KHÓ: ${caseData.difficulty}\n` +
        `📍 BỐI CẢNH: ${caseData.scene}\n\n` +
        `☠️ NẠN NHÂN: ${caseData.victim.name} (${caseData.victim.age}) - ${caseData.victim.job}\n\n` +
        `👥 NGHI PHẠM:\n` +
        caseData.suspects.map((s, i) => `   ${i+1}. ${s.name} - ${s.relationship}`).join('\n') + '\n\n' +
        `🔍 ĐỊA ĐIỂM ĐIỀU TRA:\n` +
        caseData.clues.map(c => `   • ${c.location}`).join('\n') + '\n\n' +
        `📌 Dùng /detective join ${caseId} để tham gia phá án!`,
        threadID, messageID
      );

    } catch (error) {
      console.error(error);
      api.unsendMessage(loading.messageID);

      // Tạo vụ án mẫu nếu API lỗi
      const sampleCase = createSampleCase(senderID, userName);
      caseList.set(sampleCase.id, sampleCase);

      return api.sendMessage(
        `⚠️ API LỖI, DÙNG VỤ ÁN MẪU:\n\n` +
        `✅ ĐÃ TẠO VỤ ÁN!\n` +
        `🆔 MÃ VỤ: ${sampleCase.id}\n` +
        `📌 TÊN: ${sampleCase.title}\n` +
        `📍 BỐI CẢNH: ${sampleCase.scene}\n` +
        `🎯 ĐỘ KHÓ: ${sampleCase.difficulty}\n\n` +
        `Dùng /detective join ${sampleCase.id} để tham gia!`,
        threadID, messageID
      );
    }
  }

  // ==================== LIST CASES ====================
  if (action === "list") {
    if (caseList.size === 0) {
      return api.sendMessage("❌ Chưa có vụ án nào! Dùng /detective new để tạo mới.", threadID, messageID);
    }

    let msg = "📋 DANH SÁCH VỤ ÁN ĐANG MỞ:\n\n";
    let count = 0;

    for (const [id, caseData] of caseList) {
      if (caseData.status === "open") {
        count++;
        msg += `🆔 ${id} | ${caseData.title}\n`;
        msg += `   🎯 Độ khó: ${caseData.difficulty}\n`;
        msg += `   👤 Tạo bởi: ${caseData.creatorName}\n`;
        msg += `   🔍 Manh mối: ${caseData.clues.length}\n\n`;
      }
    }

    if (count === 0) {
      msg += "Không có vụ án nào đang mở.";
    }

    return api.sendMessage(msg, threadID, messageID);
  }

  // ==================== JOIN CASE ====================
  if (action === "join") {
    const caseId = args[1];

    if (!caseId || !caseList.has(caseId)) {
      return api.sendMessage("❌ Mã vụ án không hợp lệ! Dùng /detective list để xem mã.", threadID, messageID);
    }

    const caseData = caseList.get(caseId);

    if (caseData.status !== "open") {
      return api.sendMessage("❌ Vụ án này đã có người phá hoặc đã kết thúc!", threadID, messageID);
    }

    // Kiểm tra nếu đã tham gia vụ án khác
    if (activeCases.has(senderID)) {
      return api.sendMessage("❌ Bạn đang phá vụ án khác! Dùng /detective quit để bỏ cuộc.", threadID, messageID);
    }

    // Tham gia vụ án
    caseData.status = "playing";
    caseData.players.push(senderID);

    // Tạo bản sao cho người chơi (để lưu tiến độ)
    const playerCase = JSON.parse(JSON.stringify(caseData));
    playerCase.foundClues = [];
    playerCase.stage = "investigating";
    activeCases.set(senderID, playerCase);

    return api.sendMessage(
      `✅ BẠN ĐÃ THAM GIA VỤ ÁN:\n\n` +
      `📌 ${caseData.title}\n` +
      `📍 BỐI CẢNH: ${caseData.scene}\n\n` +
      `☠️ NẠN NHÂN: ${caseData.victim.name} (${caseData.victim.age} tuổi) - ${caseData.victim.job}\n` +
      `   ${caseData.victim.description}\n\n` +
      `🔍 NGHI PHẠM:\n` +
      caseData.suspects.map((s, i) => `   ${i+1}. ${s.name} - ${s.relationship}`).join('\n') + '\n\n' +
      `🔍 ĐỊA ĐIỂM CÓ THỂ ĐIỀU TRA:\n` +
      caseData.clues.map(c => `   • ${c.location}`).join('\n') + '\n\n' +
      `Dùng /detective investigate [địa điểm] để tìm manh mối`,
      threadID, messageID
    );
  }

  // ==================== INFO ====================
  if (action === "info") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào! Dùng /detective join [ID]", threadID, messageID);
    }

    return api.sendMessage(
      `🕵️ THÔNG TIN VỤ ÁN\n\n` +
      `📌 TÊN: ${playerCase.title}\n` +
      `📍 BỐI CẢNH: ${playerCase.scene}\n` +
      `🎯 ĐỘ KHÓ: ${playerCase.difficulty}\n\n` +

      `☠️ NẠN NHÂN:\n` +
      `   Tên: ${playerCase.victim.name}\n` +
      `   Tuổi: ${playerCase.victim.age}\n` +
      `   Nghề: ${playerCase.victim.job}\n` +
      `   Mô tả: ${playerCase.victim.description}\n\n` +

      `🔍 NGHI PHẠM:\n` +
      playerCase.suspects.map((s, i) => `   ${i+1}. ${s.name} (${s.relationship})`).join('\n') + '\n\n' +

      `📊 TIẾN ĐỘ:\n` +
      `   Manh mối đã tìm: ${playerCase.foundClues.length}/${playerCase.clues.length}\n` +
      `   Địa điểm có thể điều tra: ${playerCase.clues.map(c => c.location).join(', ')}`,
      threadID, messageID
    );
  }

  // ==================== INVESTIGATE ====================
  if (action === "investigate") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào!", threadID, messageID);
    }

    const location = args.slice(1).join(" ");

    if (!location) {
      return api.sendMessage("❌ Nhập địa điểm cần điều tra! Ví dụ: /detective investigate Phòng khách", threadID, messageID);
    }

    // Tìm manh mối ở địa điểm đó
    const clue = playerCase.clues.find(c => 
      c.location.toLowerCase() === location.toLowerCase() ||
      c.location.toLowerCase().includes(location.toLowerCase())
    );

    if (!clue) {
      return api.sendMessage(`❌ Không tìm thấy manh mối ở "${location}". Địa điểm có thể: ${playerCase.clues.map(c => c.location).join(', ')}`, threadID, messageID);
    }

    // Kiểm tra đã tìm thấy chưa
    const alreadyFound = playerCase.foundClues.some(c => c.location === clue.location);

    if (alreadyFound) {
      return api.sendMessage(`❌ Bạn đã tìm thấy manh mối ở ${clue.location} rồi!`, threadID, messageID);
    }

    // Đánh dấu đã tìm thấy
    clue.found = true;
    playerCase.foundClues.push(clue);

    let responseMsg = `🔍 ĐIỀU TRA TẠI ${clue.location.toUpperCase()}\n\n`;
    responseMsg += `📜 ${clue.description}\n`;
    responseMsg += `⭐ Mức độ quan trọng: ${clue.importance}\n\n`;
    responseMsg += `📊 Tiến độ: ${playerCase.foundClues.length}/${playerCase.clues.length}`;

    // Nếu là manh mối quan trọng
    if (clue.importance === "cao") {
      responseMsg += "\n\n⚠️ ĐÂY LÀ MANH MỐI QUAN TRỌNG!";
    }

    return api.sendMessage(responseMsg, threadID, messageID);
  }

  // ==================== CLUES ====================
  if (action === "clues") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào!", threadID, messageID);
    }

    if (playerCase.foundClues.length === 0) {
      return api.sendMessage("🔍 Bạn chưa tìm được manh mối nào! Hãy điều tra các địa điểm.", threadID, messageID);
    }

    let msg = "📜 CÁC MANH MỐI ĐÃ TÌM ĐƯỢC:\n\n";

    playerCase.foundClues.forEach((clue, i) => {
      msg += `${i+1}. [${clue.location}]\n`;
      msg += `   ${clue.description}\n`;
      msg += `   (Độ quan trọng: ${clue.importance})\n\n`;
    });

    msg += `🔍 Còn ${playerCase.clues.length - playerCase.foundClues.length} manh mối chưa tìm thấy.`;

    return api.sendMessage(msg, threadID, messageID);
  }

  // ==================== SUSPECTS ====================
  if (action === "suspects") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào!", threadID, messageID);
    }

    let msg = "👥 DANH SÁCH NGHI PHẠM:\n\n";

    playerCase.suspects.forEach((s, i) => {
      msg += `${i+1}. ${s.name} (${s.age} tuổi) - ${s.job}\n`;
      msg += `   Quan hệ: ${s.relationship}\n`;
      msg += `   Động cơ: ${s.motive}\n`;
      msg += `   Ngoại phạm: ${s.alibi}\n`;
      msg += `   Tính cách: ${s.personality}\n\n`;
    });

    return api.sendMessage(msg, threadID, messageID);
  }

  // ==================== INTERROGATE (AI THẨM VẤN) ====================
  if (action === "interrogate") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào!", threadID, messageID);
    }

    const suspectName = args.slice(1).join(" ");

    if (!suspectName) {
      return api.sendMessage("❌ Nhập tên nghi phạm cần thẩm vấn!", threadID, messageID);
    }

    const suspect = playerCase.suspects.find(s => 
      s.name.toLowerCase() === suspectName.toLowerCase() ||
      s.name.toLowerCase().includes(suspectName.toLowerCase())
    );

    if (!suspect) {
      return api.sendMessage(`❌ Không tìm thấy nghi phạm "${suspectName}"!`, threadID, messageID);
    }

    // AI tạo phản ứng của nghi phạm
    const loading = await api.sendMessage(`⏳ DEEPSEEK AI đang thẩm vấn ${suspect.name}...`, threadID);

    try {
      const foundCluesText = playerCase.foundClues.map(c => c.description).join('\n');
      const isKiller = (suspect.name === playerCase.real_killer);

      const prompt = `Bạn là ${suspect.name}, ${suspect.age} tuổi, ${suspect.job}. 
      Quan hệ với nạn nhân: ${suspect.relationship}. 
      Tính cách: ${suspect.personality}. 
      Động cơ: ${suspect.motive}. 
      Ngoại phạm: ${suspect.alibi}.

      ${isKiller ? 'BẠN CHÍNH LÀ HUNG THỦ THẬT!' : 'Bạn KHÔNG phải hung thủ.'}

      Người thám tử đã tìm được các manh mối:
      ${foundCluesText || "Chưa có manh mối nào"}

      Hãy trả lời thẩm vấn một cách tự nhiên, thể hiện đúng tính cách:
      - Nếu là hung thủ: Lảng tránh, lo lắng, nói dối
      - Nếu vô tội: Bức xúc, hợp tác, cung cấp thông tin

      Trả lời ngắn gọn (2-3 câu) như một người đang bị thẩm vấn thực sự.`;

      const aiResponse = await callOpenRouter(prompt, "Bạn là nghi phạm trong vụ án. Hãy nhập vai và trả lời tự nhiên.");

      api.unsendMessage(loading.messageID);

      // Lưu lịch sử thẩm vấn
      playerCase.interrogations.push({
        suspect: suspect.name,
        content: aiResponse,
        time: Date.now()
      });

      return api.sendMessage(
        `🗣️ THẨM VẤN ${suspect.name.toUpperCase()}:\n\n` +
        `"${aiResponse}"`,
        threadID, messageID
      );

    } catch (error) {
      api.unsendMessage(loading.messageID);

      // Trả lời mẫu nếu API lỗi
      const responses = [
        `"Tôi không biết gì cả! Tối hôm đó tôi ở nhà một mình."`,
        `"Anh đang nghi ngờ tôi sao? Tôi có động cơ thật đấy, nhưng không phải tôi!"`,
        `"Tôi thấy ông ấy cãi nhau với ai đó trước khi chết."`,
        `"Để tôi yên! Tôi không muốn nói chuyện."`
      ];

      return api.sendMessage(
        `🗣️ THẨM VẤN ${suspect.name.toUpperCase()}:\n\n` +
        responses[Math.floor(Math.random() * responses.length)],
        threadID, messageID
      );
    }
  }

  // ==================== SOLVE (AI CHẤM ĐIỂM) ====================
  if (action === "solve") {
    const playerCase = activeCases.get(senderID);

    if (!playerCase) {
      return api.sendMessage("❌ Bạn chưa tham gia vụ án nào!", threadID, messageID);
    }

    const killerName = args.slice(1).join(" ");

    if (!killerName) {
      return api.sendMessage("❌ Nhập tên hung thủ bạn nghi ngờ! Ví dụ: /detective solve Trần Văn A", threadID, messageID);
    }

    // Tìm nghi phạm trùng với tên nhập
    const suspect = playerCase.suspects.find(s => 
      s.name.toLowerCase() === killerName.toLowerCase() ||
      s.name.toLowerCase().includes(killerName.toLowerCase())
    );

    if (!suspect) {
      return api.sendMessage(`❌ Không tìm thấy nghi phạm "${killerName}"!`, threadID, messageID);
    }

    const isCorrect = suspect.name === playerCase.real_killer;

    // AI đánh giá lời giải
    const loading = await api.sendMessage("⏳ DEEPSEEK AI đang đánh giá lời giải...", threadID);

    try {
      const cluesFound = playerCase.foundClues.map(c => `- ${c.location}: ${c.description}`).join('\n');

      const prompt = `Vụ án: ${playerCase.title}

      Nạn nhân: ${playerCase.victim.name} (${playerCase.victim.age}) - ${playerCase.victim.job}

      Các nghi phạm:
      ${playerCase.suspects.map(s => `- ${s.name}: ${s.motive} (Ngoại phạm: ${s.alibi})`).join('\n')}

      Hung thủ thật: ${playerCase.real_killer}

      Manh mối học viên tìm được:
      ${cluesFound || "Chưa tìm được manh mối nào"}

      Học viên đã chỉ mặt: ${suspect.name}

      ${isCorrect ? 'Học viên ĐÚNG!' : 'Học viên SAI!'}

      Hãy đưa ra đánh giá chi tiết (2-3 câu):
      - Nếu ĐÚNG: Giải thích tại sao đó là hung thủ dựa trên manh mối
      - Nếu SAI: Chỉ ra điểm yếu trong suy luận và gợi ý điều tra thêm`;

      const evaluation = await callOpenRouter(prompt, "Bạn là thám tử trưởng đánh giá lời giải của học viên.");

      api.unsendMessage(loading.messageID);

      if (isCorrect) {
        // Phá án thành công
        activeCases.delete(senderID);

        // Cập nhật trạng thái vụ án gốc
        if (caseList.has(playerCase.id)) {
          caseList.get(playerCase.id).status = "solved";
        }

        return api.sendMessage(
          `🎉 CHÚC MỪNG! BẠN ĐÃ PHÁ ÁN THÀNH CÔNG!\n\n` +
          `🔫 HUNG THỦ: ${suspect.name}\n` +
          `📍 HIỆN TRƯỜNG: ${playerCase.murder_location}\n` +
          `⏰ THỜI GIAN: ${playerCase.murder_time}\n` +
          `🔪 HUNG KHÍ: ${playerCase.murder_weapon}\n\n` +
          `📝 NHẬN XÉT CỦA DEEPSEEK:\n${evaluation}\n\n` +
          `🏆 Bạn đã vượt qua vụ án "${playerCase.title}"!`,
          threadID, messageID
        );
      } else {
        // Phá án thất bại
        return api.sendMessage(
          `❌ RẤT TIẾC! ĐÓ KHÔNG PHẢI HUNG THỦ.\n\n` +
          `📝 NHẬN XÉT CỦA DEEPSEEK:\n${evaluation}\n\n` +
          `🔍 Hãy tiếp tục điều tra thêm manh mối! (${playerCase.foundClues.length}/${playerCase.clues.length})`,
          threadID, messageID
        );
      }

    } catch (error) {
      api.unsendMessage(loading.messageID);

      // Đánh giá mẫu nếu API lỗi
      if (isCorrect) {
        activeCases.delete(senderID);
        return api.sendMessage(
          `🎉 CHÍNH XÁC! ${suspect.name} LÀ HUNG THỦ!\n\n` +
          `🏆 Bạn đã phá án thành công!`,
          threadID, messageID
        );
      } else {
        return api.sendMessage(
          `❌ SAI RỒI! ${suspect.name} không phải hung thủ.\n` +
          `Hãy tìm thêm manh mối và thử lại!`,
          threadID, messageID
        );
      }
    }
  }

  // ==================== QUIT ====================
  if (action === "quit") {
    if (activeCases.delete(senderID)) {
      return api.sendMessage("🚪 Bạn đã bỏ cuộc! Hẹn gặp lại trong vụ án khác.", threadID, messageID);
    }
    return api.sendMessage("❌ Bạn không tham gia vụ án nào!", threadID, messageID);
  }

  // ==================== DEFAULT ====================
  return api.sendMessage(
    "❌ LỆNH KHÔNG HỢP LỆ!\n" +
    "Dùng /detective help để xem hướng dẫn",
    threadID, messageID
  );
};

// Hàm tạo vụ án mẫu khi API lỗi
function createSampleCase(creatorId, creatorName) {
  const caseId = Date.now().toString().slice(-6);

  return {
    id: caseId,
    title: "Án mạng tại biệt thự họ Nguyễn",
    scene: "Một biệt thự cổ ở ngoại ô, nơi xảy ra cái chết bí ẩn của ông chủ nhà vào lúc nửa đêm.",
    difficulty: "trung bình",
    creator: creatorId,
    creatorName: creatorName,
    status: "open",
    players: [],
    foundClues: [],
    interrogations: [],
    victim: {
      name: "Nguyễn Văn An",
      age: "55",
      job: "Doanh nhân",
      description: "Người đàn ông giàu có, nhiều mối quan hệ phức tạp, thường xuyên mâu thuẫn với người thân."
    },
    suspects: [
      {
        name: "Trần Thị Bình",
        age: "32",
        job: "Nội trợ",
        relationship: "Vợ nạn nhân",
        motive: "Thừa kế tài sản và mâu thuẫn trong hôn nhân",
        alibi: "Ở nhà bạn lúc xảy ra án mạng",
        personality: "Lạnh lùng, thực dụng, che giấu cảm xúc tốt"
      },
      {
        name: "Nguyễn Văn Cường",
        age: "28",
        job: "Thất nghiệp",
        relationship: "Con trai nạn nhân",
        motive: "Bị cắt quyền thừa kế do ăn chơi",
        alibi: "Đi chơi với bạn ở quán bar",
        personality: "Nóng tính, dễ cáu, thích trả thù"
      },
      {
        name: "Lê Văn Dũng",
        age: "45",
        job: "Quản gia",
        relationship: "Quản gia 10 năm",
        motive: "Bị đe dọa sa thải vì biết bí mật",
        alibi: "Ở phòng riêng, không ai thấy",
        personality: "Kín đáo, ít nói, trung thành nhưng có thể phản bội"
      },
      {
        name: "Phạm Thị Em",
        age: "25",
        job: "Người giúp việc",
        relationship: "Người làm",
        motive: "Bị quấy rối và đe dọa",
        alibi: "Đang nấu ăn ở bếp",
        personality: "Nhút nhát, hay lo lắng, dễ bị kích động"
      }
    ],
    real_killer: "Lê Văn Dũng",
    murder_weapon: "Dao găm cổ",
    murder_time: "10h30 đêm",
    murder_location: "Phòng làm việc",
    clues: [
      { location: "Phòng khách", description: "Một tách trà còn ấm, có dấu vân tay lạ không phải của gia đình", importance: "thấp", found: false },
      { location: "Phòng ngủ", description: "Tài liệu thừa kế bị xé rách, có chữ ký của nạn nhân", importance: "trung bình", found: false },
      { location: "Phòng làm việc", description: "Con dao găm cổ dính máu giấu dưới tủ sách, trên cán dao có khăn tay", importance: "cao", found: false },
      { location: "Nhà bếp", description: "Một chiếc khăn tay màu trắng có thêu chữ 'L' và vết máu", importance: "cao", found: false },
      { location: "Vườn sau", description: "Dấu chân lẫn trong bùn dẫn ra cổng sau, kích thước giày 42", importance: "trung bình", found: false }
    ]
  };
}