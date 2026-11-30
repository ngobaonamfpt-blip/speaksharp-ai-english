import type { EnglishNpcQuest } from '../lib/messenger/englishQuests';

export type HistoryEraId = 'all' | 'ancient' | 'feudal' | 'hue-nguyen' | 'modern';

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  era: Exclude<HistoryEraId, 'all'>;
  eraLabel: string;
  location: string;
  summary: string;
  context: string;
  highlights: string[];
  significance: string;
  keyFigures: string[];
}

export interface HistoricalFigure {
  id: string;
  name: string;
  title: string;
  lifespan: string;
  era: string;
  quote: string;
  achievements: string[];
  accent: string;
}

export interface GradeHistoryLesson {
  grade: 6 | 7 | 8 | 9;
  label: string;
  focus: string;
  lessons: Array<{
    unit: string;
    title: string;
    keyPoints: string[];
  }>;
}

export interface HistoryQuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  era: string;
}

export const HISTORY_ERAS: Array<{ id: HistoryEraId; label: string }> = [
  { id: 'all', label: 'Tất cả thời kỳ' },
  { id: 'ancient', label: 'Dựng nước & Giữ nước' },
  { id: 'feudal', label: 'Phong kiến Độc lập' },
  { id: 'hue-nguyen', label: 'Tây Sơn & Triều Nguyễn' },
  { id: 'modern', label: 'Lịch sử Hiện đại' },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'van-lang',
    year: 'TK VII TCN',
    title: 'Nhà nước Văn Lang — Thời đại Hùng Vương',
    era: 'ancient',
    eraLabel: 'Dựng nước & Giữ nước',
    location: 'Phong Châu (Phú Thọ)',
    summary: 'Nhà nước đầu tiên trong lịch sử dân tộc Việt Nam ra đời trên lưu vực sông Hồng, gắn liền với nền văn minh Đông Sơn rực rỡ.',
    context: 'Nông nghiệp lúa nước phát triển mạnh, nhu cầu trị thủy sông Hồng và chống giặc ngoại xâm thúc đẩy các bộ lạc Lạc Việt hợp nhất.',
    highlights: [
      'Vua Hùng chia nước làm 15 bộ, đóng đô tại Phong Châu.',
      'Nền văn hóa Đông Sơn đạt đỉnh cao với Trống đồng Ngọc Lũ.',
      'Đời sống văn hóa đậm bản sắc: bánh chưng, bánh giầy, tục ăn trầu, lễ hội.',
    ],
    significance: 'Đặt nền móng đầu tiên cho quốc gia, bản sắc văn hóa và tinh thần đoàn kết của dân tộc Việt Nam.',
    keyFigures: ['Các Vua Hùng', 'Lạc Hầu & Lạc Tướng'],
  },
  {
    id: 'hai-ba-trung',
    year: 'Năm 40',
    title: 'Khởi nghĩa Hai Bà Trưng',
    era: 'ancient',
    eraLabel: 'Dựng nước & Giữ nước',
    location: 'Hát Môn (Hà Nội) — Mê Linh',
    summary: 'Cuộc khởi nghĩa lớn đầu tiên chống ách đô hộ nhà Đông Hán, giành lại độc lập dân tộc sau hơn hai thế kỷ Bắc thuộc.',
    context: 'Chính sách bóc lột tàn bạo và đồng hóa của thái thú Tô Định khiến nhân dân Giao Chỉ vô cùng căm phẫn.',
    highlights: [
      'Mùa xuân năm 40, Trưng Trắc và Trưng Nhị phất cờ khởi nghĩa tại cửa sông Hát.',
      'Nghĩa quân nhanh chóng làm chủ 65 thành trì trên khắp Giao Châu.',
      'Trưng Trắc lên ngôi vua (Trưng Vương), đóng đô ở Mê Linh, xá thuế 2 năm cho dân.',
    ],
    significance: 'Khẳng định ý chí quật cường bất khuất và vai trò anh hùng của phụ nữ Việt Nam trong lịch sử giữ nước.',
    keyFigures: ['Trưng Trắc', 'Trưng Nhị', 'Lê Chân'],
  },
  {
    id: 'bach-dang-938',
    year: 'Năm 938',
    title: 'Chiến thắng Bạch Đằng — Ngô Quyền',
    era: 'ancient',
    eraLabel: 'Dựng nước & Giữ nước',
    location: 'Sông Bạch Đằng (Quảng Ninh – Hải Phòng)',
    summary: 'Trận thủy chiến lẫy lừng đập tan mộng xâm lược của quân Nam Hán, chấm dứt hoàn toàn hơn 1.000 năm Bắc thuộc.',
    context: 'Hoằng Tháo đem đại quân thủy Nam Hán tiến vào cửa biển Bạch Đằng nhằm tái chiếm nước ta.',
    highlights: [
      'Ngô Quyền lợi dụng quy luật thủy triều lên xuống, cho đóng cọc gỗ đầu bịt sắt nhọn dưới lòng sông.',
      'Dùng thuyền nhẹ nhử địch tiến sâu vào bãi cọc lúc nước triều đang lên.',
      'Khi nước rút mạnh, quân ta tổng phản công, đánh tan toàn bộ hạm đội Nam Hán.',
    ],
    significance: 'Mở ra kỷ nguyên độc lập, tự chủ lâu dài cho dân tộc Việt Nam.',
    keyFigures: ['Ngô Quyền'],
  },
  {
    id: 'thang-long-1010',
    year: 'Năm 1010',
    title: 'Lý Công Uẩn ban Chiếu dời đô ra Thăng Long',
    era: 'feudal',
    eraLabel: 'Phong kiến Độc lập',
    location: 'Hoa Lư → Thăng Long (Hà Nội)',
    summary: 'Vua Lý Thái Tổ quyết định dời kinh đô từ vùng núi Hoa Lư về thành Đại La và đổi tên thành Thăng Long.',
    context: 'Đất nước bước vào giai đoạn phát triển ổn định, cần một trung tâm chính trị — kinh tế — văn hóa rộng mở ở giữa đồng bằng.',
    highlights: [
      'Chiếu dời đô thể hiện tầm nhìn chiến lược vượt thời đại vì muôn đời con cháu.',
      'Xây dựng Văn Miếu (1070) và Quốc Tử Giám (1076) — trường đại học đầu tiên của nước ta.',
      'Đặt quốc hiệu Đại Việt (1054), đưa đất nước vào thời kỳ hưng thịnh.',
    ],
    significance: 'Khẳng định thế đứng vươn lên mạnh mẽ của quốc gia Đại Việt và đặt nền móng cho Thủ đô Hà Nội ngàn năm văn hiến.',
    keyFigures: ['Lý Công Uẩn (Lý Thái Tổ)', 'Lý Thường Kiệt'],
  },
  {
    id: 'nha-tran-1288',
    year: '1258 – 1288',
    title: 'Nhà Trần 3 lần đại thắng quân xâm lược Mông – Nguyên',
    era: 'feudal',
    eraLabel: 'Phong kiến Độc lập',
    location: 'Đông Bộ Đầu · Hàm Tử · Chương Dương · Bạch Đằng',
    summary: 'Quân dân Đại Việt ba lần đánh bại đế quốc Mông – Nguyên hùng mạnh nhất thế giới thế kỷ XIII.',
    context: 'Đế quốc Mông – Nguyên ồ ạt tràn xuống phương Nam với hàng chục vạn quân tinh nhuệ.',
    highlights: [
      'Hội nghị Diên Hồng thể hiện sức mạnh đồng lòng “Sát Thát” của toàn dân tộc.',
      'Trần Hưng Đạo soạn Hịch tướng sĩ, áp dụng chiến thuật “vườn không nhà trống”.',
      'Chiến thắng Bạch Đằng năm 1288 tiêu diệt hoàn toàn thủy quân Ô Mã Nhi.',
    ],
    significance: 'Trở thành đỉnh cao nghệ thuật quân sự Việt Nam và biểu tượng bất diệt của tinh thần đại đoàn kết toàn dân.',
    keyFigures: ['Trần Quốc Tuấn (Trần Hưng Đạo)', 'Trần Nhân Tông', 'Trần Quang Khải'],
  },
  {
    id: 'lam-son-1428',
    year: '1418 – 1428',
    title: 'Khởi nghĩa Lam Sơn & Bình Ngô đại cáo',
    era: 'feudal',
    eraLabel: 'Phong kiến Độc lập',
    location: 'Lam Sơn (Thanh Hóa) → Đông Quan',
    summary: 'Cuộc chiến tranh giải phóng dân tộc kéo dài 10 năm đánh đuổi hoàn toàn quân Minh, lập nên triều Lê Sơ hưng thịnh.',
    context: 'Nhà Minh xâm lược Đại Việt, thi hành chính sách vơ vét tài nguyên và hủy diệt văn hóa dân tộc.',
    highlights: [
      'Lê Lợi và Nguyễn Trãi dựng cờ khởi nghĩa ở vùng núi Lam Sơn với chiến lược “lấy yếu chống mạnh”.',
      'Các chiến thắng vang dội tại Tốt Động – Chúc Động và Chi Lăng – Xương Giang (1427).',
      'Nguyễn Trãi viết Bình Ngô đại cáo — bản tuyên ngôn độc lập thứ hai của dân tộc.',
    ],
    significance: 'Khôi phục hoàn toàn nền độc lập và mở ra thời kỳ phát triển rực rỡ của giáo dục, luật pháp (Luật Hồng Đức) dưới triều Lê Sơ.',
    keyFigures: ['Lê Lợi', 'Nguyễn Trãi'],
  },
  {
    id: 'ngoc-hoi-dong-da',
    year: 'Tết Kỷ Dậu 1789',
    title: 'Quang Trung đại phá 29 vạn quân Thanh',
    era: 'hue-nguyen',
    eraLabel: 'Tây Sơn & Triều Nguyễn',
    location: 'Phú Xuân (Huế) → Ngọc Hồi – Đống Đa (Hà Nội)',
    summary: 'Cuộc hành quân thần tốc từ Phú Xuân ra Bắc trong 5 ngày Tết đánh tan 29 vạn quân xâm lược nhà Thanh.',
    context: 'Quân Thanh mượn cớ giúp Lê Chiêu Thống kéo 29 vạn quân chiếm đóng Thăng Long.',
    highlights: [
      'Nguyễn Huệ lên ngôi Hoàng đế Quang Trung tại núi Bân (Huế) tháng 12/1788 rồi lập tức xuất quân.',
      'Tổ chức hành quân thần tốc, vừa đi vừa tuyển quân và rèn luyện đội hình.',
      'Đêm 30 đến mùng 5 Tết Kỷ Dậu 1789, liên tiếp hạ đồn Hà Hồi, Ngọc Hồi, Đống Đa, giải phóng Thăng Long.',
    ],
    significance: 'Một trong những chiến công chói lọi, thần tốc nhất trong lịch sử quân sự thế giới.',
    keyFigures: ['Quang Trung – Nguyễn Huệ', 'Đô đốc Long', 'Bùi Thị Xuân'],
  },
  {
    id: 'kinh-thanh-hue',
    year: '1802 – 1832',
    title: 'Triều Nguyễn & Quần thể Di tích Cố đô Huế',
    era: 'hue-nguyen',
    eraLabel: 'Tây Sơn & Triều Nguyễn',
    location: 'Phú Xuân – Thừa Thiên Huế',
    summary: 'Triều Nguyễn chọn Huế làm kinh đô của nước Việt Nam thống nhất, kiến tạo nên Quần thể Di tích Cố đô Huế — Di sản Văn hóa Thế giới.',
    context: 'Năm 1802, Nguyễn Ánh lên ngôi (vua Gia Long), thống nhất lãnh thổ từ ải Nam Quan đến mũi Cà Mau và định đô tại Phú Xuân (Huế).',
    highlights: [
      'Xây dựng Kinh thành Huế, Hoàng thành, Tử Cấm Thành hài hòa với sông Hương và núi Ngự Bình.',
      'Xác lập chủ quyền biển đảo Hoàng Sa – Trường Sa qua Hải đội Hoàng Sa và Châu bản triều Nguyễn.',
      'Năm 1993, Quần thể Di tích Cố đô Huế là di sản đầu tiên của Việt Nam được UNESCO công nhận.',
    ],
    significance: 'Để lại kho tàng di sản kiến trúc, Nhã nhạc cung đình và tư liệu chủ quyền quốc gia vô giá.',
    keyFigures: ['Vua Gia Long', 'Vua Minh Mạng'],
  },
  {
    id: 'cach-mang-thang-tam',
    year: '2/9/1945',
    title: 'Cách mạng Tháng Tám & Tuyên ngôn Độc lập',
    era: 'modern',
    eraLabel: 'Lịch sử Hiện đại',
    location: 'Quảng trường Ba Đình (Hà Nội)',
    summary: 'Tổng khởi nghĩa thắng lợi trên cả nước, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa.',
    context: 'Nhân dân Việt Nam chịu ách đô hộ thực dân – phát xít gần một thế kỷ; thời cơ lịch sử chín muồi vào tháng 8/1945.',
    highlights: [
      'Chỉ trong 15 ngày tháng 8/1945, nhân dân cả nước vùng lên giành chính quyền thắng lợi.',
      'Ngày 2/9/1945, tại Quảng trường Ba Đình, Bác Hồ đọc bản Tuyên ngôn Độc lập bất hủ.',
      'Chấm dứt chế độ thuộc địa – phong kiến, đưa nhân dân từ thân phận nô lệ thành người làm chủ đất nước.',
    ],
    significance: 'Bước ngoặt vĩ đại nhất của lịch sử Việt Nam hiện đại, mở ra kỷ nguyên độc lập, tự do.',
    keyFigures: ['Chủ tịch Hồ Chí Minh', 'Đại tướng Võ Nguyên Giáp'],
  },
  {
    id: 'dien-bien-phu',
    year: '7/5/1954',
    title: 'Chiến thắng Lịch sử Điện Biên Phủ',
    era: 'modern',
    eraLabel: 'Lịch sử Hiện đại',
    location: 'Điện Biên Phủ (Tây Bắc)',
    summary: '“Lừng lẫy năm châu, chấn động địa cầu” — chiến thắng quyết định kết thúc cuộc kháng chiến chống thực dân Pháp.',
    context: 'Pháp xây dựng tập đoàn cứ điểm Điện Biên Phủ được mệnh danh là “pháo đài bất khả xâm phạm”.',
    highlights: [
      '56 ngày đêm “khoét núi, ngủ hầm, mưa dầm, cơm vắt” kéo pháo vượt đèo cao.',
      'Đại tướng Võ Nguyên Giáp chuyển phương châm từ “Đánh nhanh thắng nhanh” sang “Đánh chắc tiến chắc”.',
      'Chiều 7/5/1954, lá cờ “Quyết chiến Quyết thắng” tung bay trên nóc hầm Đờ Cát.',
    ],
    significance: 'Đập tan chủ nghĩa thực dân cũ, mở đầu phong trào giải phóng dân tộc trên toàn thế giới.',
    keyFigures: ['Chủ tịch Hồ Chí Minh', 'Đại tướng Võ Nguyên Giáp', 'Tô Vĩnh Diện', 'Phan Đình Giót'],
  },
  {
    id: 'thong-nhat-1975',
    year: '30/4/1975',
    title: 'Đại thắng Mùa Xuân — Thống nhất Đất nước',
    era: 'modern',
    eraLabel: 'Lịch sử Hiện đại',
    location: 'Sài Gòn (TP. Hồ Chí Minh)',
    summary: 'Chiến dịch Hồ Chí Minh lịch sử toàn thắng, giải phóng hoàn toàn miền Nam, non sông thu về một mối.',
    context: 'Sau hơn 20 năm kháng chiến trường kỳ gian khổ, thế và lực của quân dân ta áp đảo vào mùa xuân 1975.',
    highlights: [
      'Liên tiếp thắng lớn ở Tây Nguyên, Huế – Đà Nẵng và tiến công thần tốc vào Sài Gòn.',
      '11 giờ 30 phút ngày 30/4/1975, cờ giải phóng tung bay trên nóc Dinh Độc Lập.',
      'Đất nước bước vào kỷ nguyên hòa bình, thống nhất, đổi mới và hội nhập quốc tế.',
    ],
    significance: 'Hoàn thành trọn vẹn sự nghiệp giải phóng dân tộc, thống nhất Tổ quốc Việt Nam.',
    keyFigures: ['Đại tướng Võ Nguyên Giáp', 'Đại tướng Văn Tiến Dũng', 'Quân và dân cả nước'],
  },
];

export const HISTORICAL_FIGURES: HistoricalFigure[] = [
  {
    id: 'ngo-quyen',
    name: 'Ngô Quyền',
    title: 'Vị Tổ Trung Hưng của dân tộc',
    lifespan: '898 – 944',
    era: 'Nhà Ngô · Thế kỷ X',
    quote: '“Ta lấy sức nhàn mà đợi quân mỏi, chắc chắn sẽ phá tan giặc Nam Hán!”',
    achievements: [
      'Chỉ huy trận thủy chiến Bạch Đằng năm 938 với trận địa cọc ngầm thiên tài.',
      'Chấm dứt hơn 1.000 năm Bắc thuộc, mở đầu kỷ nguyên độc lập lâu dài.',
      'Xưng Vương năm 939, đóng đô tại Cổ Loa, xây dựng nền tự chủ dân tộc.',
    ],
    accent: '#991b1b',
  },
  {
    id: 'ly-cong-uan',
    name: 'Lý Công Uẩn',
    title: 'Lý Thái Tổ — Người khai mở Thăng Long',
    lifespan: '974 – 1028',
    era: 'Nhà Lý · Thế kỷ XI',
    quote: '“Thành Đại La ở vào nơi trung tâm trời đất… thật là chốn tụ hội trọng yếu của bốn phương.”',
    achievements: [
      'Sáng lập triều Lý kéo dài hơn 200 năm hưng thịnh.',
      'Ban hành Chiếu dời đô (1010) dời kinh đô từ Hoa Lư ra Thăng Long.',
      'Khuyến khích nông nghiệp, mở mang giáo dục và củng cố khối đoàn kết dân tộc.',
    ],
    accent: '#b45309',
  },
  {
    id: 'tran-hung-dao',
    name: 'Trần Quốc Tuấn',
    title: 'Hưng Đạo Đại Vương — Danh tướng kiệt xuất',
    lifespan: '1228 – 1300',
    era: 'Nhà Trần · Thế kỷ XIII',
    quote: '“Nếu bệ hạ muốn hàng, xin hãy chém đầu thần trước đã!”',
    achievements: [
      'Tổng chỉ huy quân dân Đại Việt 3 lần đánh bại đế quốc Mông – Nguyên.',
      'Tác giả “Hịch tướng sĩ” và “Binh thư yếu lược” bất hủ.',
      'Đề cao tư tưởng nhân nghĩa “Khoan thư sức dân để làm kế sâu rễ bền gốc”.',
    ],
    accent: '#1e3a8a',
  },
  {
    id: 'le-loi',
    name: 'Lê Lợi',
    title: 'Lê Thái Tổ — Anh hùng giải phóng dân tộc',
    lifespan: '1385 – 1433',
    era: 'Nhà Lê Sơ · Thế kỷ XV',
    quote: '“Trượng phu sinh ở đời nên cứu nạn lớn, lập công to, để tiếng thơm muôn thuở.”',
    achievements: [
      'Lãnh đạo 10 năm khởi nghĩa Lam Sơn (1418–1428) đánh đuổi quân Minh.',
      'Cùng Nguyễn Trãi thực hiện chính sách nhân đạo, cấp thuyền ngựa cho hàng binh về nước.',
      'Khôi phục quốc hiệu Đại Việt, mở ra thời kỳ thịnh trị của triều Lê Sơ.',
    ],
    accent: '#065f46',
  },
  {
    id: 'quang-trung',
    name: 'Quang Trung – Nguyễn Huệ',
    title: 'Hoàng đế Bách chiến Bách thắng',
    lifespan: '1753 – 1792',
    era: 'Triều Tây Sơn · Thế kỷ XVIII',
    quote: '“Đánh cho để dài tóc, đánh cho để đen răng… đánh cho sử tri Nam quốc anh hùng chi hữu chủ!”',
    achievements: [
      'Đánh tan 5 vạn quân Xiêm ở Rạch Gầm – Xoài Mút (1785).',
      'Hành quân thần tốc từ Phú Xuân (Huế) đại phá 29 vạn quân Thanh (Tết Kỷ Dậu 1789).',
      'Đề cao chữ Nôm, cải cách giáo dục (Chiếu lập học) và phát triển kinh tế.',
    ],
    accent: '#be123c',
  },
  {
    id: 'ho-chi-minh',
    name: 'Chủ tịch Hồ Chí Minh',
    title: 'Anh hùng Giải phóng dân tộc · Danh nhân Văn hóa Thế giới',
    lifespan: '1890 – 1969',
    era: 'Việt Nam Hiện đại · Thế kỷ XX',
    quote: '“Không có gì quý hơn độc lập, tự do!”',
    achievements: [
      'Tìm ra con đường cứu nước đúng đắn, lãnh đạo Cách mạng Tháng Tám 1945 thành công.',
      'Đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa (2/9/1945).',
      'Tấm gương đạo đức sáng ngời về tinh thần tự học, khiêm tốn và yêu thương nhân dân.',
    ],
    accent: '#141517',
  },
];

export const GRADE_HISTORY_LESSONS: GradeHistoryLesson[] = [
  {
    grade: 6,
    label: 'Lịch sử Lớp 6',
    focus: 'Thế giới cổ đại & Lịch sử Việt Nam từ nguồn gốc đến thế kỷ X',
    lessons: [
      {
        unit: 'Chương 1–2',
        title: 'Lịch sử là gì? Thời nguyên thủy & Xã hội cổ đại',
        keyPoints: [
          'Phân biệt tư liệu truyền miệng, hiện vật và chữ viết trong nghiên cứu lịch sử.',
          'Tìm hiểu 4 trung tâm văn minh cổ đại phương Đông: Ai Cập, Lưỡng Hà, Ấn Độ, Trung Quốc.',
          'Thành tựu rực rỡ của Hy Lạp và La Mã cổ đại về chữ viết, kiến trúc, Olympic.',
        ],
      },
      {
        unit: 'Chương 5',
        title: 'Việt Nam từ khoảng thế kỷ VII TCN đến đầu thế kỷ X',
        keyPoints: [
          'Nhà nước Văn Lang – Âu Lạc và thành Cổ Loa hình xoáy ốc độc đáo.',
          'Hơn 1.000 năm đấu tranh bền bỉ chống Bắc thuộc: Hai Bà Trưng, Bà Triệu, Lý Bí, Phùng Hưng.',
          'Chiến thắng Bạch Đằng năm 938 của Ngô Quyền mở ra kỷ nguyên độc lập.',
        ],
      },
    ],
  },
  {
    grade: 7,
    label: 'Lịch sử Lớp 7',
    focus: 'Thế giới trung đại & Đại Việt thời Lý – Trần – Hồ – Lê Sơ',
    lessons: [
      {
        unit: 'Chương 1–3',
        title: 'Tây Âu trung đại, Phát kiến địa lý & Văn hóa Phục hưng',
        keyPoints: [
          'Các cuộc phát kiến địa lý (Cô-lôm-bô, Ma-gien-lăng) mở ra con đường giao lưu toàn cầu.',
          'Phong trào Văn hóa Phục hưng đề cao giá trị con người, khoa học và nghệ thuật.',
          'Các vương quốc cổ Đông Nam Á (Chăm-pa, Phù Nam, Ăng-co) và giao lưu văn hóa.',
        ],
      },
      {
        unit: 'Chương 4–6',
        title: 'Công cuộc xây dựng và bảo vệ đất nước thời Lý – Trần – Lê Sơ',
        keyPoints: [
          'Nhà Lý dời đô Thăng Long (1010), Lý Thường Kiệt đánh Tống trên phòng tuyến sông Như Nguyệt.',
          'Nhà Trần 3 lần đại thắng quân Mông – Nguyên (1258–1288) với hào khí Đông A.',
          'Khởi nghĩa Lam Sơn (1418–1428), Bình Ngô đại cáo và thời thịnh trị Lê Thánh Tông.',
        ],
      },
    ],
  },
  {
    grade: 8,
    label: 'Lịch sử Lớp 8',
    focus: 'Lịch sử cận đại thế giới & Việt Nam thế kỷ XVI – đầu XX',
    lessons: [
      {
        unit: 'Chương 1–2',
        title: 'Cách mạng tư sản & Cách mạng Công nghiệp',
        keyPoints: [
          'Cách mạng tư sản Anh, Chiến tranh giành độc lập 13 thuộc địa Bắc Mỹ và Cách mạng tư sản Pháp 1789.',
          'Cách mạng Công nghiệp lần thứ nhất (máy hơi nước Giêm Oát) làm thay đổi sản xuất toàn cầu.',
        ],
      },
      {
        unit: 'Chương 3–5',
        title: 'Việt Nam từ thế kỷ XVI đến đầu thế kỷ XX (Tây Sơn & Triều Nguyễn)',
        keyPoints: [
          'Quá trình khai phá vùng đất phía Nam và xác lập chủ quyền Hoàng Sa – Trường Sa.',
          'Phong trào Tây Sơn & chiến thắng Ngọc Hồi – Đống Đa (1789) của Hoàng đế Quang Trung.',
          'Triều Nguyễn dựng Kinh thành Huế và các phong trào yêu nước chống Pháp cuối thế kỷ XIX.',
        ],
      },
    ],
  },
  {
    grade: 9,
    label: 'Lịch sử Lớp 9',
    focus: 'Lịch sử thế giới hiện đại & Việt Nam từ 1918 đến nay',
    lessons: [
      {
        unit: 'Chương 1–3',
        title: 'Thế giới từ 1918 đến 1945 & Trật tự thế giới sau Chiến tranh Lạnh',
        keyPoints: [
          'Chiến tranh thế giới thứ hai (1939–1945) và sự ra đời của tổ chức Liên Hợp Quốc.',
          'Cuộc Cách mạng khoa học – kỹ thuật hiện đại và xu thế toàn cầu hóa.',
        ],
      },
      {
        unit: 'Chương 4–7',
        title: 'Việt Nam từ 1945 đến Đổi mới & Hội nhập Quốc tế',
        keyPoints: [
          'Cách mạng Tháng Tám 1945, chiến thắng Điện Biên Phủ 1954 và Đại thắng Mùa Xuân 30/4/1975.',
          'Công cuộc Đổi mới từ năm 1986 đưa Việt Nam phát triển năng động và hội nhập sâu rộng.',
        ],
      },
    ],
  },
];

export const HISTORY_QUIZ_QUESTIONS: HistoryQuizQuestion[] = [
  {
    id: 'hq-1',
    question: 'Chiến thắng nào năm 938 đã chấm dứt hoàn toàn hơn 1.000 năm Bắc thuộc, mở ra kỷ nguyên độc lập lâu dài cho Việt Nam?',
    options: [
      'Chiến thắng Rạch Gầm – Xoài Mút',
      'Chiến thắng Bạch Đằng của Ngô Quyền',
      'Chiến thắng Chi Lăng – Xương Giang',
      'Chiến thắng Ngọc Hồi – Đống Đa',
    ],
    answerIndex: 1,
    explanation: 'Năm 938, Ngô Quyền dùng trận địa cọc ngầm trên sông Bạch Đằng đánh tan quân Nam Hán, chấm dứt hơn 1.000 năm Bắc thuộc.',
    era: 'Dựng nước & Giữ nước',
  },
  {
    id: 'hq-2',
    question: 'Năm 1010, vua Lý Thái Tổ (Lý Công Uẩn) đã ban Chiếu dời đô từ Hoa Lư về đâu?',
    options: ['Cổ Loa', 'Phú Xuân (Huế)', 'Thành Đại La (đổi tên là Thăng Long)', 'Tây Đô (Thanh Hóa)'],
    answerIndex: 2,
    explanation: 'Mùa thu năm 1010, Lý Công Uẩn dời đô từ Hoa Lư ra thành Đại La và đổi tên là Thăng Long (Hà Nội ngày nay).',
    era: 'Phong kiến Độc lập',
  },
  {
    id: 'hq-3',
    question: 'Hội nghị nào dưới thời nhà Trần thể hiện ý chí đồng lòng “Sát Thát” của toàn dân tộc trước quân xâm lược Nguyên – Mông?',
    options: ['Hội nghị Bình Than', 'Hội nghị Diên Hồng', 'Hội nghị Tân Trào', 'Hội nghị Giơ-ne-vơ'],
    answerIndex: 1,
    explanation: 'Đầu năm 1285, Thượng hoàng Trần Thánh Tông triệu tập các bô lão cả nước họp Hội nghị Diên Hồng và tất cả đều đồng thanh hô “Đánh!”.',
    era: 'Phong kiến Độc lập',
  },
  {
    id: 'hq-4',
    question: 'Ai là tác giả của bản “Bình Ngô đại cáo” năm 1428 — được xem là bản Tuyên ngôn Độc lập thứ hai của dân tộc?',
    options: ['Lý Thường Kiệt', 'Trần Quốc Tuấn', 'Nguyễn Trãi', 'Ngô Sĩ Liên'],
    answerIndex: 2,
    explanation: 'Sau khi khởi nghĩa Lam Sơn thắng lợi năm 1428, Nguyễn Trãi thay lời Lê Lợi soạn “Bình Ngô đại cáo” khẳng định nền độc lập Đại Việt.',
    era: 'Phong kiến Độc lập',
  },
  {
    id: 'hq-5',
    question: 'Tháng 12/1788, Nguyễn Huệ lên ngôi Hoàng đế Quang Trung ở đâu trước khi hành quân thần tốc đại phá 29 vạn quân Thanh?',
    options: ['Núi Bân (Phú Xuân – Huế)', 'Núi Lam Sơn (Thanh Hóa)', 'Thành Cổ Loa (Hà Nội)', 'Núi Bà Đen (Tây Ninh)'],
    answerIndex: 0,
    explanation: 'Nguyễn Huệ lập đàn tế trời và lên ngôi Hoàng đế Quang Trung tại núi Bân (Huế), rồi chỉ huy cuộc hành quân thần tốc chiến thắng Tết Kỷ Dậu 1789.',
    era: 'Tây Sơn & Triều Nguyễn',
  },
  {
    id: 'hq-6',
    question: 'Di sản văn hóa đầu tiên của Việt Nam được UNESCO công nhận là Di sản Văn hóa Thế giới vào năm 1993 là di sản nào?',
    options: [
      'Phố cổ Hội An',
      'Quần thể Di tích Cố đô Huế',
      'Hoàng thành Thăng Long',
      'Thánh địa Mỹ Sơn',
    ],
    answerIndex: 1,
    explanation: 'Ngày 11/12/1993, Quần thể Di tích Cố đô Huế trở thành di sản đầu tiên của Việt Nam được UNESCO ghi danh Di sản Văn hóa Thế giới.',
    era: 'Tây Sơn & Triều Nguyễn',
  },
  {
    id: 'hq-7',
    question: 'Trường đại học đầu tiên của nước ta (Quốc Tử Giám) được thành lập vào năm 1076 dưới triều đại nào?',
    options: ['Nhà Đinh', 'Nhà Lý', 'Nhà Trần', 'Nhà Nguyễn'],
    answerIndex: 1,
    explanation: 'Dưới triều vua Lý Nhân Tông năm 1076, Quốc Tử Giám được xây dựng bên cạnh Văn Miếu, trở thành trường đại học đầu tiên của Việt Nam.',
    era: 'Phong kiến Độc lập',
  },
  {
    id: 'hq-8',
    question: 'Ngày 2/9/1945 tại Quảng trường Ba Đình (Hà Nội), sự kiện lịch sử trọng đại nào đã diễn ra?',
    options: [
      'Chiến dịch Điện Biên Phủ mở màn',
      'Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam mới',
      'Hiệp định Pa-ri được ký kết',
      'Hội nghị thành lập Đảng',
    ],
    answerIndex: 1,
    explanation: 'Ngày 2/9/1945, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa.',
    era: 'Lịch sử Hiện đại',
  },
  {
    id: 'hq-9',
    question: 'Trong chiến dịch Điện Biên Phủ (1954), Đại tướng Võ Nguyên Giáp đã quyết định chuyển phương châm tác chiến như thế nào?',
    options: [
      'Từ “Đánh chắc tiến chắc” sang “Đánh nhanh thắng nhanh”',
      'Từ “Đánh nhanh thắng nhanh” sang “Đánh chắc tiến chắc”',
      'Từ phòng ngự sang rút lui chiến lược',
      'Chỉ sử dụng không quân yểm trợ',
    ],
    answerIndex: 1,
    explanation: 'Quyết định chuyển sang “Đánh chắc tiến chắc” của Đại tướng Võ Nguyên Giáp là quyết định khó khăn nhất nhưng bảo đảm toàn thắng lịch sử ngày 7/5/1954.',
    era: 'Lịch sử Hiện đại',
  },
  {
    id: 'hq-10',
    question: 'Văn hóa Đông Sơn thời các Vua Hùng nổi tiếng thế giới với hiện vật tiêu biểu nào?',
    options: ['Gốm men lam Huế', 'Trống đồng Đông Sơn (Ngọc Lũ)', 'Tượng đá Phù Nam', 'Tiền giấy Thông bảo hội sao'],
    answerIndex: 1,
    explanation: 'Trống đồng Đông Sơn (tiêu biểu là Trống đồng Ngọc Lũ) thể hiện trình độ luyện kim và nghệ thuật tạo hình đỉnh cao của người Việt cổ.',
    era: 'Dựng nước & Giữ nước',
  },
];

/**
 * 5 Nhiệm vụ Lịch sử Việt Nam cho 5 NPC trong bản đồ Thế giới 3D Anime
 * (Tạm thay thế câu hỏi Tiếng Anh cho bài kiểm tra làm web Lịch sử)
 */
export const HISTORY_NPC_QUESTS: Record<string, EnglishNpcQuest> = {
  'town-post': {
    stopId: 'town-post',
    npcModel: 'office-worker',
    checklistTitle: '1. Trận Bạch Đằng (Năm 938)',
    npcRole: 'Sử gia Minh · Trạm Khởi Hành',
    promptEn: 'Chào Sử gia trẻ! Năm 938, ai đã dùng trận địa cọc ngầm trên sông Bạch Đằng đánh tan quân Nam Hán, chấm dứt hơn 1.000 năm Bắc thuộc?',
    promptVi: 'Gợi ý: Vị Tổ Trung Hưng mở ra kỷ nguyên độc lập lâu dài cho dân tộc Việt Nam.',
    keyPhrase: 'Mốc son: Năm 938 · Kỷ nguyên Độc lập',
    choices: [
      {
        text: 'Ngô Quyền — Người bày trận cọc gỗ bịt sắt lợi dụng thủy triều sông Bạch Đằng!',
        viHint: 'Đáp án chuẩn xác nhất kèm chiến thuật lịch sử.',
        quality: 'best',
        npcFeedback: 'Xuất sắc! Ngô Quyền đã mở ra kỷ nguyên độc lập tự chủ lâu dài cho dân tộc ta!',
        xp: 35,
      },
      {
        text: 'Đó là anh hùng Ngô Quyền năm 938.',
        viHint: 'Đáp án chính xác.',
        quality: 'good',
        npcFeedback: 'Chính xác! Hãy tiếp tục đi theo mũi tên vàng để gặp các NPC lịch sử tiếp theo nhé!',
        xp: 25,
      },
      {
        text: 'Đó là trận đánh diễn ra vào thế kỷ XX.',
        viHint: '(Chưa đúng) Hãy nhớ lại mốc năm 938 cuối thời Bắc thuộc.',
        quality: 'retry',
        npcFeedback: 'Chưa đúng rồi! Trận Bạch Đằng năm 938 gắn liền với danh tướng Ngô Quyền, thử chọn lại nhé!',
        xp: 0,
      },
    ],
  },
  'cliff-lookout': {
    stopId: 'cliff-lookout',
    npcModel: 'scout',
    checklistTitle: '2. Chiếu dời đô Thăng Long (1010)',
    npcRole: 'Hướng dẫn viên Hà · Đồi Vọng Cảnh',
    promptEn: 'Chào bạn đã leo lên tận đỉnh đồi! Năm 1010, vị vua nào đã ban Chiếu dời đô từ Hoa Lư ra thành Đại La và đổi tên thành Thăng Long?',
    promptVi: 'Gợi ý: Vị vua sáng lập triều Lý kéo dài hơn 200 năm hưng thịnh.',
    keyPhrase: 'Mốc son: Năm 1010 · Khai mở Thăng Long',
    choices: [
      {
        text: 'Vua Lý Công Uẩn (Lý Thái Tổ) với tầm nhìn “nơi trung tâm trời đất”.',
        viHint: 'Đáp án đầy đủ tên vua và tầm nhìn lịch sử.',
        quality: 'best',
        npcFeedback: 'Tuyệt vời! Chiếu dời đô năm 1010 đã đặt nền móng cho Thủ đô Hà Nội ngàn năm văn hiến!',
        xp: 35,
      },
      {
        text: 'Vua Lý Công Uẩn (Lý Thái Tổ).',
        viHint: 'Đáp án chính xác.',
        quality: 'good',
        npcFeedback: 'Rất giỏi! Bạn nắm chắc kiến thức lịch sử thời Lý rồi đó!',
        xp: 25,
      },
      {
        text: 'Vua An Dương Vương thời Âu Lạc.',
        viHint: '(Chưa đúng) An Dương Vương xây thành Cổ Loa từ thế kỷ III TCN.',
        quality: 'retry',
        npcFeedback: 'Nhầm thời kỳ rồi bạn ơi! Hãy nhớ vị vua khai sáng triều Lý năm 1010 nhé!',
        xp: 0,
      },
    ],
  },
  'waterfall-cove': {
    stopId: 'waterfall-cove',
    npcModel: 'musician',
    checklistTitle: '3. Hào khí Đông A — Nhà Trần (1288)',
    npcRole: 'Nghệ nhân Sơ-ra · Thác Nước Lịch Sử',
    promptEn: 'Nghe tiếng thác đổ hào hùng quá! Dưới thời nhà Trần thế kỷ XIII, quân dân Đại Việt đã 3 lần đánh bại đế quốc xâm lược hùng mạnh nào?',
    promptVi: 'Gợi ý: Gắn liền với Hội nghị Diên Hồng, Hịch tướng sĩ và Hưng Đạo Đại Vương Trần Quốc Tuấn.',
    keyPhrase: 'Mốc son: 1258–1288 · Hào khí Đông A',
    choices: [
      {
        text: 'Đế quốc Mông – Nguyên, dưới sự chỉ huy kiệt xuất của Trần Hưng Đạo!',
        viHint: 'Đáp án chuẩn xác nhất.',
        quality: 'best',
        npcFeedback: 'Quá đỉnh! Tinh thần “Sát Thát” thời Trần mãi là niềm tự hào của dân tộc Việt Nam!',
        xp: 35,
      },
      {
        text: 'Quân xâm lược Mông – Nguyên.',
        viHint: 'Đáp án chính xác.',
        quality: 'good',
        npcFeedback: 'Chính xác 100%! Tiếp tục hành trình khám phá lịch sử nào!',
        xp: 25,
      },
      {
        text: 'Quân xâm lược La Mã cổ đại.',
        viHint: '(Chưa đúng) La Mã cổ đại ở châu Âu.',
        quality: 'retry',
        npcFeedback: 'Chưa chuẩn rồi! Nhớ lại tên đế quốc phương Bắc từng 3 lần thua trận Bạch Đằng thời Trần nhé!',
        xp: 0,
      },
    ],
  },
  'harbor-town': {
    stopId: 'harbor-town',
    npcModel: 'chef',
    checklistTitle: '4. Quang Trung & Cố đô Huế (1789)',
    npcRole: 'Bếp trưởng Cố Đô · Phố Cảng',
    promptEn: 'Chào bạn đến Phố Cảng! Tháng 12/1788, Nguyễn Huệ lên ngôi Hoàng đế Quang Trung tại núi Bân (Huế) rồi hành quân thần tốc đánh tan 29 vạn quân nào?',
    promptVi: 'Gợi ý: Chiến thắng vang dội vào dịp Tết Kỷ Dậu năm 1789 tại Ngọc Hồi – Đống Đa.',
    keyPhrase: 'Mốc son: Tết Kỷ Dậu 1789 · Ngọc Hồi – Đống Đa',
    choices: [
      {
        text: '29 vạn quân xâm lược nhà Thanh trong trận Ngọc Hồi – Đống Đa Tết Kỷ Dậu 1789!',
        viHint: 'Đáp án xuất sắc, đầy đủ địa danh & mốc thời gian.',
        quality: 'best',
        npcFeedback: 'Chuẩn không cần chỉnh! Chiến công thần tốc từ Phú Xuân (Huế) ra Thăng Long thật phi thường!',
        xp: 35,
      },
      {
        text: 'Đánh tan 29 vạn quân nhà Thanh.',
        viHint: 'Đáp án chính xác.',
        quality: 'good',
        npcFeedback: 'Chính xác! Tặng bạn một tràng pháo tay cho kiến thức Lịch sử Huế & Tây Sơn!',
        xp: 25,
      },
      {
        text: 'Đánh tan quân Tây Ban Nha.',
        viHint: '(Chưa đúng) Hãy nhớ trận Ngọc Hồi – Đống Đa năm 1789.',
        quality: 'retry',
        npcFeedback: 'Chưa đúng rồi! Hãy nhớ lại trận Ngọc Hồi – Đống Đa lừng lẫy Tết Kỷ Dậu 1789 nhé!',
        xp: 0,
      },
    ],
  },
  'south-observatory': {
    stopId: 'south-observatory',
    npcModel: 'diver',
    checklistTitle: '5. Tuyên ngôn Độc lập (2/9/1945)',
    npcRole: 'Nhà Thám Hiểm Khải · Bến Biển Nam',
    promptEn: 'Chặng cuối rồi! Ngày 2/9/1945 tại Quảng trường Ba Đình (Hà Nội), Chủ tịch Hồ Chí Minh đã thực hiện sự kiện lịch sử trọng đại nào?',
    promptVi: 'Gợi ý: Khai sinh nước Việt Nam Dân chủ Cộng hòa sau thắng lợi của Cách mạng Tháng Tám.',
    keyPhrase: 'Mốc son: 2/9/1945 · Quốc khánh Việt Nam',
    choices: [
      {
        text: 'Đọc bản Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa!',
        viHint: 'Đáp án chính xác và trọn vẹn nhất.',
        quality: 'best',
        npcFeedback: 'Chúc mừng bạn đã hoàn thành trọn vẹn hành trình 3D Lịch sử Việt Nam! Xứng đáng 10 điểm!',
        xp: 35,
      },
      {
        text: 'Bác Hồ đọc Tuyên ngôn Độc lập ngày 2/9/1945.',
        viHint: 'Đáp án chính xác.',
        quality: 'good',
        npcFeedback: 'Tuyệt vời! Bạn đã chinh phục thành công toàn bộ 5 mốc lịch sử trong Thế giới 3D!',
        xp: 25,
      },
      {
        text: 'Khánh thành đường sắt cao tốc.',
        viHint: '(Chưa đúng) Đây là ngày Quốc khánh thiêng liêng của dân tộc.',
        quality: 'retry',
        npcFeedback: 'Thử lại nhé! Ngày 2/9/1945 là ngày Quốc khánh khai sinh nước Việt Nam mới đó!',
        xp: 0,
      },
    ],
  },
};
