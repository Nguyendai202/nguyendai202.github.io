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
    vi: "Mình đưa mô hình ra chạy thật trên camera và thiết bị edge, và đang ghép chúng với LLM để làm các sản phẩm đa phương thức cho thú y.",
    en: "I take models out of notebooks and run them on real cameras and edge devices, and I'm now pairing them with LLMs to build multimodal products for veterinary care.",
  },
  description: {
    vi: "Trang cá nhân của Nguyễn Đại, AI engineer: dự án thị giác máy tính, sản phẩm AI đa phương thức và các blog học tập.",
    en: "Personal site of Dai Nguyen, AI engineer: computer vision projects, multimodal AI products and learning blogs.",
  },

  // Numbers taken from the owner's CV. Context for each is on the Projects page.
  highlights: [
    { value: "0.98", label: { vi: "điểm F1 trong đánh giá của mình", en: "F1 score in my evaluation" } },
    { value: "99%", label: { vi: "độ chính xác đếm người trên thiết bị edge", en: "people-counting accuracy on edge devices" } },
    { value: "30–45", label: { vi: "FPS sau khi tối ưu trên Jetson Nano", en: "FPS after optimizing on Jetson Nano" } },
    { value: "+9%", label: { vi: "recall tăng nhờ cải tiến mô hình", en: "recall improvement from model changes" } },
  ],

  now: [
    {
      vi: "Làm việc tại PIXTA với vai trò AI Engineer, tập trung vào hiểu và phân loại ảnh bằng mô hình đa phương thức.",
      en: "Working as an AI Engineer at PIXTA, focused on image understanding and classification with multimodal models.",
    },
    {
      vi: "Phát triển chatbot cho thú y cùng hai bác sĩ thú y; bước tiếp theo là cho phép gửi ảnh.",
      en: "Building a veterinary chatbot with two vets; sending photos is the next step.",
    },
    {
      vi: "Viết blog học tập công khai: AI Product Manager và dropshipping Shopify.",
      en: "Writing learning blogs in public: AI Product Management and Shopify dropshipping.",
    },
  ],

  // type: work | personal. stage: shipped | building | prototype | planning | parked | learning
  projects: [
    {
      type: "work",
      stage: "work",
      name: { vi: "Đếm người ra/vào trên thiết bị edge", en: "People counting on edge devices" },
      desc: {
        vi: "Chạy mô hình phát hiện và theo dõi người trên camera thật. Tối ưu bằng ONNX và TensorRT để đạt 30–45 FPS trên Jetson Nano, xử lý luồng RTSP bằng đa luồng kèm hàng đợi để không rơi khung hình. Độ chính xác đếm đạt 99% trong đánh giá của mình.",
        en: "Detection and tracking running on live cameras. Optimized with ONNX and TensorRT to reach 30–45 FPS on a Jetson Nano, with multi-threaded RTSP ingestion and queues so frames aren't dropped. Counting accuracy reached 99% in my evaluation.",
      },
      tags: ["Jetson Nano", "ONNX", "TensorRT", "RTSP", "Python"],
    },
    {
      type: "work",
      stage: "work",
      name: { vi: "Tìm kiếm người và đối tượng trong ảnh", en: "Person and object search in images" },
      desc: {
        vi: "Ghép CLIP để tìm người theo mô tả bằng lời, GroundingDINO với cửa sổ trượt để bắt vật thể nhỏ, và face embedding (ArcFace, Inception ResNetV1) để so khớp khuôn mặt. Phần mình làm là tích hợp, thiết kế pipeline và đánh giá, dùng mô hình đã huấn luyện sẵn.",
        en: "CLIP for finding people from text descriptions, GroundingDINO with a sliding window to catch small objects, and face embeddings (ArcFace, Inception ResNetV1) for matching. My part is integration, pipeline design and evaluation on top of pretrained models.",
      },
      tags: ["CLIP", "GroundingDINO", "ArcFace", "Retrieval"],
    },
    {
      type: "work",
      stage: "work",
      name: { vi: "Phân loại ảnh bằng prompt với Gemini", en: "Prompt-based image classification with Gemini" },
      desc: {
        vi: "Dùng Gemini với prompt được thiết kế và đo kiểm để phát hiện logo và ảnh do AI tạo. Vòng lặp chỉnh prompt dựa trên lỗi thực tế giúp recall nhóm NG tăng 11%. Đây là prompt engineering và đánh giá, không phải huấn luyện lại mô hình.",
        en: "Gemini with prompts that are designed and measured to detect logos and AI-generated images. Iterating prompts against real errors lifted recall on the NG class by 11%. This is prompt engineering and evaluation, not model retraining.",
      },
      tags: ["Gemini", "Prompt design", "Evaluation"],
    },
    {
      type: "personal",
      stage: "building",
      name: { vi: "Chatbot cho phòng khám thú y", en: "Chatbot for veterinary clinics" },
      desc: {
        vi: "Đang phát triển cùng hai bác sĩ thú y. Chatbot hỗ trợ thông tin và quy trình phòng khám, không thay thế chẩn đoán hay tư vấn y khoa. Bước tiếp theo là cho phép tải ảnh lên để phân loại mức độ khẩn (đa phương thức).",
        en: "In development with two veterinarians. The chatbot supports clinic information and workflows; it does not replace diagnosis or medical advice. Next step: photo upload for urgency triage (multimodal).",
      },
      tags: ["LLM", "Multimodal", "Veterinary"],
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
      kind: { vi: "Hiện tại", en: "Now" },
      title: { vi: "AI Engineer tại PIXTA", en: "AI Engineer at PIXTA" },
      body: {
        vi: "Làm các hệ thống hiểu ảnh bằng mô hình đa phương thức: tìm kiếm theo mô tả, phát hiện đối tượng và phân loại bằng prompt. Song song, xây các sản phẩm của riêng mình cho thú y và nội dung.",
        en: "Building image-understanding systems with multimodal models: search by description, object detection and prompt-based classification. On the side, building my own products for veterinary care and content.",
      },
    },
    {
      kind: { vi: "Trước đó", en: "Before" },
      title: { vi: "AI Engineer tại Cxview", en: "AI Engineer at Cxview" },
      body: {
        vi: "Đưa mô hình thị giác ra camera thật: tối ưu cho Jetson Nano, xử lý luồng RTSP và đếm người trên thiết bị edge. ",
        en: "Putting vision models onto real cameras: Jetson Nano optimization, RTSP stream handling and people counting on the edge.",
      },
    },
    {
      kind: { vi: "Nghiên cứu", en: "Research" },
      title: { vi: "Bài báo tạp chí và giải nghiên cứu khoa học sinh viên", en: "Journal paper and student research award" },
      // Fill these in to show the exact titles; empty values fall back to the generic line above.
      paper: { title: "Nhận dạng hình ảnh với dữ liệu mất cân bằng dựa trên học sâu", url: "https://www.researchgate.net/publication/394747573_NHAN_DANG_HINH_ANH_VOI_DU_LIEU_MAT_CAN_BANG_DUA_TREN_HOC_SAU" },
      award: { title: "" },
      body: {
        vi: "Có một bài báo đăng trên tạp chí khoa học và một giải thưởng nghiên cứu khoa học sinh viên, từ thời còn học đại học.",
        en: "A peer-reviewed journal paper and a student research award, both from my university years.",
      },
    },
    {
      kind: { vi: "Học vấn", en: "Education" },
      title: { vi: "Toán – Tin, ĐH Khoa học Tự nhiên (ĐHQGHN)", en: "Mathematics & Informatics, VNU University of Science" },
      body: {
        vi: "Nền tảng toán và lập trình, nơi bắt đầu con đường làm thị giác máy tính.",
        en: "A foundation in mathematics and programming, where the road into computer vision started.",
      },
    },
  ],

  publications: [
    {
      // Title is the Vietnamese original, taken from the paper's ResearchGate URL.
      title: "Nhận dạng hình ảnh với dữ liệu mất cân bằng dựa trên học sâu",
      url: "https://www.researchgate.net/publication/394747573_NHAN_DANG_HINH_ANH_VOI_DU_LIEU_MAT_CAN_BANG_DUA_TREN_HOC_SAU",
      kind: { vi: "Bài báo tạp chí", en: "Journal paper" },
      note: {
        vi: "Bài báo tiếng Việt về nhận dạng ảnh khi các lớp dữ liệu mất cân bằng, dựa trên học sâu. Xem trên ResearchGate.",
        en: "Vietnamese-language paper on image recognition with class-imbalanced data using deep learning. On ResearchGate.",
      },
    },
  ],

  contact: {
    github: "https://github.com/nguyendai202",
    // Add real values to show them; empty strings are hidden.
    email: "nguyendai53100@gmail.com",
    linkedin: "",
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
    publicationsTitle: { vi: "Công bố", en: "Publications" },
    paperLink: { vi: "Bài báo", en: "Paper" },
    featuredTitle: { vi: "Dự án nổi bật", en: "Selected work" },
    notesTitle: { vi: "Hai blog học tập", en: "Two learning blogs" },
    allProjects: { vi: "Tất cả dự án →", en: "All projects →" },
    open: { vi: "Mở blog →", en: "Open blog →" },
    projectsTitle: { vi: "Dự án", en: "Projects" },
    projectsIntro: {
      vi: "Mỗi dự án ghi rõ giai đoạn thật của nó. Với phần dùng mô hình có sẵn, mình nói rõ phần việc là tích hợp, thiết kế prompt và đánh giá.",
      en: "Every project is labeled with its real stage. Where I use pretrained models, I say so: my work is integration, prompt design and evaluation.",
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
      vi: "Nếu bạn làm về thị giác máy tính, sản phẩm AI hoặc công nghệ cho thú y, mình rất muốn trao đổi.",
      en: "If you work on computer vision, AI products or veterinary tech, I'd love to talk.",
    },
    github: "GitHub",
    email: "Email",
    linkedin: "LinkedIn",
    paperLabel: { vi: "Bài báo", en: "Paper" },
    awardLabel: { vi: "Giải thưởng", en: "Award" },
    footer: { vi: "Trang cá nhân · xây bằng Eleventy trên GitHub Pages", en: "Personal site · built with Eleventy on GitHub Pages" },
    highlightsNote: {
      vi: "Các số liệu lấy từ đánh giá trong công việc của mình, chi tiết ở trang Dự án.",
      en: "Figures come from my own evaluations at work; details on the Projects page.",
    },
    skip: { vi: "Bỏ qua điều hướng", en: "Skip to content" },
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
