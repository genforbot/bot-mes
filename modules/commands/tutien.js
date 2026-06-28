// modules/commands/tutien.js
// Game Tu Tiên hoàn chỉnh - Phiên bản đặc sắc v4.0
// Credits: Genfor
// Cách dùng: /tutien [thamgia|info|tu|auto|nv|tongmon|shop|kho|chuyen|cheta|san|pvp|dokiep|rank|top|ls|admin]

const fs = require("fs-extra");
const path = require("path");

const dataPath = path.join(__dirname, "..", "tutienData", "tutien.json");
const autoCultivatePath = path.join(__dirname, "..", "tutienData", "auto.json");
const khoPath = path.join(__dirname, "..", "tutienData", "kho.json");

// ===== FILE DATA =====
function ensureDataFile() {
  const dirPath = path.dirname(dataPath);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify({}, null, 2));
  if (!fs.existsSync(autoCultivatePath)) fs.writeFileSync(autoCultivatePath, JSON.stringify({}, null, 2));
  if (!fs.existsSync(khoPath)) fs.writeFileSync(khoPath, JSON.stringify({}, null, 2));
}

function loadData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(dataPath));
}

function saveData(data) {
  ensureDataFile();
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

function loadAutoData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(autoCultivatePath));
}

function saveAutoData(data) {
  ensureDataFile();
  fs.writeFileSync(autoCultivatePath, JSON.stringify(data, null, 2));
}

function loadKhoData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(khoPath));
}

function saveKhoData(data) {
  ensureDataFile();
  fs.writeFileSync(khoPath, JSON.stringify(data, null, 2));
}

// ===== HỆ THỐNG CẢNH GIỚI =====
const canhGiois = [
  { name: "Phàm Nhân", require: 0, hp: 100, mp: 50, satThuong: 10, phongThu: 5, doKiep: 0 },
  { name: "Luyện Khí", require: 1000, hp: 200, mp: 100, satThuong: 20, phongThu: 10, doKiep: 1 },
  { name: "Trúc Cơ", require: 3000, hp: 400, mp: 200, satThuong: 40, phongThu: 20, doKiep: 2 },
  { name: "Kim Đan", require: 6000, hp: 800, mp: 400, satThuong: 80, phongThu: 40, doKiep: 3 },
  { name: "Nguyên Anh", require: 12000, hp: 1600, mp: 800, satThuong: 160, phongThu: 80, doKiep: 4 },
  { name: "Hóa Thần", require: 25000, hp: 3200, mp: 1600, satThuong: 320, phongThu: 160, doKiep: 5 },
  { name: "Hợp Thể", require: 50000, hp: 6400, mp: 3200, satThuong: 640, phongThu: 320, doKiep: 6 },
  { name: "Đại Thừa", require: 100000, hp: 12800, mp: 6400, satThuong: 1280, phongThu: 640, doKiep: 7 },
  { name: "Độ Kiếp", require: 200000, hp: 25600, mp: 12800, satThuong: 2560, phongThu: 1280, doKiep: 8 },
  { name: "Chân Tiên", require: 500000, hp: 51200, mp: 25600, satThuong: 5120, phongThu: 2560, doKiep: 9 },
  { name: "Kim Tiên", require: 1000000, hp: 102400, mp: 51200, satThuong: 10240, phongThu: 5120, doKiep: 10 },
  { name: "Đại La Kim Tiên", require: 2000000, hp: 204800, mp: 102400, satThuong: 20480, phongThu: 10240, doKiep: 11 },
  { name: "Thiên Tiên", require: 5000000, hp: 409600, mp: 204800, satThuong: 40960, phongThu: 20480, doKiep: 12 },
  { name: "Chí Tôn", require: 10000000, hp: 819200, mp: 409600, satThuong: 81920, phongThu: 40960, doKiep: 13 },
  { name: "Thần", require: 50000000, hp: 999999, mp: 999999, satThuong: 99999, phongThu: 99999, doKiep: 14 }
];

// ===== KỸ NĂNG THEO CẢNH GIỚI =====
const kyNangTheoCanhGioi = {
  "Phàm Nhân": ["Quyền Cước", "Ném Đá"],
  "Luyện Khí": ["Hỏa Cầu Thuật", "Kim Cang Chú"],
  "Trúc Cơ": ["Phi Kiếm Thuật", "Băng Phong Thuật"],
  "Kim Đan": ["Tử Vi Thần Kiếm", "Càn Khôn Đại Na Di"],
  "Nguyên Anh": ["Phân Thân Thuật", "Thiên Lôi Hàng Thế"],
  "Hóa Thần": ["Diệt Thần Chỉ", "Hư Không Đại Pháp"],
  "Hợp Thể": ["Vạn Kiếp Bất Diệt", "Hỗn Độn Chưởng"],
  "Đại Thừa": ["Khai Thiên Tích Địa", "Luân Hồi Chuyển Thế"],
  "Độ Kiếp": ["Chí Tôn Thần Lôi", "Thiên Địa Đồng Thọ"],
  "Chân Tiên": ["Tiên Giới Chi Lực", "Thần Thông Biến Hóa"],
  "Kim Tiên": ["Bất Diệt Kim Thân", "Nhất Niệm Sinh Hoa"],
  "Đại La Kim Tiên": ["Đại La Kiếm Trận", "Thiên Đạo Luân Hồi"],
  "Thiên Tiên": ["Thiên Mệnh Chi Nhãn", "Vạn Pháp Quy Tông"],
  "Chí Tôn": ["Chí Tôn Thần Quyền", "Vũ Trụ Hồng Hoang"],
  "Thần": ["Sáng Thế Chi Lực", "Hủy Diệt Chi Nhãn"]
};

// ===== TÔNG MÔN =====
const tongMons = [
  { 
    name: "Thiên Kiếm Tông", 
    desc: "Chuyên tu kiếm đạo, công kích mạnh mẽ", 
    heSoTL: 1.2,
    kyNang: ["Phi Kiếm Thuật", "Thiên Kiếm Trận", "Vạn Kiếm Quy Tông"]
  },
  { 
    name: "Phù Lục Các", 
    desc: "Tinh thông phù chú, đan dược", 
    heSoTL: 1.1,
    kyNang: ["Phù Chú Thuật", "Luyện Đan Thuật", "Trận Pháp"]
  },
  { 
    name: "Ma Môn", 
    desc: "Tu luyện tà đạo, tốc độ nhanh nhưng dễ tẩu hỏa", 
    heSoTL: 1.4,
    kyNang: ["Huyết Ma Công", "Thiên Ma Đại Pháp", "Tà Vương Chỉ"]
  },
  { 
    name: "Phật Môn", 
    desc: "Từ bi làm gốc, phòng thủ cao", 
    heSoTL: 1.0,
    kyNang: ["Kim Cang Bất Hoại", "Phật Quang Phổ Chiếu", "Đại Bi Chú"]
  },
  { 
    name: "Tán Tu", 
    desc: "Tự do tự tại, không ràng buộc", 
    heSoTL: 0.9,
    kyNang: ["Tự Do Chi Đạo", "Vạn Pháp Tự Nhiên"]
  }
];

// ===== PHÁP BẢO MỞ RỘNG =====
const phapBao = [
  // Pháp bảo cấp 1
  { name: "Phi Kiếm", gia: 5000, satThuong: 50, phongThu: 0, hp: 0, capDo: 1, loai: "Vũ Khí", moTa: "Thanh kiếm cơ bản" },
  { name: "Pháp Bào", gia: 8000, satThuong: 0, phongThu: 40, hp: 0, capDo: 1, loai: "Phòng Ngự", moTa: "Áo bào phòng thủ" },
  { name: "Linh Thú", gia: 15000, satThuong: 0, phongThu: 0, hp: 200, capDo: 2, loai: "Trợ Thủ", moTa: "Linh thú hỗ trợ" },

  // Pháp bảo cấp 2
  { name: "Huyền Kiếm", gia: 30000, satThuong: 200, phongThu: 0, hp: 0, capDo: 3, loai: "Vũ Khí", moTa: "Kiếm huyền thoại" },
  { name: "Tiên Giáp", gia: 50000, satThuong: 0, phongThu: 150, hp: 0, capDo: 3, loai: "Phòng Ngự", moTa: "Giáp tiên nhân" },
  { name: "Thần Thú", gia: 100000, satThuong: 0, phongThu: 0, hp: 1000, capDo: 4, loai: "Trợ Thủ", moTa: "Thần thú hộ mệnh" },

  // Pháp bảo cấp 3
  { name: "Thiên Kiếm", gia: 200000, satThuong: 500, phongThu: 0, hp: 0, capDo: 5, loai: "Vũ Khí", moTa: "Kiếm từ thiên giới" },
  { name: "Đế Giáp", gia: 500000, satThuong: 0, phongThu: 400, hp: 0, capDo: 5, loai: "Phòng Ngự", moTa: "Giáp của đế vương" },
  { name: "Phượng Hoàng", gia: 1000000, satThuong: 200, phongThu: 200, hp: 2000, capDo: 6, loai: "Thần Thú", moTa: "Phượng hoàng lửa" },

  // Pháp bảo cấp 4
  { name: "Hỗn Độn Chung", gia: 2000000, satThuong: 1000, phongThu: 500, hp: 0, capDo: 7, loai: "Thần Khí", moTa: "Chuông hỗn độn" },
  { name: "Bát Quái Kính", gia: 3000000, satThuong: 0, phongThu: 1000, hp: 5000, capDo: 7, loai: "Thần Khí", moTa: "Gương bát quái" },
  { name: "Khai Thiên Phủ", gia: 5000000, satThuong: 2000, phongThu: 0, hp: 0, capDo: 8, loai: "Thần Khí", moTa: "Rìu khai thiên" },

  // Pháp bảo cấp 5
  { name: "Thiên Đạo Thư", gia: 10000000, satThuong: 500, phongThu: 500, hp: 10000, capDo: 9, loai: "Thánh Khí", moTa: "Sách thiên đạo" },
  { name: "Luân Hồi Kính", gia: 20000000, satThuong: 1000, phongThu: 1000, hp: 20000, capDo: 9, loai: "Thánh Khí", moTa: "Gương luân hồi" },
  { name: "Vũ Trụ Đồ", gia: 50000000, satThuong: 5000, phongThu: 5000, hp: 50000, capDo: 10, loai: "Thánh Khí", moTa: "Bản đồ vũ trụ" }
];

// ===== PHÁP BẢO THƯỢNG CỔ (10 MÓN ĐẶC BIỆT) =====
const phapBaoThuongCo = [
  { 
    name: "🜁 Phong Thần Phiến", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Quạt thần có thể tạo ra cuồng phong hủy diệt",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "🔥 Hỏa Thần Lô", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Lò luyện đan của Hỏa Thần, có thể thiêu đốt vạn vật",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "💧 Thủy Thần Châu", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Ngọc châu điều khiển ngũ hành chi thủy",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "⛰️ Thổ Thần Ấn", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Ấn của Thổ Thần, có thể dời non lấp biển",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "⚡ Lôi Thần Chùy", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Chùy sấm sét của Lôi Thần",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "🌪️ Phong Bạo Kính", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Gương có thể tạo ra bão cấp hủy diệt",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "❄️ Hàn Băng Kiếm", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Kiếm hàn băng có thể đóng băng không gian",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "☀️ Nhật Nguyệt Luân", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Vòng mặt trời mặt trăng, âm dương hợp nhất",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "🌌 Hỗn Độn Châu", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Châu hỗn độn từ thuở khai thiên lập địa",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  },
  { 
    name: "⚜️ Thiên Mệnh Phù", 
    satThuong: 99999, 
    phongThu: 99999, 
    hp: 999999, 
    capDo: 15,
    loai: "Thượng Cổ Thần Khí",
    moTa: "Lá bùa chứa đựng thiên mệnh",
    giamTyLeThuaQuai: 2,
    satThuongPvP: 50000
  }
];

// ===== ĐAN DƯỢC MỞ RỘNG =====
const danDuoc = [
  { name: "Tụ Khí Đan", gia: 1000, tangTuVi: 100, capDo: 1, moTa: "Đan dược cơ bản cho người mới" },
  { name: "Trúc Cơ Đan", gia: 5000, tangTuVi: 600, capDo: 2, moTa: "Giúp đột phá Trúc Cơ" },
  { name: "Kim Đan", gia: 20000, tangTuVi: 3000, capDo: 3, moTa: "Kết thành Kim Đan" },
  { name: "Nguyên Anh Đan", gia: 80000, tangTuVi: 15000, capDo: 4, moTa: "Ngưng tụ Nguyên Anh" },
  { name: "Hóa Thần Đan", gia: 200000, tangTuVi: 50000, capDo: 5, moTa: "Hóa thần cảnh giới" },
  { name: "Tiên Đan", gia: 1000000, tangTuVi: 300000, capDo: 6, moTa: "Đan dược tiên giới" },
  { name: "Cửu Chuyển Kim Đan", gia: 5000000, tangTuVi: 2000000, capDo: 7, moTa: "Kim đan cửu chuyển thần kỳ" },
  { name: "Hỗn Nguyên Đan", gia: 20000000, tangTuVi: 10000000, capDo: 8, moTa: "Đan dược hỗn nguyên" },
  { name: "Thánh Đan", gia: 100000000, tangTuVi: 50000000, capDo: 9, moTa: "Thánh phẩm đan dược" },
  { name: "Sinh Tử Nhân Quả Đan", gia: 500000000, tangTuVi: 300000000, capDo: 10, moTa: "Đan dược luân hồi chuyển thế" }
];

// ===== QUÁI VẬT MỞ RỘNG (10 CON + BOSS CUỐI) =====
const quaiVat = [
  { 
    name: "🦊 Yêu Hồ Cấp 1", 
    hp: 100, 
    satThuong: 20, 
    tuViThuong: 50, 
    tienThuong: 100, 
    yeuCauTuVi: 0,
    capDo: 1,
    moTa: "Hồ ly tinh mới tu luyện",
    tyLeThua: 10 // %
  },
  { 
    name: "🐺 Lang Nhân Cấp 2", 
    hp: 300, 
    satThuong: 50, 
    tuViThuong: 150, 
    tienThuong: 300, 
    yeuCauTuVi: 1000,
    capDo: 2,
    moTa: "Lang nhân man rợ",
    tyLeThua: 15
  },
  { 
    name: "🐗 Sơn Tinh Cấp 3", 
    hp: 800, 
    satThuong: 120, 
    tuViThuong: 400, 
    tienThuong: 800, 
    yeuCauTuVi: 3000,
    capDo: 3,
    moTa: "Sơn tinh núi rừng",
    tyLeThua: 20
  },
  { 
    name: "🐉 Giao Long Cấp 4", 
    hp: 2000, 
    satThuong: 300, 
    tuViThuong: 1000, 
    tienThuong: 2000, 
    yeuCauTuVi: 6000,
    capDo: 4,
    moTa: "Giao long biến hóa",
    tyLeThua: 25
  },
  { 
    name: "🦅 Kim Sí Điểu Cấp 5", 
    hp: 5000, 
    satThuong: 800, 
    tuViThuong: 3000, 
    tienThuong: 5000, 
    yeuCauTuVi: 12000,
    capDo: 5,
    moTa: "Đại bàng cánh vàng",
    tyLeThua: 30
  },
  { 
    name: "🐍 Huyền Xà Cấp 6", 
    hp: 10000, 
    satThuong: 1500, 
    tuViThuong: 6000, 
    tienThuong: 10000, 
    yeuCauTuVi: 25000,
    capDo: 6,
    moTa: "Rắn thần huyền bí",
    tyLeThua: 35
  },
  { 
    name: "🦁 Kỳ Lân Cấp 7", 
    hp: 20000, 
    satThuong: 3000, 
    tuViThuong: 15000, 
    tienThuong: 20000, 
    yeuCauTuVi: 50000,
    capDo: 7,
    moTa: "Kỳ lân thần thú",
    tyLeThua: 40
  },
  { 
    name: "🐲 Long Vương Cấp 8", 
    hp: 50000, 
    satThuong: 8000, 
    tuViThuong: 40000, 
    tienThuong: 50000, 
    yeuCauTuVi: 100000,
    capDo: 8,
    moTa: "Long vương tứ hải",
    tyLeThua: 45
  },
  { 
    name: "🦚 Khổng Tước Minh Vương Cấp 9", 
    hp: 100000, 
    satThuong: 15000, 
    tuViThuong: 100000, 
    tienThuong: 100000, 
    yeuCauTuVi: 200000,
    capDo: 9,
    moTa: "Khổng tước minh vương thần thông",
    tyLeThua: 48
  },
  { 
    name: "👾 Ma Thần Hủy Diệt Cấp 10", 
    hp: 500000, 
    satThuong: 50000, 
    tuViThuong: 500000, 
    tienThuong: 500000, 
    yeuCauTuVi: 1000000,
    capDo: 10,
    moTa: "Ma thần từ hỗn độn giáng thế",
    tyLeThua: 50
  },
  { 
    name: "☠️ THẦN CHẾT - BOSS CUỐI", 
    hp: 5000000, 
    satThuong: 200000, 
    tuViThuong: 5000000, 
    tienThuong: 5000000, 
    yeuCauTuVi: 50000000,
    capDo: 15,
    moTa: "BOSS TỐI THƯỢNG - Thần chết thống trị vạn giới",
    tyLeThua: 50
  }
];

// ===== NHIỆM VỤ MỞ RỘNG =====
const nhiemVuList = [
  // Cấp 1-2
  {
    ten: "Truy Tìm Linh Dược",
    moTa: "Sư môn cần {soLuong} gốc Linh Chi ngàn năm để luyện đan",
    yeuCau: ["Linh Chi", "Sâm Vạn Niên"],
    thuong: { tuVi: 500, tien: 1000, danhVong: 50, phapBao: false },
    capDo: 1
  },
  {
    ten: "Hàng Yêu Phục Ma",
    moTa: "Dân làng bị yêu quái {tenQuai} cấp 2 quấy nhiễu",
    yeuCau: ["Đánh Bại Yêu Quái"],
    thuong: { tuVi: 1000, tien: 2000, danhVong: 100, phapBao: false },
    capDo: 2
  },

  // Cấp 3-4
  {
    ten: "Thám Hiểm Bí Cảnh",
    moTa: "Phát hiện {tenBoiCanh} có thể chứa bảo vật thượng cổ",
    yeuCau: ["Thám Hiểm", "Giải Đố"],
    thuong: { tuVi: 3000, tien: 5000, danhVong: 200, phapBao: true, phapBaoCap: 2 },
    capDo: 3
  },
  {
    ten: "Luận Đạo Với Cao Nhân",
    moTa: "Cao nhân {tenCaoNhan} muốn thử thách đạo tâm của ngươi",
    yeuCau: ["Trả Lời Câu Hỏi", "Ngộ Đạo"],
    thuong: { tuVi: 6000, tien: 10000, danhVong: 500, phapBao: false },
    capDo: 4
  },

  // Cấp 5-6
  {
    ten: "Chế Tạo Thần Khí",
    moTa: "Rèn luyện {tenThanKhi} từ {vLieu} hiếm có",
    yeuCau: ["Quặng Hiếm", "Lửa Thần", "Kỹ Thuật Rèn"],
    thuong: { tuVi: 15000, tien: 50000, danhVong: 1000, phapBao: true, phapBaoCap: 4 },
    capDo: 5
  },
  {
    ten: "Đại Chiến Ma Giới",
    moTa: "Ma giới xâm lấn, cần {soLuong} tu sĩ tham gia chiến đấu",
    yeuCau: ["Chiến Đấu", "Phối Hợp"],
    thuong: { tuVi: 50000, tien: 100000, danhVong: 5000, phapBao: false },
    capDo: 6
  },

  // Cấp 7-8
  {
    ten: "Thu Thập Thần Thú",
    moTa: "Bắt giữ {tenThanThu} để làm trợ thủ",
    yeuCau: ["Bắt Sống", "Không Giết"],
    thuong: { tuVi: 100000, tien: 500000, danhVong: 10000, phapBao: true, phapBaoCap: 6 },
    capDo: 7
  },
  {
    ten: "Giải Cứu Tiên Tử",
    moTa: "Tiên tử {tenTienNu} bị giam cầm ở {noiGiam}",
    yeuCau: ["Đột Nhập", "Chiến Đấu"],
    thuong: { tuVi: 300000, tien: 1000000, danhVong: 50000, phapBao: false },
    capDo: 8
  },

  // Cấp 9-10
  {
    ten: "Tầm Long Điểm Huyệt",
    moTa: "Tìm mạch long mạch của thiên hạ",
    yeuCau: ["Phong Thủy", "Bói Toán"],
    thuong: { tuVi: 1000000, tien: 5000000, danhVong: 200000, phapBao: true, phapBaoCap: 8 },
    capDo: 9
  },
  {
    ten: "Chinh Phục Thần Giới",
    moTa: "Đánh bại {tenThan} để thống nhất thần giới",
    yeuCau: ["Đại Chiến", "Sinh Tử"],
    thuong: { tuVi: 5000000, tien: 50000000, danhVong: 1000000, phapBao: true, phapBaoCap: 10 },
    capDo: 10
  },

  // Nhiệm vụ đặc biệt
  {
    ten: "Vạn Giới Tranh Bá",
    moTa: "Tham gia đại hội vạn giới, đánh bại {soLuong} đối thủ",
    yeuCau: ["Liên Đấu", "Sinh Tồn"],
    thuong: { tuVi: 10000000, tien: 100000000, danhVong: 5000000, phapBao: true, phapBaoThuongCo: true },
    capDo: 12
  },
  {
    ten: "Đối Đầu Thần Chết",
    moTa: "Đánh bại Thần Chết để cứu vớt nhân gian",
    yeuCau: ["BOSS", "Tử Chiến"],
    thuong: { tuVi: 50000000, tien: 500000000, danhVong: 50000000, phapBao: true, phapBaoThuongCo: true },
    capDo: 15
  }
];

// ===== GET PLAYER =====
function getPlayer(uid) {
  let data = loadData();
  if (!data[uid]) {
    // Tạo người chơi mới
    data[uid] = {
      ten: `Đạo Hữu ${uid.slice(0,8)}`,
      phe: Math.random() < 0.5 ? "Chính Đạo" : "Ma Đạo",
      tuVi: 0,
      canhGioi: "Phàm Nhân",
      tongMon: null,
      tien: 1000,
      tuoi: 16,
      theChat: Math.floor(Math.random() * 100) + 1,
      linhCan: Math.floor(Math.random() * 100) + 1,
      danhVong: 0,
      satThuong: 10,
      phongThu: 5,
      hp: 100,
      hpHienTai: 100,
      mp: 50,
      mpHienTai: 50,
      kyNang: ["Quyền Cước"],
      phapBao: [],
      nhiemVuHienTai: null,
      lichSu: [{ thoiGian: Date.now(), suKien: "Bắt đầu tu tiên", tuVi: 0 }],
      lastUpdate: Date.now(),
      dangDoKiep: false
    };
    saveData(data);

    // Tạo kho cho người chơi
    let khoData = loadKhoData();
    if (!khoData[uid]) {
      khoData[uid] = {
        phapBao: [],
        danDuoc: []
      };
      saveKhoData(khoData);
    }

    return data[uid];
  }

  // Đảm bảo người chơi cũ có đủ thuộc tính
  let player = data[uid];
  if (!player.phe) player.phe = Math.random() < 0.5 ? "Chính Đạo" : "Ma Đạo";
  if (!player.theChat) player.theChat = Math.floor(Math.random() * 100) + 1;
  if (!player.linhCan) player.linhCan = Math.floor(Math.random() * 100) + 1;
  if (!player.danhVong) player.danhVong = 0;
  if (!player.satThuong) player.satThuong = 10;
  if (!player.phongThu) player.phongThu = 5;
  if (!player.hp) player.hp = 100;
  if (!player.hpHienTai) player.hpHienTai = player.hp || 100;
  if (!player.mp) player.mp = 50;
  if (!player.mpHienTai) player.mpHienTai = player.mp || 50;
  if (!player.kyNang) player.kyNang = ["Quyền Cước"];
  if (!player.phapBao) player.phapBao = [];
  if (!player.nhiemVuHienTai) player.nhiemVuHienTai = null;
  if (!player.lichSu) player.lichSu = [{ thoiGian: Date.now(), suKien: "Bắt đầu tu tiên", tuVi: player.tuVi || 0 }];
  if (!player.lastUpdate) player.lastUpdate = Date.now();
  if (player.dangDoKiep === undefined) player.dangDoKiep = false;

  // Tính chỉ số theo cảnh giới
  let canhGioi = canhGiois.find(c => c.name === player.canhGioi) || canhGiois[0];
  player.satThuong = canhGioi.satThuong + Math.floor(player.theChat / 2);
  player.phongThu = canhGioi.phongThu + Math.floor(player.linhCan / 2);
  player.hp = canhGioi.hp + player.theChat * 10;
  player.mp = canhGioi.mp + player.linhCan * 5;

  // Cộng thêm chỉ số từ pháp bảo đang trang bị
  player.phapBao.forEach(pb => {
    if (pb.dangTrangBi) {
      player.satThuong += pb.satThuong || 0;
      player.phongThu += pb.phongThu || 0;
      player.hp += pb.hp || 0;
    }
  });

  if (player.hpHienTai > player.hp) player.hpHienTai = player.hp;
  if (player.mpHienTai > player.mp) player.mpHienTai = player.mp;

  // Cập nhật kỹ năng theo cảnh giới
  let kyNangMoi = kyNangTheoCanhGioi[player.canhGioi] || [];
  kyNangMoi.forEach(kn => {
    if (!player.kyNang.includes(kn)) {
      player.kyNang.push(kn);
    }
  });

  saveData(data);
  return player;
}

function savePlayer(uid, player) {
  let data = loadData();
  data[uid] = player;
  saveData(data);
}

// ===== KHO ĐỒ =====
function getKho(uid) {
  let khoData = loadKhoData();
  if (!khoData[uid]) {
    khoData[uid] = {
      phapBao: [],
      danDuoc: []
    };
    saveKhoData(khoData);
  }
  return khoData[uid];
}

function saveKho(uid, kho) {
  let khoData = loadKhoData();
  khoData[uid] = kho;
  saveKhoData(khoData);
}

// ===== UPDATE CẢNH GIỚI VÀ ĐỘ KIẾP =====
function updateCanhGioi(player) {
  let old = player.canhGioi;
  let oldIndex = canhGiois.findIndex(c => c.name === old);

  for (let i = canhGiois.length - 1; i >= 0; i--) {
    if (player.tuVi >= canhGiois[i].require) {
      player.canhGioi = canhGiois[i].name;
      break;
    }
  }

  let newIndex = canhGiois.findIndex(c => c.name === player.canhGioi);

  // Kiểm tra có cần độ kiếp không
  if (newIndex > oldIndex && canhGiois[newIndex].doKiep > 0) {
    player.dangDoKiep = true;
    return "dokiep";
  }

  if (old !== player.canhGioi) {
    player.lichSu.push({
      thoiGian: Date.now(),
      suKien: `Đột phá lên ${player.canhGioi}`,
      tuVi: player.tuVi
    });
    return true;
  }
  return false;
}

// ===== ĐỘ KIẾP =====
function doKiep(player) {
  // Tỷ lệ thất bại tăng theo cảnh giới (tối đa 50%)
  let canhGioiIndex = canhGiois.findIndex(c => c.name === player.canhGioi);
  let tyLeThatBai = Math.min(5 + canhGioiIndex * 3, 50); // Max 50%

  let random = Math.random() * 100;
  let thanhCong = random > tyLeThatBai;

  if (thanhCong) {
    // Thành công - tặng pháp bảo thượng cổ ngẫu nhiên
    let pbThuongCo = { ...phapBaoThuongCo[Math.floor(Math.random() * phapBaoThuongCo.length)] };
    pbThuongCo.id = Date.now();
    pbThuongCo.dangTrangBi = false;

    // Thêm vào kho
    let kho = getKho(player._uid);
    kho.phapBao.push(pbThuongCo);
    saveKho(player._uid, kho);

    player.dangDoKiep = false;

    return {
      thanhCong: true,
      phapBao: pbThuongCo
    };
  } else {
    // Thất bại - mất 10% tu vi
    let tuViMat = Math.floor(player.tuVi * 0.1);
    player.tuVi = player.tuVi - tuViMat;
    player.dangDoKiep = false;

    return {
      thanhCong: false,
      tuViMat: tuViMat
    };
  }
}

// ===== TẠO NHIỆM VỤ NGẪU NHIÊN =====
function taoNhiemVu(player) {
  let capDo = Math.min(Math.floor(player.tuVi / 5000) + 1, 15);
  let nhiemVuPhuHop = nhiemVuList.filter(nv => nv.capDo <= capDo);
  let nv = nhiemVuPhuHop[Math.floor(Math.random() * nhiemVuPhuHop.length)];

  // Thay thế các biến ngẫu nhiên
  let tenQuai = ["Hắc Long", "Bạch Hổ", "Huyền Vũ", "Chu Tước", "Kỳ Lân", "Cửu Vĩ Hồ", "Kim Sí Điểu", "Thần Thú", "Ma Thần"];
  let tenBoiCanh = ["Cổ Mộ", "Bí Cảnh", "Thượng Cổ Di Tích", "Tiên Giới", "Ma Giới", "Động Phủ", "Sơn Động", "Thần Điện", "Vực Sâu"];
  let tenCaoNhan = ["Lão Tổ", "Tiên Tử", "Đạo Nhân", "Phật Tổ", "Ma Tôn", "Kiếm Thánh", "Đan Vương", "Thần Y", "Kiếm Thần"];
  let tenThanKhi = ["Thiên Kiếm", "Phục Ma Đao", "Càn Khôn Quyển", "Hỗn Độn Chung", "Bát Quái Lô", "Kim Cang Trác", "Phong Thần Phiến", "Hỏa Thần Lô"];
  let vLieu = ["Thiên Thạch", "Long Cốt", "Phượng Hoàng Lông", "Linh Mạch", "Huyền Thiết", "Vạn Niên Huyền Băng", "Thần Mộc", "Tiên Thảo"];
  let tenThanThu = ["Thanh Long", "Bạch Hổ", "Chu Tước", "Huyền Vũ", "Kỳ Lân", "Phượng Hoàng"];
  let tenTienNu = ["Hằng Nga", "Tiên Nữ", "Thiên Nữ", "Thánh Nữ"];
  let noiGiam = ["Ma Cung", "Tử Ngục", "Hỗn Độn Giới", "Vĩnh Hằng Chi Ngục"];
  let tenThan = ["Thiên Đế", "Ma Tổ", "Phật Tổ", "Thần Vương"];
  let soLuong = Math.floor(Math.random() * 10) + 1;

  let moTa = nv.moTa
    .replace(/{soLuong}/g, soLuong)
    .replace(/{tenQuai}/g, tenQuai[Math.floor(Math.random() * tenQuai.length)])
    .replace(/{tenBoiCanh}/g, tenBoiCanh[Math.floor(Math.random() * tenBoiCanh.length)])
    .replace(/{tenCaoNhan}/g, tenCaoNhan[Math.floor(Math.random() * tenCaoNhan.length)])
    .replace(/{tenThanKhi}/g, tenThanKhi[Math.floor(Math.random() * tenThanKhi.length)])
    .replace(/{vLieu}/g, vLieu[Math.floor(Math.random() * vLieu.length)])
    .replace(/{tenThanThu}/g, tenThanThu[Math.floor(Math.random() * tenThanThu.length)])
    .replace(/{tenTienNu}/g, tenTienNu[Math.floor(Math.random() * tenTienNu.length)])
    .replace(/{noiGiam}/g, noiGiam[Math.floor(Math.random() * noiGiam.length)])
    .replace(/{tenThan}/g, tenThan[Math.floor(Math.random() * tenThan.length)]);

  return {
    ...nv,
    moTa: moTa,
    id: Date.now(),
    hoanThanh: false
  };
}

// ===== TÍNH SỨC MẠNH CHIẾN ĐẤU =====
function tinhSucManh(player) {
  let sucManh = player.hp * player.satThuong / 100;

  // Cộng thêm từ pháp bảo thượng cổ
  player.phapBao.forEach(pb => {
    if (pb.dangTrangBi && pb.satThuongPvP) {
      sucManh += pb.satThuongPvP;
    }
  });

  return sucManh;
}

// ===== KIỂM TRA PHÁP BẢO THƯỢNG CỔ =====
function kiemTraThuongCo(player) {
  let coThuongCo = false;
  player.phapBao.forEach(pb => {
    if (pb.dangTrangBi && pb.loai === "Thượng Cổ Thần Khí") {
      coThuongCo = true;
    }
  });
  return coThuongCo;
}

// ===== AUTO CULTIVATE =====
function startAutoCultivate(uid) {
  let autoData = loadAutoData();
  if (!autoData[uid]) {
    autoData[uid] = {
      active: true,
      startTime: Date.now(),
      lastCultivate: Date.now()
    };
    saveAutoData(autoData);
    return true;
  }
  return false;
}

function stopAutoCultivate(uid) {
  let autoData = loadAutoData();
  if (autoData[uid]) {
    delete autoData[uid];
    saveAutoData(autoData);
    return true;
  }
  return false;
}

function processAutoCultivate() {
  let autoData = loadAutoData();
  let playerData = loadData();
  let changed = false;

  for (let uid in autoData) {
    if (!autoData[uid].active) continue;

    let now = Date.now();
    let timePassed = now - autoData[uid].lastCultivate;

    if (timePassed >= 60000) { // 1 phút
      let player = playerData[uid];
      if (player) {
        // Tu luyện tự động
        let gain = 10 + Math.floor(Math.random() * 20);
        if (player.tongMon) {
          let tm = tongMons.find(t => t.name === player.tongMon);
          if (tm) gain = Math.floor(gain * tm.heSoTL);
        }

        player.tuVi += gain;
        player.lastUpdate = now;

        // Random sự kiện khi treo máy
        if (Math.random() < 0.1) { // 10% có sự kiện
          let events = [
            { text: "Phát hiện linh dược, tăng thêm 50 tu vi", tuVi: 50 },
            { text: "Ngộ đạo dưới gốc cây, tăng thêm 100 tu vi", tuVi: 100 },
            { text: "Gặp kỳ ngộ, học được chiêu thức mới", tuVi: 200 },
            { text: "Bị tẩu hỏa nhập ma, mất 50 tu vi", tuVi: -50 },
            { text: "Cứu một người, được tặng 1000 tiền", tien: 1000 }
          ];

          let event = events[Math.floor(Math.random() * events.length)];
          if (event.tuVi) player.tuVi += event.tuVi;
          if (event.tien) player.tien += event.tien;

          player.lichSu.push({
            thoiGian: now,
            suKien: event.text,
            tuVi: player.tuVi
          });
        }

        updateCanhGioi(player);
        changed = true;
      }
      autoData[uid].lastCultivate = now;
    }
  }

  if (changed) {
    saveData(playerData);
    saveAutoData(autoData);
  }
}

// ===== COMMAND =====
module.exports.config = {
  name: "tutien",
  version: "4.0",
  hasPermssion: 0,
  credits: "lunar",
  description: "Game tu tiên hoàn",
  commandCategory: "Game",
  usages: "[thamgia|info|tu|auto|nv|tongmon|shop|kho|chuyen|cheta|san|pvp|dokiep|rank|top|ls|admin]",
  cooldowns: 3
};

module.exports.run = async function({ api, event, args }) {
  const { threadID, senderID, mentions, messageID } = event;
  let player = getPlayer(senderID);
  player._uid = senderID;

  // Xử lý auto cultivate
  processAutoCultivate();

  // ===== HELP =====
  if (args.length === 0) {
    return api.sendMessage(
      "🌟 𝐓𝐔 𝐓𝐈𝐄̂𝐍 𝐊𝐘̀ 𝐃𝐔𝐘𝐄̂𝐍 🌟\n\n" +
      "📜 𝐃𝐚𝐧𝐡 𝐬𝐚́𝐜𝐡 𝐥𝐞̣̂𝐧𝐡:\n" +
      "1. /tutien thamgia - Bắt đầu hành trình\n" +
      "2. /tutien info - Xem thông tin\n" +
      "3. /tutien tu [số] - Tu luyện\n" +
      "4. /tutien auto [on/off] - Treo máy tự động\n" +
      "5. /tutien nv [nhan/hoanthanh] - Nhiệm vụ\n" +
      "6. /tutien tongmon [số] - Tông môn\n" +
      "7. /tutien shop [mua số] - Mua đan dược\n" +
      "8. /tutien kho - Xem kho đồ\n" +
      "9. /tutien chuyen @tag [phapbao/dan] [số] [số lượng] - Chuyển đồ\n" +
      "10. /tutien cheta [tao số] - Chế tạo pháp bảo\n" +
      "11. /tutien san [số] - Săn yêu thú\n" +
      "12. /tutien pvp @tag - Tỷ thí\n" +
      "13. /tutien dokiep - Độ kiếp đột phá\n" +
      "14. /tutien rank - Bảng xếp hạng\n" +
      "15. /tutien top [tuvi/tien/danhvong] - Top\n" +
      "16. /tutien ls - Lịch sử tu luyện\n" +
      "17. /tutien admin - Quản lý (admin)",
      threadID
    );
  }

  // ===== THAM GIA =====
  if (args[0] === "thamgia") {
    if (player.tuVi > 0) 
      return api.sendMessage("⚠️ Bạn đã tham gia rồi!", threadID);

    player = {
      ten: `Đạo Hữu ${senderID.slice(0,8)}`,
      phe: Math.random() < 0.5 ? "Chính Đạo" : "Ma Đạo",
      tuVi: 0,
      canhGioi: "Phàm Nhân",
      tongMon: null,
      tien: 1000,
      tuoi: 16,
      theChat: Math.floor(Math.random() * 100) + 1,
      linhCan: Math.floor(Math.random() * 100) + 1,
      danhVong: 0,
      satThuong: 10,
      phongThu: 5,
      hp: 100,
      hpHienTai: 100,
      mp: 50,
      mpHienTai: 50,
      kyNang: ["Quyền Cước"],
      phapBao: [],
      nhiemVuHienTai: null,
      lichSu: [{ thoiGian: Date.now(), suKien: "Bắt đầu tu tiên", tuVi: 0 }],
      lastUpdate: Date.now(),
      dangDoKiep: false
    };
    savePlayer(senderID, player);

    return api.sendMessage(
      `✨ 𝐂𝐡𝐮́𝐜 𝐦𝐮̛̀𝐧𝐠 𝐛𝐚̣𝐧 𝐠𝐢𝐚 𝐧𝐡𝐚̣̂𝐩 𝐜𝐨𝐧 đ𝐮̛𝐨̛̀𝐧𝐠 𝐭𝐮 𝐭𝐢𝐞̂𝐧! ✨\n\n` +
      `👤 𝐓𝐞̂𝐧: ${player.ten}\n` +
      `⚖️ 𝐏𝐡𝐞: ${player.phe}\n` +
      `💪 𝐓𝐡𝐞̂̉ 𝐜𝐡𝐚̂́𝐭: ${player.theChat}\n` +
      `🧠 𝐋𝐢𝐧𝐡 𝐜𝐚̆𝐧: ${player.linhCan}\n` +
      `💰 𝐓𝐢𝐞̂̀𝐧 𝐤𝐡𝐨̛̉𝐢 đ𝐚̂̀𝐮: 1000\n\n` +
      `Hãy bắt đầu tu luyện với /tutien tu`,
      threadID
    );
  }

  // ===== INFO =====
  if (args[0] === "info") {
    let canhGioiInfo = canhGiois.find(c => c.name === player.canhGioi) || canhGiois[0];
    let trangBi = player.phapBao.filter(pb => pb.dangTrangBi).map(pb => pb.name).join(", ") || "Không có";

    return api.sendMessage(
      `📜 𝐓𝐡𝐨̂𝐧𝐠 𝐭𝐢𝐧 𝐧𝐡𝐚̂𝐧 𝐯𝐚̣̂𝐭\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `👤 𝐓𝐞̂𝐧: ${player.ten}\n` +
      `⚖️ 𝐏𝐡𝐞: ${player.phe}\n` +
      `🧘 𝐂𝐚̉𝐧𝐡 𝐠𝐢𝐨̛́𝐢: ${player.canhGioi}\n` +
      `✨ 𝐓𝐮 𝐯𝐢: ${player.tuVi.toLocaleString()}\n` +
      `📊 𝐂𝐚̂́𝐩 đ𝐨̣̂: ${Math.floor(player.tuVi/1000)+1}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `💪 𝐓𝐡𝐞̂̉ 𝐜𝐡𝐚̂́𝐭: ${player.theChat}\n` +
      `🧠 𝐋𝐢𝐧𝐡 𝐜𝐚̆𝐧: ${player.linhCan}\n` +
      `❤️ 𝐇𝐏: ${player.hpHienTai}/${player.hp}\n` +
      `💙 𝐌𝐏: ${player.mpHienTai}/${player.mp}\n` +
      `⚔️ 𝐒𝐚́𝐭 𝐭𝐡𝐮̛𝐨̛𝐧𝐠: ${player.satThuong}\n` +
      `🛡️ 𝐏𝐡𝐨̀𝐧𝐠 𝐭𝐡𝐮̉: ${player.phongThu}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `🏯 𝐓𝐨̂𝐧𝐠 𝐦𝐨̂𝐧: ${player.tongMon || "Chưa có"}\n` +
      `💰 𝐓𝐢𝐞̂̀𝐧: ${player.tien.toLocaleString()}\n` +
      `🏆 𝐃𝐚𝐧𝐡 𝐯𝐨̣𝐧𝐠: ${player.danhVong}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `🛡️ 𝐓𝐫𝐚𝐧𝐠 𝐛𝐢̣: ${trangBi}\n` +
      `⚔️ 𝐊𝐲̃ 𝐧𝐚̆𝐧𝐠: ${player.kyNang.join(", ")}`,
      threadID
    );
  }

  // ===== TU LUYỆN =====
  if (args[0] === "tu") {
    if (player.dangDoKiep) {
      return api.sendMessage("⚠️ Bạn đang trong quá trình độ kiếp! Hãy hoàn thành độ kiếp trước.", threadID);
    }

    let soLan = parseInt(args[1]) || 1;
    if (soLan > 10) soLan = 10;

    let tongGain = 0;
    let messages = [];

    for (let i = 0; i < soLan; i++) {
      let gain = 50 + Math.floor(Math.random() * 100);

      // Hệ số từ tông môn
      if (player.tongMon) {
        let tm = tongMons.find(t => t.name === player.tongMon);
        if (tm) gain = Math.floor(gain * tm.heSoTL);
      }

      // Hệ số từ linh căn
      gain = Math.floor(gain * (1 + player.linhCan / 200));

      player.tuVi += gain;
      tongGain += gain;

      // Có thể học kỹ năng mới
      if (Math.random() < 0.05) {
        let canhGioiKyNang = kyNangTheoCanhGioi[player.canhGioi] || [];
        let kyNangMoi = canhGioiKyNang.find(kn => !player.kyNang.includes(kn));
        if (kyNangMoi) {
          player.kyNang.push(kyNangMoi);
          messages.push(`🌟 Ngộ ra kỹ năng mới: ${kyNangMoi}`);
        }
      }
    }

    let up = updateCanhGioi(player);
    player.hpHienTai = Math.min(player.hp, player.hpHienTai + Math.floor(tongGain/10));
    player.mpHienTai = Math.min(player.mp, player.mpHienTai + Math.floor(tongGain/20));

    savePlayer(senderID, player);

    if (up === "dokiep") {
      return api.sendMessage(
        `🌌 𝐁𝐚̣𝐧 đ𝐚̃ đ𝐚̣𝐭 đ𝐞̂́𝐧 𝐠𝐢𝐨̛́𝐢 𝐡𝐚̣𝐧 đ𝐞̂̉ 𝐭𝐮 𝐭𝐢𝐞̂́𝐧 𝐥𝐞̂𝐧 ${player.canhGioi}!\n\n` +
        `⚡ 𝐂𝐚̂̀𝐧 𝐯𝐮̛𝐨̛̣𝐭 𝐪𝐮𝐚 𝐤𝐢𝐞̂́𝐩 𝐧𝐚̣𝐧 đ𝐞̂̉ đ𝐨̣̂𝐭 𝐩𝐡𝐚́.\n` +
        `Dùng /tutien dokiep để bắt đầu độ kiếp.`,
        threadID
      );
    }

    return api.sendMessage(
      `🧘 𝐓𝐮 𝐥𝐮𝐲𝐞̣̂𝐧 ${soLan} 𝐥𝐚̂̀𝐧\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `✨ 𝐓𝐚̆𝐧𝐠 ${tongGain} 𝐭𝐮 𝐯𝐢\n` +
      (up ? `🌌 𝐃𝐨̂̃𝐢 𝐥𝐞̂𝐧 ${player.canhGioi}!\n` : "") +
      (messages.length > 0 ? messages.join("\n") + "\n" : "") +
      `📊 𝐓𝐮 𝐯𝐢 𝐡𝐢𝐞̣̂𝐧 𝐭𝐚̣𝐢: ${player.tuVi.toLocaleString()}`,
      threadID
    );
  }

  // ===== ĐỘ KIẾP =====
  if (args[0] === "dokiep") {
    if (!player.dangDoKiep) {
      return api.sendMessage("⚠️ Bạn chưa cần độ kiếp!", threadID);
    }

    let ketQua = doKiep(player);
    savePlayer(senderID, player);

    if (ketQua.thanhCong) {
      return api.sendMessage(
        `🎉 𝐂𝐡𝐮́𝐜 𝐦𝐮̛̀𝐧𝐠! 𝐁𝐚̣𝐧 đ𝐚̃ 𝐯𝐮̛𝐨̛̣𝐭 𝐪𝐮𝐚 𝐤𝐢𝐞̂́𝐩 𝐧𝐚̣𝐧!\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🧘 𝐂𝐚̉𝐧𝐡 𝐠𝐢𝐨̛́𝐢 𝐦𝐨̛́𝐢: ${player.canhGioi}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🎁 𝐏𝐡𝐚̂̀𝐧 𝐭𝐡𝐮̛𝐨̛̉𝐧𝐠: ${ketQua.phapBao.name}\n` +
        `📜 ${ketQua.phapBao.moTa}\n` +
        `⚔️ Sát thương: +${ketQua.phapBao.satThuong}\n` +
        `🛡️ Phòng thủ: +${ketQua.phapBao.phongThu}\n` +
        `❤️ HP: +${ketQua.phapBao.hp}\n\n` +
        `📌 Vào /tutien kho để xem và trang bị.`,
        threadID
      );
    } else {
      return api.sendMessage(
        `💔 Đ𝐨̣̂ 𝐤𝐢𝐞̂́𝐩 𝐭𝐡𝐚̂́𝐭 𝐛𝐚̣𝐢!\n` +
        `📉 Mất ${ketQua.tuViMat.toLocaleString()} tu vi\n` +
        `📊 Tu vi còn lại: ${player.tuVi.toLocaleString()}\n\n` +
        `Hãy tiếp tục tu luyện và thử lại sau.`,
        threadID
      );
    }
  }

  // ===== AUTO CULTIVATE =====
  if (args[0] === "auto") {
    if (args[1] === "on") {
      if (startAutoCultivate(senderID)) {
        return api.sendMessage(
          "⏳ Đã bật chế độ tự động tu luyện!\n" +
          "Cứ mỗi 1 phút bạn sẽ được tăng tu vi.\n" +
          "Dùng 'tutien auto off' để tắt.",
          threadID
        );
      } else {
        return api.sendMessage("⚠️ Bạn đang bật chế độ auto rồi!", threadID);
      }
    } else if (args[1] === "off") {
      if (stopAutoCultivate(senderID)) {
        return api.sendMessage("✅ Đã tắt chế độ tự động tu luyện!", threadID);
      } else {
        return api.sendMessage("⚠️ Bạn chưa bật chế độ auto!", threadID);
      }
    } else {
      return api.sendMessage(
        "📌 Hướng dẫn auto:\n" +
        "- /tutien auto on: Bật tự động tu luyện\n" +
        "- /tutien auto off: Tắt tự động tu luyện",
        threadID
      );
    }
  }

  // ===== NHIỆM VỤ =====
  if (args[0] === "nv") {
    if (args[1] === "nhan") {
      if (player.nhiemVuHienTai && !player.nhiemVuHienTai.hoanThanh) {
        return api.sendMessage("⚠️ Bạn đang có nhiệm vụ chưa hoàn thành!", threadID);
      }

      let nv = taoNhiemVu(player);
      player.nhiemVuHienTai = nv;
      savePlayer(senderID, player);

      let msg = `📋 𝐍𝐡𝐢𝐞̣̂𝐦 𝐯𝐮̣ 𝐦𝐨̛́𝐢 (𝐂𝐚̂́𝐩 ${nv.capDo})\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `📌 ${nv.ten}\n` +
        `📝 ${nv.moTa}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🎁 𝐏𝐡𝐚̂̀𝐧 𝐭𝐡𝐮̛𝐨̛̉𝐧𝐠:\n` +
        `✨ Tu vi: +${nv.thuong.tuVi}\n` +
        `💰 Tiền: +${nv.thuong.tien}\n` +
        `🏆 Danh vọng: +${nv.thuong.danhVong}\n`;

      if (nv.thuong.phapBao) {
        msg += `🎁 Có thể nhận pháp bảo cấp ${nv.thuong.phapBaoCap || 1}\n`;
      }
      if (nv.thuong.phapBaoThuongCo) {
        msg += `🌟 Có thể nhận PHÁP BẢO THƯỢNG CỔ!\n`;
      }

      msg += `━━━━━━━━━━━━━━━━\nDùng 'tutien nv hoanthanh' khi hoàn thành`;

      return api.sendMessage(msg, threadID);
    } else if (args[1] === "hoanthanh") {
      if (!player.nhiemVuHienTai) {
        return api.sendMessage("⚠️ Bạn chưa nhận nhiệm vụ!", threadID);
      }

      if (player.nhiemVuHienTai.hoanThanh) {
        return api.sendMessage("⚠️ Nhiệm vụ đã hoàn thành rồi!", threadID);
      }

      // Random tỷ lệ hoàn thành dựa vào cấp độ
      let tiLeHoanThanh = 0.7 - (player.nhiemVuHienTai.capDo * 0.02); // Giảm dần theo cấp
      tiLeHoanThanh = Math.max(0.3, Math.min(0.9, tiLeHoanThanh)); // Giới hạn 30-90%

      if (Math.random() < tiLeHoanThanh) {
        let nv = player.nhiemVuHienTai;
        player.tuVi += nv.thuong.tuVi;
        player.tien += nv.thuong.tien;
        player.danhVong += nv.thuong.danhVong;
        nv.hoanThanh = true;

        let msg = `✅ 𝐇𝐨𝐚̀𝐧 𝐭𝐡𝐚̀𝐧𝐡 𝐧𝐡𝐢𝐞̣̂𝐦 𝐯𝐮̣!\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `🎁 𝐍𝐡𝐚̣̂𝐧 𝐭𝐡𝐮̛𝐨̛̉𝐧𝐠:\n` +
          `✨ +${nv.thuong.tuVi} tu vi\n` +
          `💰 +${nv.thuong.tien} tiền\n` +
          `🏆 +${nv.thuong.danhVong} danh vọng\n`;

        // Thưởng pháp bảo nếu có
        if (nv.thuong.phapBao) {
          let capDo = nv.thuong.phapBaoCap || 1;
          let pbPhuHop = phapBao.filter(p => p.capDo <= capDo);
          let pb = pbPhuHop[Math.floor(Math.random() * pbPhuHop.length)];

          let kho = getKho(senderID);
          kho.phapBao.push({...pb, id: Date.now(), dangTrangBi: false});
          saveKho(senderID, kho);

          msg += `🎁 Nhận được pháp bảo: ${pb.name}\n`;
        }

        // Thưởng pháp bảo thượng cổ nếu có
        if (nv.thuong.phapBaoThuongCo) {
          let pb = {...phapBaoThuongCo[Math.floor(Math.random() * phapBaoThuongCo.length)]};
          pb.id = Date.now();
          pb.dangTrangBi = false;

          let kho = getKho(senderID);
          kho.phapBao.push(pb);
          saveKho(senderID, kho);

          msg += `🌟 𝐍𝐇𝐀̣̂𝐍 Đ𝐔̛𝐎̛̣𝐂 𝐏𝐇𝐀́𝐏 𝐁𝐀̉𝐎 𝐓𝐇𝐔̛𝐎̛̣𝐍𝐆 𝐂𝐎̂̉: ${pb.name}\n`;
        }

        player.lichSu.push({
          thoiGian: Date.now(),
          suKien: `Hoàn thành nhiệm vụ ${nv.ten}`,
          tuVi: player.tuVi
        });

        updateCanhGioi(player);
        savePlayer(senderID, player);

        return api.sendMessage(msg, threadID);
      } else {
        return api.sendMessage(
          "❌ Nhiệm vụ thất bại! Hãy thử lại với 'tutien nv nhan'",
          threadID
        );
      }
    } else {
      if (player.nhiemVuHienTai && !player.nhiemVuHienTai.hoanThanh) {
        let nv = player.nhiemVuHienTai;
        return api.sendMessage(
          `📋 𝐍𝐡𝐢𝐞̣̂𝐦 𝐯𝐮̣ 𝐡𝐢𝐞̣̂𝐧 𝐭𝐚̣𝐢\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `📌 ${nv.ten}\n` +
          `📝 ${nv.moTa}\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `Dùng 'tutien nv hoanthanh' để hoàn thành`,
          threadID
        );
      } else {
        return api.sendMessage(
          "📌 Hướng dẫn nhiệm vụ:\n" +
          "- /tutien nv nhan: Nhận nhiệm vụ mới\n" +
          "- /tutien nv hoanthanh: Hoàn thành nhiệm vụ",
          threadID
        );
      }
    }
  }

  // ===== TÔNG MÔN =====
  if (args[0] === "tongmon") {
    if (!args[1]) {
      let msg = "🏯 𝐃𝐚𝐧𝐡 𝐬𝐚́𝐜𝐡 𝐭𝐨̂𝐧𝐠 𝐦𝐨̂𝐧\n━━━━━━━━━━━━━━━━\n";
      tongMons.forEach((t, i) => {
        msg += `${i+1}. ${t.name}\n`;
        msg += `   📝 ${t.desc}\n`;
        msg += `   ✨ Hệ số: x${t.heSoTL}\n`;
        msg += `   ⚔️ Kỹ năng: ${t.kyNang.join(", ")}\n\n`;
      });
      msg += "Dùng: /tutien tongmon [số] để gia nhập";
      return api.sendMessage(msg, threadID);
    } else {
      let index = parseInt(args[1]) - 1;
      if (index < 0 || index >= tongMons.length) 
        return api.sendMessage("❌ Số không hợp lệ!", threadID);

      if (player.tongMon) {
        return api.sendMessage(`⚠️ Bạn đang ở ${player.tongMon} rồi!`, threadID);
      }

      player.tongMon = tongMons[index].name;
      // Học kỹ năng của tông môn
      tongMons[index].kyNang.forEach(kn => {
        if (!player.kyNang.includes(kn)) {
          player.kyNang.push(kn);
        }
      });

      savePlayer(senderID, player);

      return api.sendMessage(
        `✅ 𝐆𝐢𝐚 𝐧𝐡𝐚̣̂𝐩 ${player.tongMon} 𝐭𝐡𝐚̀𝐧𝐡 𝐜𝐨̂𝐧𝐠!\n` +
        `📝 ${tongMons[index].desc}\n` +
        `✨ Hệ số tu luyện: x${tongMons[index].heSoTL}`,
        threadID
      );
    }
  }

  // ===== KHO ĐỒ =====
  if (args[0] === "kho") {
    let kho = getKho(senderID);

    if (kho.phapBao.length === 0 && kho.danDuoc.length === 0) {
      return api.sendMessage("📦 Kho đồ trống!", threadID);
    }

    let msg = "📦 𝐊𝐇𝐎 Đ𝐎̂̀\n━━━━━━━━━━━━━━━━\n";

    if (kho.phapBao.length > 0) {
      msg += "🔮 𝐏𝐇𝐀́𝐏 𝐁𝐀̉𝐎:\n";
      kho.phapBao.forEach((pb, i) => {
        msg += `${i+1}. ${pb.name} ${pb.dangTrangBi ? '✅' : ''}\n`;
        msg += `   ⚔️ DMG: +${pb.satThuong || 0} | 🛡️ DEF: +${pb.phongThu || 0} | ❤️ HP: +${pb.hp || 0}\n`;
        if (pb.loai === "Thượng Cổ Thần Khí") {
          msg += `   🌟 THƯỢNG CỔ THẦN KHÍ\n`;
        }
        msg += `   📌 ${pb.moTa || ''}\n\n`;
      });
    }

    if (kho.danDuoc.length > 0) {
      msg += "💊 𝐃𝐀𝐍 𝐃𝐔̛𝐎̛̣𝐂:\n";
      kho.danDuoc.forEach((dd, i) => {
        msg += `${i+1}. ${dd.name} (x${dd.soLuong || 1})\n`;
        msg += `   ✨ Tăng: +${dd.tangTuVi} tu vi\n`;
        msg += `   📌 ${dd.moTa || ''}\n\n`;
      });
    }

    msg += "━━━━━━━━━━━━━━━━\n";
    msg += "📌 Reply số thứ tự để dùng đồ\n";
    msg += "VD: reply 1 để dùng pháp bảo số 1, 2 để dùng đan dược số 2";

    return api.sendMessage(msg, threadID, (err, info) => {
      if (!err) {
        global.client.handleReply.push({
          name: module.exports.config.name,
          messageID: info.messageID,
          author: senderID,
          type: "useItem"
        });
      }
    });
  }

  // ===== CHUYỂN ĐỒ =====
  if (args[0] === "chuyen") {
    // Kiểm tra tag người nhận
    let targetID = Object.keys(mentions)[0];
    if (!targetID) {
      return api.sendMessage(
        "❌ Hãy tag người bạn muốn chuyển đồ!\n" +
        "VD: /tutien chuyen @nguoidung phapbao 1 2",
        threadID
      );
    }

    if (targetID === senderID) {
      return api.sendMessage("❌ Không thể tự chuyển đồ cho mình!", threadID);
    }

    // Kiểm tra loại đồ cần chuyển
    let loaiDo = args[1];
    if (!loaiDo || (loaiDo !== "phapbao" && loaiDo !== "dan")) {
      return api.sendMessage("❌ Vui lòng chọn loại đồ cần chuyển: phapbao hoặc dan", threadID);
    }

    // Kiểm tra số thứ tự
    let soThuTu = parseInt(args[2]) - 1;
    if (isNaN(soThuTu) || soThuTu < 0) {
      return api.sendMessage("❌ Số thứ tự không hợp lệ!", threadID);
    }

    // Kiểm tra số lượng
    let soLuong = parseInt(args[3]) || 1;
    if (soLuong < 1) {
      return api.sendMessage("❌ Số lượng phải lớn hơn 0!", threadID);
    }

    // Lấy kho của người gửi
    let khoGui = getKho(senderID);

    if (loaiDo === "phapbao") {
      // Kiểm tra pháp bảo tồn tại
      if (soThuTu >= khoGui.phapBao.length) {
        return api.sendMessage("❌ Không tìm thấy pháp bảo với số thứ tự này!", threadID);
      }

      let phapBaoChuyen = khoGui.phapBao[soThuTu];

      // Kiểm tra pháp bảo đang trang bị
      if (phapBaoChuyen.dangTrangBi) {
        return api.sendMessage("❌ Không thể chuyển pháp bảo đang trang bị! Hãy tháo ra trước.", threadID);
      }

      // Xóa pháp bảo khỏi kho người gửi
      khoGui.phapBao.splice(soThuTu, 1);
      saveKho(senderID, khoGui);

      // Thêm vào kho người nhận
      let khoNhan = getKho(targetID);
      phapBaoChuyen.id = Date.now(); // Tạo ID mới
      phapBaoChuyen.dangTrangBi = false;
      khoNhan.phapBao.push(phapBaoChuyen);
      saveKho(targetID, khoNhan);

      // Ghi log
      player.lichSu.push({
        thoiGian: Date.now(),
        suKien: `Chuyển ${phapBaoChuyen.name} cho người chơi ${targetID}`,
        tuVi: player.tuVi
      });
      savePlayer(senderID, player);

      // Lấy tên người nhận
      let tenNguoiNhan = (await api.getUserInfo(targetID))[targetID].name || "Người chơi";

      return api.sendMessage(
        `✅ 𝐂𝐡𝐮𝐲𝐞̂̉𝐧 đ𝐨̂̀ 𝐭𝐡𝐚̀𝐧𝐡 𝐜𝐨̂𝐧𝐠!\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `📦 Đồ: ${phapBaoChuyen.name}\n` +
        `📤 Người gửi: ${player.ten}\n` +
        `📥 Người nhận: ${tenNguoiNhan}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `💰 Phí giao dịch: Miễn phí`,
        threadID
      );

    } else if (loaiDo === "dan") {
      // Kiểm tra đan dược tồn tại
      if (soThuTu >= khoGui.danDuoc.length) {
        return api.sendMessage("❌ Không tìm thấy đan dược với số thứ tự này!", threadID);
      }

      let danDuocChuyen = khoGui.danDuoc[soThuTu];
      let soLuongHienCo = danDuocChuyen.soLuong || 1;

      // Kiểm tra số lượng
      if (soLuong > soLuongHienCo) {
        return api.sendMessage(`❌ Bạn chỉ có ${soLuongHienCo} viên ${danDuocChuyen.name}!`, threadID);
      }

      // Giảm số lượng trong kho người gửi
      if (soLuong === soLuongHienCo) {
        // Xóa nếu chuyển hết
        khoGui.danDuoc.splice(soThuTu, 1);
      } else {
        // Giảm số lượng
        danDuocChuyen.soLuong -= soLuong;
      }
      saveKho(senderID, khoGui);

      // Thêm vào kho người nhận
      let khoNhan = getKho(targetID);
      let danNhan = khoNhan.danDuoc.find(d => d.name === danDuocChuyen.name);

      if (danNhan) {
        danNhan.soLuong = (danNhan.soLuong || 1) + soLuong;
      } else {
        khoNhan.danDuoc.push({
          ...danDuocChuyen,
          soLuong: soLuong,
          id: Date.now()
        });
      }
      saveKho(targetID, khoNhan);

      // Ghi log
      player.lichSu.push({
        thoiGian: Date.now(),
        suKien: `Chuyển ${soLuong} ${danDuocChuyen.name} cho người chơi ${targetID}`,
        tuVi: player.tuVi
      });
      savePlayer(senderID, player);

      // Lấy tên người nhận
      let tenNguoiNhan = (await api.getUserInfo(targetID))[targetID].name || "Người chơi";

      return api.sendMessage(
        `✅ 𝐂𝐡𝐮𝐲𝐞̂̉𝐧 đ𝐨̂̀ 𝐭𝐡𝐚̀𝐧𝐡 𝐜𝐨̂𝐧𝐠!\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `📦 Đồ: ${soLuong} ${danDuocChuyen.name}\n` +
        `📤 Người gửi: ${player.ten}\n` +
        `📥 Người nhận: ${tenNguoiNhan}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `💰 Phí giao dịch: Miễn phí`,
        threadID
      );
    }
  }

  // ===== SHOP =====
  if (args[0] === "shop") {
    if (args[1] === "mua") {
      let index = parseInt(args[2]) - 1;
      if (index < 0 || index >= danDuoc.length) 
        return api.sendMessage("❌ Số không hợp lệ!", threadID);

      let item = danDuoc[index];
      if (player.tien < item.gia) {
        return api.sendMessage(`❌ Không đủ tiền! Cần ${item.gia.toLocaleString()}`, threadID);
      }

      player.tien -= item.gia;

      // Thêm vào kho
      let kho = getKho(senderID);
      let danDuocTrongKho = kho.danDuoc.find(d => d.name === item.name);
      if (danDuocTrongKho) {
        danDuocTrongKho.soLuong = (danDuocTrongKho.soLuong || 1) + 1;
      } else {
        kho.danDuoc.push({...item, soLuong: 1, id: Date.now()});
      }
      saveKho(senderID, kho);

      player.lichSu.push({
        thoiGian: Date.now(),
        suKien: `Mua ${item.name}`,
        tuVi: player.tuVi
      });

      savePlayer(senderID, player);

      return api.sendMessage(
        `✅ Mua ${item.name} thành công!\n` +
        `📦 Đã thêm vào kho\n` +
        `💰 Còn lại: ${player.tien.toLocaleString()} tiền`,
        threadID
      );
    } else {
      let msg = "🏪 𝐂𝐔̛̉𝐀 𝐇𝐀̀𝐍𝐆 Đ𝐀𝐍 𝐃𝐔̛𝐎̛̣𝐂\n━━━━━━━━━━━━━━━━\n";
      danDuoc.forEach((item, i) => {
        msg += `${i+1}. ${item.name}\n`;
        msg += `   💰 Giá: ${item.gia.toLocaleString()} tiền\n`;
        msg += `   ✨ Tăng: ${item.tangTuVi.toLocaleString()} tu vi\n`;
        msg += `   📌 ${item.moTa}\n\n`;
      });
      msg += "Dùng: /tutien shop mua [số]";
      return api.sendMessage(msg, threadID);
    }
  }

  // ===== CHẾ TẠO PHÁP BẢO =====
  if (args[0] === "cheta") {
    if (args[1] === "tao") {
      let index = parseInt(args[2]) - 1;
      if (index < 0 || index >= phapBao.length) 
        return api.sendMessage("❌ Số không hợp lệ!", threadID);

      let pb = phapBao[index];
      if (player.tien < pb.gia) {
        return api.sendMessage(`❌ Không đủ tiền! Cần ${pb.gia.toLocaleString()}`, threadID);
      }

      // Kiểm tra cấp độ
      let canhGioiIndex = canhGiois.findIndex(c => c.name === player.canhGioi);
      if (canhGioiIndex + 1 < pb.capDo) {
        return api.sendMessage(`❌ Cảnh giới chưa đủ! Cần cấp ${pb.capDo}`, threadID);
      }

      player.tien -= pb.gia;

      // Thêm vào kho thay vì trang bị luôn
      let kho = getKho(senderID);
      kho.phapBao.push({
        ...pb,
        id: Date.now(),
        dangTrangBi: false
      });
      saveKho(senderID, kho);

      player.lichSu.push({
        thoiGian: Date.now(),
        suKien: `Chế tạo ${pb.name}`,
        tuVi: player.tuVi
      });

      savePlayer(senderID, player);

      return api.sendMessage(
        `✅ 𝐂𝐡𝐞̂́ 𝐭𝐚̣𝐨 𝐭𝐡𝐚̀𝐧𝐡 𝐜𝐨̂𝐧𝐠 ${pb.name}!\n` +
        `📦 Đã thêm vào kho\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `⚔️ Sát thương: +${pb.satThuong || 0}\n` +
        `🛡️ Phòng thủ: +${pb.phongThu || 0}\n` +
        `❤️ HP: +${pb.hp || 0}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `💰 Tiền còn lại: ${player.tien.toLocaleString()}`,
        threadID
      );
    } else {
      let msg = "⚒️ 𝐂𝐇𝐄̂́ 𝐓𝐀̣𝐎 𝐏𝐇𝐀́𝐏 𝐁𝐀̉𝐎\n━━━━━━━━━━━━━━━━\n";
      phapBao.forEach((pb, i) => {
        msg += `${i+1}. ${pb.name}\n`;
        msg += `   💰 Giá: ${pb.gia.toLocaleString()} tiền\n`;
        msg += `   ⚔️ Chỉ số: +${pb.satThuong || 0} dmg, +${pb.phongThu || 0} def, +${pb.hp || 0} hp\n`;
        msg += `   📊 Cấp độ: ${pb.capDo}\n`;
        msg += `   📌 ${pb.moTa}\n\n`;
      });
      msg += "Dùng: /tutien cheta tao [số]";
      return api.sendMessage(msg, threadID);
    }
  }

  // ===== SĂN BẮT YÊU THÚ =====
  if (args[0] === "san") {
    if (player.hpHienTai <= 0) {
      return api.sendMessage("❌ Bạn đang bị thương! Hãy hồi phục.", threadID);
    }

    // Chọn quái theo cấp
    let capDoQuai = parseInt(args[1]) || 0;
    let quai;

    if (capDoQuai > 0 && capDoQuai <= quaiVat.length) {
      quai = quaiVat[capDoQuai - 1];
    } else {
      // Tự động chọn quái phù hợp với tu vi
      for (let i = quaiVat.length - 1; i >= 0; i--) {
        if (player.tuVi >= quaiVat[i].yeuCauTuVi) {
          quai = quaiVat[i];
          break;
        }
      }
    }

    if (!quai) {
      return api.sendMessage("❌ Không tìm thấy quái phù hợp với tu vi của bạn!", threadID);
    }

    // Kiểm tra tu vi
    if (player.tuVi < quai.yeuCauTuVi) {
      return api.sendMessage(`❌ Bạn cần ít nhất ${quai.yeuCauTuVi.toLocaleString()} tu vi để đánh ${quai.name}!`, threadID);
    }

    // Tính tỷ lệ thua
    let tyLeThua = quai.tyLeThua;

    // Giảm tỷ lệ thua nếu có pháp bảo thượng cổ
    if (kiemTraThuongCo(player)) {
      tyLeThua = Math.max(2, tyLeThua - 2); // Giảm 2% nhưng không dưới 2%
    }

    // Random kết quả
    let random = Math.random() * 100;
    let thang = random > tyLeThua;

    if (!thang) {
      // Thua
      let satThuongNhan = Math.floor(quai.satThuong * (1 - player.phongThu / 1000));
      player.hpHienTai -= satThuongNhan;
      if (player.hpHienTai < 0) player.hpHienTai = 0;

      savePlayer(senderID, player);

      return api.sendMessage(
        `❌ 𝐓𝐇𝐔𝐀 𝐓𝐑𝐎𝐍𝐆 𝐓𝐑𝐀̣̂𝐍 Đ𝐀́𝐍𝐇 𝐕𝐎̛́𝐈 ${quai.name}!\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `💥 Sát thương nhận: ${satThuongNhan}\n` +
        `❤️ HP còn lại: ${player.hpHienTai}/${player.hp}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `Hãy hồi phục và thử lại!`,
        threadID
      );
    } else {
      // Thắng
      player.tuVi += quai.tuViThuong;
      player.tien += quai.tienThuong;

      // Random rơi đồ
      let roiDoMsg = "";
      if (Math.random() < 0.1) { // 10% rơi pháp bảo
        let pb = phapBao[Math.floor(Math.random() * phapBao.length)];
        let kho = getKho(senderID);
        kho.phapBao.push({...pb, id: Date.now(), dangTrangBi: false});
        saveKho(senderID, kho);
        roiDoMsg = `🎁 Nhặt được pháp bảo: ${pb.name}\n`;
      }

      if (Math.random() < 0.05) { // 5% rơi đan dược
        let dd = danDuoc[Math.floor(Math.random() * danDuoc.length)];
        let kho = getKho(senderID);
        let danTrongKho = kho.danDuoc.find(d => d.name === dd.name);
        if (danTrongKho) {
          danTrongKho.soLuong = (danTrongKho.soLuong || 1) + 1;
        } else {
          kho.danDuoc.push({...dd, soLuong: 1, id: Date.now()});
        }
        saveKho(senderID, kho);
        roiDoMsg += `💊 Nhặt được đan dược: ${dd.name}\n`;
      }

      // Hồi phục một chút HP
      player.hpHienTai = Math.min(player.hp, player.hpHienTai + Math.floor(quai.satThuong / 5));

      updateCanhGioi(player);
      savePlayer(senderID, player);

      return api.sendMessage(
        `⚔️ 𝐂𝐇𝐈𝐄̂́𝐍 Đ𝐀̂́𝐔 𝐕𝐎̛́𝐈 ${quai.name}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `✅ 𝐂𝐇𝐈𝐄̂́𝐍 𝐓𝐇𝐀̆́𝐍𝐆!\n` +
        `✨ Nhận ${quai.tuViThuong.toLocaleString()} tu vi\n` +
        `💰 Nhận ${quai.tienThuong.toLocaleString()} tiền\n` +
        roiDoMsg +
        `━━━━━━━━━━━━━━━━\n` +
        `❤️ HP còn lại: ${player.hpHienTai}/${player.hp}`,
        threadID
      );
    }
  }

  // ===== GIAO ĐẤU =====
  if (args[0] === "pvp") {
    let targetID = Object.keys(mentions)[0];
    if (!targetID) {
      return api.sendMessage("❌ Hãy tag người bạn muốn tỷ thí!", threadID);
    }

    if (targetID === senderID) {
      return api.sendMessage("❌ Không thể tự đánh mình!", threadID);
    }

    let target = getPlayer(targetID);

    if (player.hpHienTai <= 0 || target.hpHienTai <= 0) {
      return api.sendMessage("❌ Một trong hai đang bị thương!", threadID);
    }

    // Tính toán chiến đấu
    let playerPower = player.hp * player.satThuong / 100;
    let targetPower = target.hp * target.satThuong / 100;

    // Cộng thêm sức mạnh từ pháp bảo thượng cổ
    if (kiemTraThuongCo(player)) playerPower += 50000;
    if (kiemTraThuongCo(target)) targetPower += 50000;

    let winner, loser, winnerUID, loserUID;
    let damage;

    if (playerPower > targetPower) {
      winner = player;
      loser = target;
      winnerUID = senderID;
      loserUID = targetID;
      damage = Math.floor(Math.random() * 200) + 100;
    } else if (targetPower > playerPower) {
      winner = target;
      loser = player;
      winnerUID = targetID;
      loserUID = senderID;
      damage = Math.floor(Math.random() * 200) + 100;
    } else {
      // Hòa
      damage = Math.floor(Math.random() * 100) + 50;
      player.hpHienTai -= damage;
      target.hpHienTai -= damage;

      savePlayer(senderID, player);
      savePlayer(targetID, target);

      return api.sendMessage(
        `⚔️ 𝐓𝐘̉ 𝐓𝐇𝐈́ 𝐆𝐈𝐔̛̃𝐀 ${player.ten} 𝐕𝐀̀ ${target.ten}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `🤝 𝐊𝐄̂́𝐓 𝐐𝐔𝐀̉: HÒA\n` +
        `💥 Sát thương qua lại: ${damage}\n` +
        `━━━━━━━━━━━━━━━━\n` +
        `❤️ ${player.ten}: ${player.hpHienTai}/${player.hp}\n` +
        `❤️ ${target.ten}: ${target.hpHienTai}/${target.hp}`,
        threadID
      );
    }

    // Cập nhật HP
    let loserPlayer = getPlayer(loserUID);
    loserPlayer.hpHienTai -= damage;
    if (loserPlayer.hpHienTai < 0) loserPlayer.hpHienTai = 0;

    // Thưởng cho người thắng
    let winnerPlayer = getPlayer(winnerUID);
    let tuViThuong = Math.floor(loser.tuVi * 0.01) + 100;
    let tienThuong = Math.floor(loser.tien * 0.02) + 500;

    winnerPlayer.tuVi += tuViThuong;
    winnerPlayer.tien += tienThuong;

    // Ghi log
    winnerPlayer.lichSu.push({
      thoiGian: Date.now(),
      suKien: `Thắng PvP trước ${loser.ten}`,
      tuVi: winnerPlayer.tuVi
    });

    loserPlayer.lichSu.push({
      thoiGian: Date.now(),
      suKien: `Thua PvP trước ${winner.ten}`,
      tuVi: loserPlayer.tuVi
    });

    savePlayer(senderID, player);
    savePlayer(targetID, target);
    savePlayer(winnerUID, winnerPlayer);
    savePlayer(loserUID, loserPlayer);

    return api.sendMessage(
      `⚔️ 𝐓𝐘̉ 𝐓𝐇𝐈́ 𝐆𝐈𝐔̛̃𝐀 ${player.ten} 𝐕𝐀̀ ${target.ten}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `✅ 𝐍𝐆𝐔̛𝐎̛̀𝐈 𝐓𝐇𝐀̆́𝐍𝐆: ${winnerPlayer.ten}\n` +
      `💔 𝐍𝐆𝐔̛𝐎̛̀𝐈 𝐓𝐇𝐔𝐀: ${loserPlayer.ten}\n` +
      `💥 Sát thương: ${damage}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `✨ Người thắng nhận:\n` +
      `   +${tuViThuong} tu vi\n` +
      `   +${tienThuong} tiền`,
      threadID
    );
  }

  // ===== XEM PHÁP BẢO ĐANG TRANG BỊ =====
  if (args[0] === "pb") {
    if (player.phapBao.length === 0) {
      return api.sendMessage("❌ Bạn chưa có pháp bảo nào đang trang bị!", threadID);
    }

    let msg = "🔮 𝐃𝐀𝐍𝐇 𝐒𝐀́𝐂𝐇 𝐏𝐇𝐀́𝐏 𝐁𝐀̉𝐎 Đ𝐀𝐍𝐆 𝐓𝐑𝐀𝐍𝐆 𝐁𝐈̣\n━━━━━━━━━━━━━━━━\n";
    player.phapBao.forEach((pb, i) => {
      msg += `${i+1}. ${pb.name}\n`;
      msg += `   ⚔️ DMG: +${pb.satThuong || 0}\n`;
      msg += `   🛡️ DEF: +${pb.phongThu || 0}\n`;
      msg += `   ❤️ HP: +${pb.hp || 0}\n`;
      if (pb.loai === "Thượng Cổ Thần Khí") {
        msg += `   🌟 THƯỢNG CỔ THẦN KHÍ\n`;
      }
      msg += "\n";
    });

    return api.sendMessage(msg, threadID);
  }

  // ===== BẢNG XẾP HẠNG =====
  if (args[0] === "rank") {
    let data = loadData();
    let sorted = Object.entries(data)
      .sort((a, b) => b[1].tuVi - a[1].tuVi)
      .slice(0, 10);

    let msg = "🏆 𝐁𝐀̉𝐍𝐆 𝐗𝐄̂́𝐏 𝐇𝐀̣𝐍𝐆 𝐓𝐔 𝐓𝐈𝐄̂𝐍\n━━━━━━━━━━━━━━━━\n";
    sorted.forEach(([uid, p], i) => {
      msg += `${i+1}. ${p.ten}\n`;
      msg += `   ✨ Tu vi: ${p.tuVi.toLocaleString()}\n`;
      msg += `   🧘 Cảnh giới: ${p.canhGioi}\n`;
      msg += `   🏯 Tông môn: ${p.tongMon || "Tán Tu"}\n\n`;
    });

    return api.sendMessage(msg, threadID);
  }

  // ===== TOP =====
  if (args[0] === "top") {
    let type = args[1] || "tuvi";
    let data = loadData();

    let sorted;
    if (type === "tuvi") {
      sorted = Object.entries(data).sort((a, b) => b[1].tuVi - a[1].tuVi);
    } else if (type === "tien") {
      sorted = Object.entries(data).sort((a, b) => b[1].tien - a[1].tien);
    } else if (type === "danhvong") {
      sorted = Object.entries(data).sort((a, b) => b[1].danhVong - a[1].danhVong);
    } else {
      return api.sendMessage("❌ Loại không hợp lệ! Dùng: tuvi/tien/danhvong", threadID);
    }

    sorted = sorted.slice(0, 10);

    let msg = `📊 𝐓𝐎𝐏 𝟏𝟎 𝐓𝐇𝐄𝐎 ${type.toUpperCase()}\n━━━━━━━━━━━━━━━━\n`;
    sorted.forEach(([uid, p], i) => {
      msg += `${i+1}. ${p.ten}\n`;
      msg += `   ✨ ${type}: ${p[type].toLocaleString()}\n`;
    });

    return api.sendMessage(msg, threadID);
  }

  // ===== LỊCH SỬ =====
  if (args[0] === "ls") {
    if (player.lichSu.length === 0) {
      return api.sendMessage("❌ Chưa có lịch sử!", threadID);
    }

    let recent = player.lichSu.slice(-10).reverse();
    let msg = "📜 𝐋𝐢̣𝐜𝐡 𝐬𝐮̛̉ 𝐭𝐮 𝐥𝐮𝐲𝐞̣̂𝐧\n━━━━━━━━━━━━━━━━\n";
    recent.forEach((ls, i) => {
      let date = new Date(ls.thoiGian).toLocaleString("vi-VN");
      msg += `${i+1}. ${ls.suKien}\n`;
      msg += `   📅 ${date}\n`;
      msg += `   ✨ Tu vi: ${ls.tuVi.toLocaleString()}\n\n`;
    });

    return api.sendMessage(msg, threadID);
  }

  // ===== ADMIN =====
  if (args[0] === "admin") {
    // Kiểm tra quyền admin - Thay bằng UID admin của bạn
    let admins = ["61588287399958"]; // Thay UID admin của bạn vào đây
    if (!admins.includes(senderID)) {
      return api.sendMessage("❌ Bạn không có quyền admin!", threadID);
    }

    if (args[1] === "list") {
      let data = loadData();
      let msg = "📋 𝐃𝐚𝐧𝐡 𝐬𝐚́𝐜𝐡 𝐧𝐠𝐮̛𝐨̛̀𝐢 𝐜𝐡𝐨̛𝐢\n━━━━━━━━━━━━━━━━\n";
      for (let uid in data) {
        msg += `- ${uid}: ${data[uid].ten}\n`;
        msg += `  ✨ Tu vi: ${data[uid].tuVi.toLocaleString()}\n`;
        msg += `  🧘 Cảnh giới: ${data[uid].canhGioi}\n`;
        msg += `  💰 Tiền: ${data[uid].tien.toLocaleString()}\n\n`;
      }
      return api.sendMessage(msg, threadID);
    }

    if (args[1] === "set") {
      let uid = args[2];
      let field = args[3];
      let value = args[4];

      if (!uid || !field || !value) {
        return api.sendMessage("❌ Sai cú pháp! Dùng: set [UID] [field] [value]", threadID);
      }

      let target = getPlayer(uid);
      if (!target) {
        return api.sendMessage("❌ Không tìm thấy người chơi!", threadID);
      }

      if (!Object.keys(target).includes(field)) {
        return api.sendMessage("❌ Field không hợp lệ!", threadID);
      }

      target[field] = isNaN(value) ? value : parseInt(value);
      savePlayer(uid, target);

      return api.sendMessage(`✅ Đã sửa ${field} của ${target.ten} thành ${target[field]}`, threadID);
    }

    if (args[1] === "reset") {
      let uid = args[2];
      if (!uid) {
        return api.sendMessage("❌ Cần UID người chơi!", threadID);
      }

      let data = loadData();
      delete data[uid];
      saveData(data);

      // Xóa kho
      let khoData = loadKhoData();
      delete khoData[uid];
      saveKhoData(khoData);

      return api.sendMessage(`✅ Đã reset người chơi ${uid}`, threadID);
    }

    return api.sendMessage(
      "📌 Admin commands:\n" +
      "- /tutien admin list: Xem danh sách\n" +
      "- /tutien admin set [UID] [field] [value]: Sửa thông tin\n" +
      "- /tutien admin reset [UID]: Reset người chơi",
      threadID
    );
  }

  // ===== DEFAULT =====
  return api.sendMessage(
    "❌ Lệnh không hợp lệ! Dùng /tutien để xem hướng dẫn",
    threadID
  );
};

// ===== HANDLE REPLY =====
module.exports.handleReply = async function({ api, event, handleReply }) {
  const { threadID, senderID, body } = event;

  if (handleReply.author !== senderID) return;

  if (handleReply.type === "useItem") {
    let soThuTu = parseInt(body) - 1;
    if (isNaN(soThuTu) || soThuTu < 0) {
      return api.sendMessage("❌ Số thứ tự không hợp lệ!", threadID);
    }

    let kho = getKho(senderID);
    let player = getPlayer(senderID);
    player._uid = senderID;

    // Kiểm tra xem số thứ tự thuộc loại nào
    if (soThuTu < kho.phapBao.length) {
      // Dùng pháp bảo
      let pb = kho.phapBao[soThuTu];

      // Kiểm tra xem đã có pháp bảo cùng loại đang trang bị chưa
      let phapBaoCungLoai = player.phapBao.find(p => p.loai === pb.loai && p.dangTrangBi);
      if (phapBaoCungLoai) {
        // Tháo pháp bảo cũ về kho
        phapBaoCungLoai.dangTrangBi = false;
        kho.phapBao.push(phapBaoCungLoai);
        player.phapBao = player.phapBao.filter(p => p.id !== phapBaoCungLoai.id);
      }

      // Thêm pháp bảo mới vào trang bị
      pb.dangTrangBi = true;
      player.phapBao.push(pb);

      // Xóa khỏi kho
      kho.phapBao.splice(soThuTu, 1);

      saveKho(senderID, kho);
      savePlayer(senderID, player);

      return api.sendMessage(
        `✅ Đã trang bị ${pb.name}!\n` +
        `⚔️ Sát thương: +${pb.satThuong || 0}\n` +
        `🛡️ Phòng thủ: +${pb.phongThu || 0}\n` +
        `❤️ HP: +${pb.hp || 0}`,
        threadID
      );

    } else if (soThuTu - kho.phapBao.length < kho.danDuoc.length) {
      // Dùng đan dược
      let indexDan = soThuTu - kho.phapBao.length;
      let dd = kho.danDuoc[indexDan];

      player.tuVi += dd.tangTuVi;

      // Giảm số lượng hoặc xóa nếu hết
      if (dd.soLuong > 1) {
        dd.soLuong -= 1;
      } else {
        kho.danDuoc.splice(indexDan, 1);
      }

      player.lichSu.push({
        thoiGian: Date.now(),
        suKien: `Dùng ${dd.name}`,
        tuVi: player.tuVi
      });

      updateCanhGioi(player);
      saveKho(senderID, kho);
      savePlayer(senderID, player);

      return api.sendMessage(
        `✅ Đã dùng ${dd.name}!\n` +
        `✨ Tăng ${dd.tangTuVi} tu vi\n` +
        `📊 Tu vi hiện tại: ${player.tuVi.toLocaleString()}`,
        threadID
      );

    } else {
      return api.sendMessage("❌ Số thứ tự không hợp lệ!", threadID);
    }
  }
};

setInterval(processAutoCultivate, 60000);