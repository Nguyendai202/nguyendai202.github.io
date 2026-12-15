// All public content of the hub lives here, bilingual. Edit this file to change the site.
// Rule: only what the owner approved for public display. Stage labels must stay truthful.

module.exports = {
  url: "https://nguyendai202.github.io",
  name: { vi: "Nguyễn Đài", en: "Dai Nguyen" },
  handle: "nguyendai202",
  role: { vi: "AI Engineer · Hà Nội", en: "AI Engineer · Hanoi, Vietnam" },
  title: {
    vi: "AI engineer ở giao điểm của thị giác máy tính và mô hình ngôn ngữ.",
    en: "AI engineer at the intersection of computer vision and language models.",
  },
  lead: {
    vi: "Hơn 3 năm đưa hệ thống ML vào chạy thật: kiểm duyệt nội dung cho nền tảng hơn 400 triệu ảnh, RAG agent trên production, và mô hình thị giác trên Jetson. Mình làm trọn từ nghiên cứu, đánh giá đến deploy và theo dõi.",
    en: "3+ years shipping ML into production: content moderation for a 400M+ image platform, a live RAG agent, and vision models on Jetson. I own the work end to end, from research and evaluation to deployment and monitoring.",
  },
  description: {
    vi: "Trang cá nhân của Nguyễn Đài, AI engineer: hệ thống ML chạy thật cho kiểm duyệt nội dung, RAG agent, thị giác máy tính trên edge, và blog.",
    en: "Personal site of Dai Nguyen, AI engineer: production ML for content moderation, RAG agents, edge computer vision, and writing.",
  },

  // Kept for reference; no longer shown on the homepage.
  highlights: [],

  now: [
    {
      vi: "AI engineer tại PIXTA, đưa các hệ thống ML vào chạy thật cho nền tảng ảnh hơn 400 triệu ảnh: kiểm duyệt nội dung tự động cho ảnh và video 4K/8K (mô hình detection, pipeline chấm điểm ML, VLM), từ nghiên cứu đến deploy.",
      en: "AI engineer at PIXTA, shipping production ML for a 400M+ image stock platform: automated content moderation for photos and 4K/8K video (detection models, ML scoring pipelines, VLMs), from research to deployment.",
    },
    {
      vi: "Chạy thử VetBot v2, chatbot RAG cho thú y mình làm một mình. Đã đánh giá cùng chuyên gia trên 44 ca và thử với 11 người dùng đầu tiên.",
      en: "Piloting VetBot v2, a veterinary RAG chatbot I build solo, evaluated with domain experts on 44 cases and trialled with 11 early users.",
    },
    {
      vi: "Viết blog học tập công khai: AI Product Manager và dropshipping Shopify.",
      en: "Writing learning blogs in public: AI Product Management and Shopify dropshipping.",
    },
  ],

  // type: work | personal. org shows on work cards. featured: shown on the homepage.
  // Numbers come from the owner's CV (own evaluations at work).
  projects: [
    {
      type: "work", stage: "work", org: "PIXTA", featured: true,
      name: { vi: "Auto-Review: kiểm duyệt nội dung tự động", en: "Auto-Review: automated content moderation" },
      desc: {
        vi: "Hệ thống thay thế duyệt tay trên PIXTA Stock. Cùng thiết kế kiến trúc và dựng lại pipeline chấm điểm trên Kubeflow, nâng độ phủ lưu lượng từ 68% lên 85%, với ensemble ML 3 tầng trên hàng triệu bản ghi. Cứu một mô hình bị sụp trên production (tỉ lệ tự duyệt rơi từ ~70% xuống ~20%) về lại ~70% ở precision 87% / recall 82%.",
        en: "Replaces manual review on PIXTA Stock. Co-designed the architecture and rebuilt the scoring pipeline on Kubeflow, raising traffic coverage from 68% to 85% with a 3-stage ML ensemble over millions of records. Reversed a production model collapse (auto-acceptance ~70% → ~20%) back to ~70% at 87% precision / 82% recall.",
      },
      tags: ["Kubeflow", "ML ensemble", "HLP evaluation", "GPU"],
    },
    {
      type: "work", stage: "work", org: "PIXTA", featured: true,
      url: { vi: "/blog/recall-ao-face-detector/", en: "/blog/fake-recall-face-detector/" },
      name: { vi: "Phát hiện khuôn mặt trong ảnh và video 4K/8K", en: "Face detection in 2K–8K photos and 4K/8K video" },
      desc: {
        vi: "Video: tự huấn luyện detector 2 nhánh (cắt ô ở 4K gốc + toàn khung) với mining hard negative/positive và Varifocal Loss, tăng 8 điểm tỉ lệ duyệt đúng item hợp lệ; chọn ngưỡng riêng cho từng nhánh giữ thêm 3,5–5,1 điểm recall. Đếm người xuyên khung hình bằng TransReID kết hợp đặc trưng màu, kèm bước VLM kiểm tra. Ảnh: data-centric, DEIMv2, suy luận 2 tầng, lọc theo diện tích bbox, loại nhầm dưới 0,2% ở precision 98%. Có loạt 4 bài trên blog.",
        en: "Video: a self-trained dual-branch detector (native-4K tiles + full frame) with hard positive/negative mining and Varifocal Loss, +8pp accept recall; per-branch thresholds keep 3.5–5.1 more points of recall. People are counted across frames with TransReID plus a colour feature and a VLM check. Photos: data-centric curation, DEIMv2 with two-stage inference, and a bbox-area filter that cut false rejects below 0.2% at 98% precision. Written up as a 4-part blog series.",
      },
      tags: ["DEIMv2", "SAHI tiling", "Varifocal loss", "TransReID", "VLM"],
    },
    {
      type: "work", stage: "work", org: "PIXTA", featured: true,
      url: { vi: "/blog/duong-ke-2-pixel/", en: "/blog/two-pixel-line/" },
      name: { vi: "Phát hiện lỗi viền ảnh bằng ML truyền thống", en: "Border-artifact detection with classic ML" },
      desc: {
        vi: "Lỗi là đường kẻ 1–3 px, biến mất khi resize về 224 px nên một model DINOv3 đang chạy production báo nhầm 1,30% ảnh tốt. Mình thay bằng EdgeGBM: chỉ đọc 16 hàng pixel ở mép, huấn luyện trên lỗi giả lập, gradient boosting chạy trên CPU. Báo nhầm giảm 5,5 lần, tỉ lệ tự động duyệt tăng thêm hơn 10%.",
        en: "The defect is a 1–3 px line that vanishes when resized to 224 px, so a production DINOv3 model falsely flagged 1.30% of good photos. I replaced it with EdgeGBM: it reads only the outer 16 pixel rows, trains on synthetic defects, and runs gradient boosting on CPU. False alarms dropped 5.5×, auto-approval rose by over 10%.",
      },
      tags: ["Gradient boosting", "Synthetic data", "Cross-fitting", "CPU"],
    },
    {
      type: "work", stage: "work", org: "PIXTA",
      name: { vi: "Phát hiện nhãn hiệu, logo bằng VLM", en: "Trademark and logo detection with a VLM" },
      desc: {
        vi: "Nâng cấp module kiểm duyệt thị giác–ngôn ngữ (thay BLIP bằng Gemini API) để nhận diện nhãn hiệu, logo ngay từ nội dung ảnh: recall 80%, hơn bộ phát hiện cũ 11,81 điểm, chi phí suy luận giảm 10%.",
        en: "Upgraded the vision-language moderation module (BLIP replaced by the Gemini API) to spot trademarks and logos from image content: 80% recall, +11.81pp over the legacy detector, with 10% lower inference cost.",
      },
      tags: ["Gemini", "VLM", "Evaluation"],
    },
    {
      type: "work", stage: "work", org: "PIXTA",
      name: { vi: "Phát hiện số đăng ký trên máy bay, tàu thuyền", en: "Registration-number detection on aircraft and vessels" },
      desc: {
        vi: "Làm một mình từ đầu đến cuối: Detic phát hiện vật thể theo từ vựng mở, PaddleOCR đọc chữ, rồi kiểm tra định dạng số đăng ký (ICAO, MMSI/IMO/HIN). Tự duyệt +3 điểm ở recall 95%.",
        en: "Solo, end to end: Detic open-vocabulary detection, PaddleOCR, then a registration-format validator (ICAO tail numbers, MMSI/IMO/HIN vessel codes). +3pp auto-accept at 95% recall.",
      },
      tags: ["Detic", "PaddleOCR", "Validation"],
    },
    {
      type: "work", stage: "work", org: "Cxview",
      name: { vi: "Phát hiện té ngã trên thiết bị edge", en: "Fall detection on edge devices" },
      desc: {
        vi: "Thiết kế mô hình GRU + Attention trên keypoint của YOLOv8-Pose, đạt 99,94% trên bộ Le2i, cao hơn một số kết quả đã công bố. Tối ưu bằng ONNX/TensorRT để chạy 30–45 FPS trên Jetson Nano với luồng RTSP đa luồng.",
        en: "Designed a GRU + Attention model on YOLOv8-Pose keypoints, reaching 99.94% accuracy on Le2i, above several published baselines. Optimized with ONNX/TensorRT to 30–45 FPS on a Jetson Nano with multi-threaded RTSP handling.",
      },
      tags: ["YOLOv8-Pose", "TensorRT", "Jetson Nano", "RTSP"],
    },
    {
      type: "work", stage: "work", org: "Cxview",
      name: { vi: "Bộ mô hình chạy trên camera edge", en: "Multi-model edge deployment suite" },
      desc: {
        vi: "Phát hiện cháy (F1 98%) với TensorRT/DeepStream, tìm người theo mô tả bằng CLIP (80%), đếm khách và theo dõi ra/vào bằng YOLOv9 + ByteTrack (99%). Đưa vào chạy thật trên Jetson Nano và tích hợp với backend, frontend.",
        en: "Fire detection (F1 98%) with TensorRT/DeepStream, CLIP-based person search (80%), and YOLOv9 + ByteTrack customer counting with entry/exit tracking (99%). Shipped on Jetson Nano and integrated with backend and frontend.",
      },
      tags: ["DeepStream", "CLIP", "ByteTrack", "Jetson Nano"],
    },
    {
      type: "work", stage: "work", org: "Tan Dan",
      name: { vi: "Đọc tài liệu, biển số và chấm công khuôn mặt", en: "Document AI, license plates and face attendance" },
      desc: {
        vi: "Fine-tune VietOCR và mô hình NER Transformer để trích thông tin tài liệu (F1 98,6%), tự lo toàn bộ dữ liệu. Nhận diện biển số (F1 0,98, xử lý ảnh thiếu sáng) và chấm công bằng khuôn mặt với ArcFace, dùng hằng ngày trong công ty.",
        en: "Fine-tuned VietOCR and a Transformer NER model for document information extraction (F1 98.6%), owning the full data pipeline. License-plate recognition (F1 0.98, low-light handling) and ArcFace face attendance, used daily at the company.",
      },
      tags: ["VietOCR", "NER", "PaddleOCR", "ArcFace"],
    },
    {
      type: "personal", stage: "prototype",
      name: { vi: "VetBot v2: chatbot RAG cho thú y", en: "VetBot v2: veterinary RAG chatbot" },
      desc: {
        vi: "Làm một mình, đang ở giai đoạn chạy thử. Truy xuất lai (dense + TF-IDF, RRF trên Qdrant), luồng hai lượt từ thô đến tinh, hỏi lại để làm rõ trước khi gợi ý, định tuyến GPT-4o-mini / GPT-4o để giảm chi phí. Đánh giá cùng chuyên gia trên 44 ca (mẫu nhỏ), thử với 11 người dùng đầu tiên. Không thay thế chẩn đoán của bác sĩ.",
        en: "Solo, in pilot. Hybrid retrieval (dense + TF-IDF, RRF on Qdrant), a coarse-to-fine two-pass flow, clarifying questions before suggesting anything, and GPT-4o-mini / GPT-4o routing to cut cost. Reviewed with domain experts on 44 cases (a small sample) and trialled with 11 early users. It does not replace a vet's diagnosis.",
      },
      tags: ["RAG", "Qdrant", "LangSmith", "CI/CD"],
    },
    {
      type: "personal",
      stage: "planning",
      name: { vi: "Tự động cắt highlight bóng đá sân phủi", en: "Auto-highlights for amateur football" },
      desc: {
        vi: "Ý tưởng sản phẩm cho các đội bóng phủi: một điện thoại quay trận đấu, hệ thống phát hiện bóng và cầu thủ rồi cắt các bàn thắng. Đang ở giai đoạn thiết kế MVP và kiểm chứng nhu cầu bằng cách cắt tay thử cho vài đội, chưa có sản phẩm chạy.",
        en: "A product idea for amateur teams: one phone films the match, the system detects ball and players and cuts the goals. Currently at MVP design and demand validation with hand-cut demos for a few teams; no running product yet.",
      },
      tags: ["YOLO", "Tracking", "FFmpeg"],
    },
    {
      type: "personal",
      stage: "parked",
      name: { vi: "Công cụ hỗ trợ viết blog và CV", en: "Blog and CV writing assistant" },
      desc: {
        vi: "Công cụ cá nhân trích thành tựu từ công việc thành nội dung CV và bài viết, rồi chia sẻ lên Viblo, Hashnode, dev.to, LinkedIn. Hiện tạm dừng để ưu tiên các việc khác.",
        en: "A personal tool that extracts achievements into CV bullets and posts, then shares them to Viblo, Hashnode, dev.to and LinkedIn. Currently parked while I focus on other things.",
      },
      tags: ["LLM", "Automation"],
    },
    {
      type: "personal",
      stage: "learning",
      name: { vi: "Bài giảng AI cho ảnh y khoa", en: "AI for medical imaging lectures" },
      desc: {
        vi: "Soạn bài giảng cho sinh viên về phát hiện trên ảnh DICOM, phân đoạn phổi trên CT bằng foundation model và bài toán chấm điểm vôi hóa mạch vành.",
        en: "Lecture material for students on detection on DICOM images, lung segmentation on CT with foundation models, and coronary calcium scoring.",
      },
      tags: ["Medical imaging", "Teaching"],
    },
    {
      type: "personal",
      stage: "building",
      name: { vi: "Tidy Wag, cửa hàng đồ dùng cho thú cưng", en: "Tidy Wag, a pet-products store" },
      desc: {
        vi: "Cửa hàng dropshipping trên Shopify, thử nghiệm bán hàng bằng nội dung video ngắn và fanpage. Những gì mình học được được ghi lại trong blog Sổ tay Dropship.",
        en: "A Shopify dropshipping store, testing sales through short-form video and a Facebook page. What I learn goes into the Dropship Notebook blog.",
      },
      tags: ["Shopify", "Content", "Dropshipping"],
    },
  ],

  stages: {
    work: { vi: "Dự án công việc", en: "Work project" },
    building: { vi: "Đang làm", en: "In progress" },
    prototype: { vi: "Bản thử nghiệm", en: "Prototype" },
    planning: { vi: "Đang lên kế hoạch", en: "Planning" },
    parked: { vi: "Tạm dừng", en: "Parked" },
    learning: { vi: "Giảng dạy", en: "Teaching" },
  },

  notes: [
    {
      url: "https://nguyendai202.github.io/ai-product-manager/",
      name: { vi: "Ghi chú AI Product Manager", en: "AI Product Manager Notes" },
      desc: {
        vi: "Nhật ký học chương trình AI Product Manager gồm 10 khoá: ý chính, ví dụ và câu hỏi tự kiểm tra cho từng bài. Sau khi học xong, ghi chú được đóng gói thành skill cho Claude dùng trong dự án thật.",
        en: "A study log of a 10-course AI Product Manager program: key ideas, examples and self-check questions for every lesson. The notes were then packaged into skills for Claude to use on real projects.",
      },
      meta: { vi: "10 khoá · hơn 100 bài", en: "10 courses · 100+ lessons" },
    },
    {
      url: "https://nguyendai202.github.io/dropship-shopify/",
      name: { vi: "Sổ tay Dropship", en: "Dropship Notebook" },
      desc: {
        vi: "Ghi chú tự diễn đạt lại từ một loạt bài về dropshipping Shopify: quảng cáo Facebook, pixel, ABO và CBO, funnel, upsell. Mỗi buổi có sơ đồ và bảng thuật ngữ ở cuối.",
        en: "Notes in my own words from a Shopify dropshipping series: Facebook ads, pixel, ABO vs CBO, funnels and upsells. Every session ends with diagrams and a glossary.",
      },
      meta: { vi: "8 buổi · có sơ đồ và thuật ngữ", en: "8 sessions · diagrams and glossary" },
    },
  ],

  journey: [
    {
      kind: { vi: "06/2025 – nay", en: "Jun 2025 – now" },
      title: { vi: "AI Engineer tại PIXTA", en: "AI Engineer at PIXTA" },
      body: {
        vi: "Nền tảng thương mại điện tử ảnh stock với hơn 400 triệu ảnh. Làm hệ thống kiểm duyệt nội dung tự động Auto-Review (detection, pipeline chấm điểm ML trên Kubeflow, VLM) và chatbot RAG chăm sóc khách hàng, từ nghiên cứu đến deploy và theo dõi trên production. Có hướng dẫn một bạn thực tập về phát hiện video do AI tạo.",
        en: "A stock-photo e-commerce platform with a 400M+ image library. Building the Auto-Review content-moderation system (detection, ML scoring pipelines on Kubeflow, VLMs) and a customer-support RAG agent, from research to deployment and production monitoring. Mentored an intern on AI-generated video detection.",
      },
    },
    {
      kind: { vi: "06/2024 – 06/2025", en: "Jun 2024 – Jun 2025" },
      title: { vi: "Computer Vision Engineer tại Cxview", en: "Computer Vision Engineer at Cxview" },
      body: {
        vi: "Đưa mô hình thị giác ra camera thật trên Jetson Nano: phát hiện té ngã, phát hiện cháy, tìm người bằng CLIP, đếm khách ra/vào.",
        en: "Putting vision models onto real cameras on Jetson Nano: fall detection, fire detection, CLIP person search, and customer counting.",
      },
    },
    {
      kind: { vi: "07/2022 – 06/2024", en: "Jul 2022 – Jun 2024" },
      title: { vi: "AI Engineer bán thời gian tại Tân Dân", en: "Part-time AI Engineer at Tan Dan" },
      body: {
        vi: "Vừa học vừa làm: đọc và trích thông tin tài liệu (VietOCR, NER), nhận diện biển số, chấm công bằng khuôn mặt.",
        en: "Alongside my degree: document OCR and information extraction (VietOCR, NER), license-plate recognition and face attendance.",
      },
    },
    {
      kind: { vi: "Nghiên cứu", en: "Research" },
      title: { vi: "Bài báo tạp chí và các giải nghiên cứu khoa học", en: "Journal paper and research prizes" },
      paper: { title: "Nhận dạng hình ảnh với dữ liệu mất cân bằng dựa trên học sâu", url: "https://jst.tnu.edu.vn/jst/article/view/12337" },
      award: { title: "Giải Ba cấp trường & Giải Nhì cấp khoa: Real-Time Multi-Person Fall Detection (2024)" },
      body: {
        vi: "Thêm các giải Ba cấp khoa về dữ liệu mất cân bằng trong ảnh ung thư da và dự đoán độ ngọt.",
        en: "Plus faculty third prizes on class imbalance in skin-cancer images and on sugar-content prediction.",
      },
    },
    {
      kind: { vi: "Học vấn", en: "Education" },
      title: { vi: "Cử nhân Toán – Tin, ĐH Khoa học Tự nhiên (ĐHQGHN)", en: "B.S. Mathematics & Computer Science, VNU University of Science" },
      body: {
        vi: "Nền tảng toán và lập trình, nơi bắt đầu con đường làm thị giác máy tính.",
        en: "A foundation in mathematics and programming, where the road into computer vision started.",
      },
    },
  ],

  publications: [
    {
      title: "Nhận dạng hình ảnh với dữ liệu mất cân bằng dựa trên học sâu",
      url: "https://jst.tnu.edu.vn/jst/article/view/12337",
      kind: { vi: "Bài báo tạp chí", en: "Journal paper" },
      note: {
        vi: "Bài báo tiếng Việt về nhận dạng ảnh khi các lớp dữ liệu mất cân bằng, dựa trên học sâu.",
        en: "Vietnamese-language paper on image recognition with class-imbalanced data using deep learning.",
      },
    },
    {
      title: "Real-Time Multi-Person Fall Detection",
      kind: { vi: "Giải thưởng 2024", en: "Award 2024" },
      note: {
        vi: "Giải Ba cấp trường và Giải Nhì cấp khoa, nghiên cứu khoa học sinh viên.",
        en: "University third prize and faculty second prize, student research.",
      },
    },
    {
      title: "Best Content Award",
      kind: { vi: "Giải thưởng 2025", en: "Award 2025" },
      note: {
        vi: "Hội thảo kỹ thuật PIXTA Việt Nam.",
        en: "PIXTA Vietnam Technical Seminar.",
      },
    },
  ],

  contact: {
    github: "https://github.com/Nguyendai202",
    email: "nguyendai53100@gmail.com",
    linkedin: "https://www.linkedin.com/in/dai-nguyen-7b7825257",
    devto: "https://dev.to/dainguyen202",
    medium: "https://medium.com/@nguyendai53100",
  },

  strings: {
    nav: {
      projects: { vi: "Dự án", en: "Projects" },
      blog: { vi: "Blog", en: "Blog" },
      notes: { vi: "Sổ tay", en: "Notes" },
      journey: { vi: "Hành trình", en: "Journey" },
      contact: { vi: "Liên hệ", en: "Contact" },
    },
    seeProjects: { vi: "Xem dự án", en: "See projects" },
    readNotes: { vi: "Đọc sổ tay", en: "Read the notes" },
    nowTitle: { vi: "Đang làm gì", en: "What I'm doing now" },
    publicationsTitle: { vi: "Công bố & giải thưởng", en: "Publications & awards" },
    paperLink: { vi: "Bài báo", en: "Paper" },
    featuredTitle: { vi: "Dự án nổi bật", en: "Selected work" },
    notesTitle: { vi: "Hai blog học tập", en: "Two learning blogs" },
    allProjects: { vi: "Tất cả dự án →", en: "All projects →" },
    open: { vi: "Mở blog →", en: "Open blog →" },
    projectsTitle: { vi: "Dự án", en: "Projects" },
    projectsIntro: {
      vi: "Dự án công việc ghi rõ công ty; dự án riêng ghi rõ giai đoạn thật. Các số liệu lấy từ đánh giá của chính mình trong công việc.",
      en: "Work projects name the company; side projects show their real stage. Figures come from my own evaluations at work.",
    },
    workGroup: { vi: "Công việc", en: "Work" },
    personalGroup: { vi: "Dự án riêng", en: "Side projects" },
    notesPageTitle: { vi: "Sổ tay", en: "Notes" },
    notesIntro: {
      vi: "Mình học bằng cách viết lại bằng lời của mình, có sơ đồ và câu hỏi tự kiểm tra. Hai blog hiện có:",
      en: "I learn by rewriting things in my own words, with diagrams and self-check questions. The two blogs so far:",
    },
    journeyTitle: { vi: "Hành trình", en: "Journey" },
    contactTitle: { vi: "Liên hệ", en: "Contact" },
    contactIntro: {
      vi: "Nếu bạn làm về thị giác máy tính, hệ thống ML trên production, LLM/RAG hoặc sản phẩm AI, mình rất muốn trao đổi.",
      en: "If you work on computer vision, production ML, LLM/RAG or AI products, I'd love to talk.",
    },
    github: "GitHub",
    email: "Email",
    linkedin: "LinkedIn",
    devto: "dev.to",
    medium: "Medium",
    paperLabel: { vi: "Bài báo", en: "Paper" },
    awardLabel: { vi: "Giải thưởng", en: "Award" },
    footer: { vi: "Trang cá nhân · xây bằng Eleventy trên GitHub Pages", en: "Personal site · built with Eleventy on GitHub Pages" },
    highlightsNote: {
      vi: "Các số liệu lấy từ đánh giá trong công việc của mình, chi tiết ở trang Dự án.",
      en: "Figures come from my own evaluations at work; details on the Projects page.",
    },
    skip: { vi: "Bỏ qua điều hướng", en: "Skip to content" },
    readPost: { vi: "Đọc bài viết →", en: "Read the post →" },
    blogTitle: { vi: "Bài viết", en: "Writing" },
    blogIntro: {
      vi: "Ghi lại những gì mình làm và học: đưa mô hình AI ra chạy thật, làm sản phẩm, và những bài học trên đường đi.",
      en: "Notes on what I build and learn: getting AI models into production, building products, and lessons along the way.",
    },
    blogEmpty: { vi: "Bài viết đầu tiên sắp lên.", en: "The first post is coming soon." },
    latestPosts: { vi: "Bài viết mới", en: "Latest writing" },
    allPosts: { vi: "Tất cả bài viết →", en: "All posts →" },
    heroEyebrow: { vi: "AI Engineer tại PIXTA · Hà Nội", en: "AI Engineer at PIXTA · Hanoi" },
    ctaEyebrow: { vi: "Liên hệ", en: "Get in touch" },
    ctaTitle: {
      vi: "Cùng làm một sản phẩm AI chạy thật nhé.",
      en: "Let's build an AI product that actually ships.",
    },
    basedIn: { vi: "Hà Nội, Việt Nam", en: "Hanoi, Vietnam" },
  },
};
