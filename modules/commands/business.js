module.exports.config = {
  name: "business",
  version: "3.0.0",
  hasPermssion: 0,
  credits: "DeepSeek AI",
  description: "ĐẾ CHẾ KINH DOANH - AI tạo tình huống và chấm điểm",
  commandCategory: "Kinh tế",
  usages: "/business [lệnh]",
  cooldowns: 3,
};

const axios = require('axios');
const userGames = new Map();
const businessRank = new Map();

// CẤU HÌNH OPENROUTER API (Dùng key của bạn)
const OPENROUTER_API_KEY = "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";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEEPSEEK_MODEL = "deepseek/deepseek-v3.2";

// Hàm gọi AI tạo câu hỏi kinh doanh
async function generateBusinessQuestion(game) {
  try {
    const prompt = `Tạo một câu hỏi tình huống kinh doanh thực tế dành cho doanh nhân với các thông số:
    - Vốn hiện tại: ${game.capital} VND
    - Uy tín: ${game.reputation}/100
    - Số nhân viên: ${game.employees}
    - Cấp độ công ty: ${game.level}
    - Ngày kinh doanh thứ: ${game.day}

    Yêu cầu:
    1. Tạo tình huống kinh doanh hấp dẫn, thực tế (có thể xảy ra trong đời thường)
    2. Đưa ra 3 lựa chọn A, B, C với các mức độ rủi ro khác nhau
    3. Mỗi lựa chọn phải có hậu quả: có thể là PHÁ SẢN, BÌNH YÊN hoặc ĐỘT PHÁ
    4. Format JSON trả về:
    {
      "question": "Nội dung câu hỏi tình huống",
      "options": {
        "a": "Lựa chọn A - mạo hiểm",
        "b": "Lựa chọn B - an toàn", 
        "c": "Lựa chọn C - cân bằng"
      },
      "consequences": {
        "a": {
          "success": "Kết quả khi thành công (đột phá)",
          "fail": "Kết quả khi thất bại (phá sản)",
          "normal": "Kết quả bình thường"
        },
        "b": {
          "success": "Kết quả khi thành công",
          "fail": "Kết quả khi thất bại", 
          "normal": "Kết quả bình thường"
        },
        "c": {
          "success": "Kết quả khi thành công",
          "fail": "Kết quả khi thất bại",
          "normal": "Kết quả bình thường"
        }
      }
    }`;

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: [
          { 
            role: "system", 
            content: "Bạn là chuyên gia kinh tế, nhà đầu tư giàu kinh nghiệm. Hãy tạo các tình huống kinh doanh thực tế, hấp dẫn." 
          },
          { role: "user", content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 1500
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://www.facebook.com',
          'X-Title': 'Business Game'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    // Trích xuất JSON từ response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);
  } catch (error) {
    console.error("AI Generation Error:", error);
    return null;
  }
}

// Hàm AI chấm điểm lựa chọn
async function evaluateChoice(game, choice, questionData) {
  try {
    const prompt = `Bạn là chuyên gia kinh tế đánh giá quyết định kinh doanh.

    Tình huống: "${questionData.question}"

    Người chơi chọn: ${choice.toUpperCase()} - ${questionData.options[choice]}

    Thông tin doanh nghiệp:
    - Vốn: ${game.capital} VND
    - Uy tín: ${game.reputation}/100
    - Nhân viên: ${game.employees}
    - Cấp độ: ${game.level}

    Hãy đánh giá kết quả của quyết định này dựa trên:
    1. Tính hợp lý của quyết định
    2. Tình hình thị trường hiện tại
    3. Khả năng thành công/thất bại

    Trả về JSON:
    {
      "result": "thành công/thất bại/bình thường",
      "capitalChange": "phần trăm thay đổi vốn (số dương hoặc âm, ví dụ: +50, -30)",
      "reputationChange": "thay đổi uy tín (số dương hoặc âm)",
      "employeesChange": "thay đổi nhân viên",
      "message": "Mô tả chi tiết kết quả (2-3 câu)",
      "achievement": "thành tựu đặc biệt nếu có (hoặc null)"
    }`;

    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: DEEPSEEK_MODEL,
        messages: [
          { 
            role: "system", 
            content: "Bạn là chuyên gia đánh giá quyết định kinh doanh công bằng và thực tế." 
          },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);
  } catch (error) {
    console.error("AI Evaluation Error:", error);
    return null;
  }
}

// Hàm tạo câu hỏi mẫu khi AI lỗi
function getSampleQuestion() {
  const samples = [
    {
      question: "Đối tác đề nghị hợp tác làm ăn phi pháp, lợi nhuận khủng nhưng rủi ro tù tội?",
      options: {
        a: "Chấp nhận - Liều ăn nhiều (RỦI RO CỰC CAO)",
        b: "Từ chối - Giữ an toàn",
        c: "Báo công an - Nhận thưởng"
      }
    },
    {
      question: "Thị trường chứng khoán đỏ lửa, nhiều người bán tháo?",
      options: {
        a: "Bán tháo theo số đông",
        b: "Ở lại - Chờ cơ hội",
        c: "Mua vào mạnh - Bắt đáy"
      }
    },
    {
      question: "Nhân viên chủ chốt xin nghỉ việc và rủ bạn bè đi theo?",
      options: {
        a: "Tăng lương giữ chân",
        b: "Để họ đi - Tuyển người mới",
        c: "Kiện vì phá hợp đồng"
      }
    }
  ];
  return samples[Math.floor(Math.random() * samples.length)];
}

// Format tiền
function formatMoney(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " VND";
}

// ==================== MAIN COMMAND ====================
module.exports.run = async ({ event, api, Currencies, args, Users }) => {
  const { threadID, messageID, senderID } = event;
  const action = args[0] ? args[0].toLowerCase() : "";
  const userName = (await Users.getData(senderID)).name || "Người chơi";

  // ==================== HELP ====================
  if (!action || action === "help") {
    return api.sendMessage(
      "╔════════════════════════╗\n" +
      "║  BUSINESS EMPIRE v3.0  ║\n" +
      "╚════════════════════════╝\n\n" +
      "📌 GAME KINH DOANH VỚI AI:\n" +
      "• AI sẽ tạo tình huống kinh doanh ngẫu nhiên\n" +
      "• Bạn chọn A/B/C, AI chấm điểm kết quả\n" +
      "• Có thể PHÁ SẢN, BÌNH YÊN hoặc ĐỘT PHÁ\n\n" +

      "🎮 CÁC LỆNH:\n" +
      "├ /business start - Bắt đầu game mới\n" +
      "├ /business info - Xem thông tin doanh nghiệp\n" +
      "├ /business answer [a/b/c] - Trả lời câu hỏi\n" +
      "├ /business rank - Xem bảng xếp hạng\n" +
      "├ /business end - Kết thúc game\n\n" +

      "📊 THÔNG TIN:\n" +
      "• AI sử dụng model DeepSeek V3.2 miễn phí\n" +
      "• Mỗi quyết định đều có hậu quả thực tế",
      threadID, messageID
    );
  }

  // ==================== START GAME ====================
  if (action === "start") {
    if (userGames.has(senderID)) {
      return api.sendMessage("❌ Bạn đã có doanh nghiệp rồi! Dùng /business info để xem", threadID, messageID);
    }

    const newGame = {
      userId: senderID,
      userName: userName,
      capital: 1000000, // 1 triệu
      businessName: "",
      level: 1,
      exp: 0,
      day: 1,
      reputation: 50,
      employees: 0,
      employeeSkill: 10,
      monthlyRevenue: 0,
      lastQuestionTime: 0,
      pendingQuestion: null,
      pendingQuestionData: null,
      isPlaying: true,
      achievements: [],
      history: []
    };

    userGames.set(senderID, newGame);

    return api.sendMessage(
      "╔════════════════════════╗\n" +
      "║  CHÀO MỪNG DOANH NHÂN  ║\n" +
      "╚════════════════════════╝\n\n" +
      "💰 VỐN KHỞI NGHIỆP: 1,000,000 VND\n" +
      "📊 CẤP ĐỘ: 1\n" +
      "⭐ UY TÍN: 50\n\n" +
      "📝 *REPLY TIN NHẮN NÀY VỚI TÊN CÔNG TY CỦA BẠN*",
      threadID, (err, info) => {
        if (!err) {
          global.client.handleReply.push({
            name: "business",
            messageID: info.messageID,
            author: senderID,
            type: "setBusinessName"
          });
        }
      }
    );
  }

  // ==================== INFO ====================
  if (action === "info") {
    const game = userGames.get(senderID);
    if (!game) return api.sendMessage("❌ Bạn chưa có doanh nghiệp! /business start", threadID, messageID);

    return api.sendMessage(
      "╔═══════════════╗\n" +
      "║  THÔNG TIN DOANH NGHIỆP  ║\n" +
      "╚═══════════════╝\n\n" +
      `👤 CEO: ${game.userName}\n` +
      `🏢 TÊN: ${game.businessName || "Chưa đặt tên"}\n` +
      `📊 CẤP ĐỘ: ${game.level}\n` +
      `📅 NGÀY: ${game.day}\n\n` +

      `💰 VỐN: ${formatMoney(game.capital)}\n` +
      `⭐ UY TÍN: ${game.reputation}/100\n` +
      `👥 NHÂN VIÊN: ${game.employees}\n` +
      `📈 DOANH THU: ${formatMoney(game.monthlyRevenue)}/tháng\n\n` +

      `🏆 THÀNH TỰU: ${game.achievements.length || "Chưa có"}\n` +
      `⚔️ TÌNH TRẠNG: ${game.capital > 0 ? "🟢 ĐANG HOẠT ĐỘNG" : "🔴 PHÁ SẢN"}`,
      threadID, messageID
    );
  }

  // ==================== ANSWER ====================
  if (action === "answer") {
    const game = userGames.get(senderID);
    if (!game) return api.sendMessage("❌ Bạn chưa có doanh nghiệp!", threadID, messageID);

    const answer = args[1]?.toLowerCase();
    if (!answer || !["a", "b", "c"].includes(answer)) {
      return api.sendMessage("❌ Vui lòng chọn A, B hoặc C!", threadID, messageID);
    }

    if (!game.pendingQuestion) {
      return api.sendMessage("❌ Không có câu hỏi nào đang chờ! Hãy đợi câu hỏi tiếp theo.", threadID, messageID);
    }

    const loading = await api.sendMessage("⏳ AI đang đánh giá quyết định của bạn...", threadID);

    try {
      // AI chấm điểm lựa chọn
      const evaluation = await evaluateChoice(game, answer, game.pendingQuestionData);

      if (evaluation) {
        // Áp dụng kết quả
        const capitalPercent = parseInt(evaluation.capitalChange) || 0;
        if (capitalPercent > 0) {
          game.capital = Math.floor(game.capital * (1 + capitalPercent/100));
        } else if (capitalPercent < 0) {
          game.capital = Math.floor(game.capital * (1 + capitalPercent/100));
        }

        game.reputation = Math.min(100, Math.max(0, game.reputation + (evaluation.reputationChange || 0)));
        game.employees = Math.max(0, game.employees + (evaluation.employeesChange || 0));
        game.exp += 50;

        if (evaluation.achievement) {
          game.achievements.push(evaluation.achievement);
        }

        // Level up
        if (game.exp >= 1000) {
          game.level++;
          game.exp -= 1000;
          evaluation.message += "\n\n⬆️ CẤP ĐỘ TĂNG LÊN " + game.level + "!";
        }

        // Xóa câu hỏi đang chờ
        game.pendingQuestion = null;
        game.pendingQuestionData = null;
        game.day++;
        game.lastQuestionTime = Date.now();

        api.unsendMessage(loading.messageID);

        // Kiểm tra game over
        if (game.capital <= 0) {
          userGames.delete(senderID);
          return api.sendMessage(
            `💔 PHÁ SẢN!\n\n` +
            `Doanh nghiệp ${game.businessName} đã phá sản sau ${game.day} ngày!\n` +
            `Dùng /business start để chơi lại.`,
            threadID
          );
        }

        // Gửi kết quả
        api.sendMessage(
          `📊 KẾT QUẢ QUYẾT ĐỊNH\n\n` +
          `${evaluation.message}\n\n` +
          `💰 Vốn: ${formatMoney(game.capital)}\n` +
          `⭐ Uy tín: ${game.reputation}\n` +
          `👥 Nhân viên: ${game.employees}\n` +
          `📅 Ngày: ${game.day}`,
          threadID, async () => {
            // Gửi câu hỏi tiếp theo sau 30 giây
            setTimeout(async () => {
              if (userGames.has(senderID)) {
                await sendQuestion(api, threadID, senderID, game);
              }
            }, 30000);
          }
        );
      } else {
        // Fallback nếu AI lỗi
        api.unsendMessage(loading.messageID);
        const result = processFallback(answer, game);

        game.pendingQuestion = null;
        game.pendingQuestionData = null;
        game.day++;
        game.lastQuestionTime = Date.now();

        api.sendMessage(
          `📊 KẾT QUẢ (CHẾ ĐỘ DỰ PHÒNG)\n\n` +
          `${result.message}\n\n` +
          `💰 Vốn: ${formatMoney(game.capital)}\n` +
          `⭐ Uy tín: ${game.reputation}`,
          threadID, async () => {
            setTimeout(async () => {
              if (userGames.has(senderID)) {
                await sendQuestion(api, threadID, senderID, game);
              }
            }, 30000);
          }
        );
      }
    } catch (error) {
      console.error(error);
      api.unsendMessage(loading.messageID);
      api.sendMessage("❌ Có lỗi xảy ra, vui lòng thử lại!", threadID);
    }
  }

  // ==================== RANK ====================
  if (action === "rank") {
    const sorted = Array.from(userGames.entries())
      .sort((a, b) => b[1].capital - a[1].capital)
      .slice(0, 10);

    let msg = "╔══════════════╗\n║  BẢNG XẾP HẠNG DOANH NHÂN  ║\n╚══════════════╝\n\n";

    if (sorted.length === 0) {
      msg += "Chưa có dữ liệu!";
    } else {
      sorted.forEach(([id, game], index) => {
        msg += `${index + 1}. ${game.businessName || "Doanh nghiệp ẩn danh"}\n`;
        msg += `   👤 ${game.userName}\n`;
        msg += `   💰 ${formatMoney(game.capital)}\n`;
        msg += `   📊 Cấp ${game.level}\n\n`;
      });
    }

    api.sendMessage(msg, threadID, messageID);
  }

  // ==================== END GAME ====================
  if (action === "end") {
    if (userGames.delete(senderID)) {
      return api.sendMessage("👋 ĐÃ KẾT THÚC GAME! Hẹn gặp lại bạn trong những vụ làm ăn mới.", threadID, messageID);
    }
    return api.sendMessage("❌ Bạn chưa có doanh nghiệp nào!", threadID, messageID);
  }

  // ==================== DEFAULT ====================
  return api.sendMessage(
    "❌ LỆNH KHÔNG HỢP LỆ!\n" +
    "Dùng /business help để xem hướng dẫn",
    threadID, messageID
  );
};

// Hàm gửi câu hỏi
async function sendQuestion(api, threadID, userID, game) {
  try {
    const loading = await api.sendMessage("⏳ AI đang tạo tình huống kinh doanh...", threadID);

    // Gọi AI tạo câu hỏi
    let questionData = await generateBusinessQuestion(game);

    if (!questionData) {
      questionData = getSampleQuestion();
    }

    api.unsendMessage(loading.messageID);

    game.pendingQuestion = questionData.question;
    game.pendingQuestionData = questionData;

    api.sendMessage(
      `❓ TÌNH HUỐNG KINH DOANH (Ngày ${game.day})\n\n` +
      `"${questionData.question}"\n\n` +
      `A. ${questionData.options.a}\n` +
      `B. ${questionData.options.b}\n` +
      `C. ${questionData.options.c}\n\n` +
      `⏰ Bạn có 30 giây để trả lời!\n` +
      `👉 Dùng /business answer A/B/C để trả lời`,
      threadID
    );

  } catch (error) {
    console.error(error);
  }
}

// Xử lý kết quả dự phòng khi AI lỗi
function processFallback(answer, game) {
  const random = Math.random();
  let message = "";

  switch(answer) {
    case "a":
      if (random < 0.3) {
        game.capital = Math.floor(game.capital * 0.1);
        game.reputation -= 30;
        message = "💀 THẢM HỌA! Quyết định mạo hiểm đã khiến bạn phá sản! Mất 90% vốn.";
      } else if (random < 0.7) {
        game.capital = Math.floor(game.capital * 1.2);
        game.reputation += 5;
        message = "📈 BÌNH YÊN! Bạn có lợi nhuận nhỏ: +20% vốn.";
      } else {
        game.capital = Math.floor(game.capital * 2.5);
        game.reputation += 25;
        message = "🚀 ĐỘT PHÁ! Quyết định táo bạo đã đem lại thành công vang dội: x2.5 vốn!";
      }
      break;

    case "b":
      if (random < 0.2) {
        game.capital = Math.floor(game.capital * 0.8);
        game.reputation -= 10;
        message = "⚠️ RỦI RO NHẸ! Mất 20% vốn.";
      } else if (random < 0.7) {
        game.capital = Math.floor(game.capital * 1.1);
        game.reputation += 8;
        message = "✅ BÌNH YÊN! Tăng trưởng ổn định: +10% vốn.";
      } else {
        game.capital = Math.floor(game.capital * 1.4);
        game.reputation += 15;
        message = "🌟 TỐT! Quyết định an toàn mang lại kết quả khả quan: +40% vốn.";
      }
      break;

    case "c":
      if (random < 0.2) {
        game.capital = Math.floor(game.capital * 0.6);
        game.reputation -= 15;
        message = "📉 THẤT BẠI! Mất 40% vốn.";
      } else if (random < 0.6) {
        game.capital = Math.floor(game.capital * 1.15);
        game.reputation += 10;
        message = "👍 BÌNH THƯỜNG! +15% vốn.";
      } else {
        game.capital = Math.floor(game.capital * 1.8);
        game.reputation += 20;
        message = "💎 XUẤT SẮC! Quyết định cân bằng đã phát huy tác dụng: +80% vốn!";
      }
      break;
  }

  return { message };
}

// ==================== HANDLE REPLY ====================
module.exports.handleReply = async ({ event, api, handleReply }) => {
  const { senderID, threadID, body } = event;
  const game = userGames.get(senderID);

  if (!game) return;

  if (handleReply.type === "setBusinessName") {
    game.businessName = body;

    api.sendMessage(
      "╔═══════════════╗\n" +
      "║  THÀNH LẬP CÔNG TY  ║\n" +
      "╚═══════════════╝\n\n" +
      `🏢 TÊN: ${game.businessName}\n` +
      `💰 VỐN: ${formatMoney(game.capital)}\n` +
      `⭐ UY TÍN: ${game.reputation}\n\n` +
      `⏰ Câu hỏi đầu tiên sẽ đến sau 10 giây...`,
      threadID, async () => {
        setTimeout(async () => {
          if (userGames.has(senderID)) {
            await sendQuestion(api, threadID, senderID, game);
          }
        }, 10000);
      }
    );
  }
};