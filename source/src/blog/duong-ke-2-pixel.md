---
title: "Model to không thấy đường kẻ 2 pixel: Khi ML truyền thống thắng foundation model trong duyệt ảnh"
description: "Giảm báo nhầm 5,5 lần so với một model DINOv3 đang chạy production, chỉ bằng 16 hàng pixel ngoài cùng, lỗi giả lập và gradient boosting, chạy trên CPU."
date: 2026-12-15
lang: vi
translationKey: border-artifact
tags: [computer-vision, content-moderation]
---
<figure class="hero" aria-label="Minh hoạ: một đường kẻ mảnh ở mép trên bức ảnh, được phóng to qua kính lúp cho thấy 16 hàng pixel ngoài cùng">
<svg viewBox="0 20 720 300" role="img">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3cf"/><stop offset="1" stop-color="#e9d6b8"/></linearGradient>
<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d6b5a"/><stop offset="1" stop-color="#2f4639"/></linearGradient>
<clipPath id="photo"><rect x="24" y="40" width="380" height="260"/></clipPath>
<clipPath id="lens"><circle cx="560" cy="172" r="118"/></clipPath>
<pattern id="px2" x="440" y="68" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="none" stroke="#000" stroke-opacity=".12"/></pattern>
</defs>
<rect x="30" y="46" width="380" height="260" fill="#000" opacity=".12"/>
<g clip-path="url(#photo)">
<rect x="24" y="40" width="380" height="260" fill="url(#sky)"/>
<circle cx="300" cy="120" r="30" fill="#f6e7c4"/>
<path d="M24 230 L110 160 L170 205 L250 140 L330 200 L404 170 L404 300 L24 300Z" fill="url(#hill)"/>
<path d="M24 260 L140 230 L260 262 L404 238 L404 300 L24 300Z" fill="#23352b"/>
<rect x="24" y="40" width="380" height="2.5" fill="#fff"/>
</g>
<rect x="24" y="40" width="380" height="260" fill="none" stroke="currentColor" stroke-opacity=".35"/>
<rect x="150" y="34" width="70" height="16" fill="none" stroke="#e4002b" stroke-width="2"/>
<line x1="220" y1="42" x2="452" y2="76" stroke="#e4002b" stroke-width="1.5" stroke-dasharray="4 4"/>
<g clip-path="url(#lens)">
<rect x="440" y="40" width="240" height="260" fill="var(--chip)"/>
<rect x="440" y="68" width="240" height="24" fill="#fff"/>
<rect x="440" y="92" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="104" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="116" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="128" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="140" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="152" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="164" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="176" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="188" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="200" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="212" width="240" height="12" fill="#a4c0d5"/>
<rect x="440" y="224" width="240" height="12" fill="#a0bdd3"/>
<rect x="440" y="236" width="240" height="12" fill="#a2bfd5"/>
<rect x="440" y="248" width="240" height="12" fill="#9fbcd3"/>
<rect x="440" y="260" width="240" height="20" fill="#8aa9c2"/>
<rect x="440" y="68" width="240" height="200" fill="url(#px2)"/>
<line x1="440" y1="68" x2="680" y2="68" stroke="currentColor" stroke-width="1.5"/>
<line x1="440" y1="260" x2="680" y2="260" stroke="#e4002b" stroke-width="2" stroke-dasharray="6 4"/>
<line x1="450" y1="80" x2="672" y2="80" stroke="#e4002b" stroke-width="0"/>
</g>
<circle cx="560" cy="172" r="118" fill="none" stroke="currentColor" stroke-width="6"/>
<line x1="644" y1="256" x2="686" y2="300" stroke="currentColor" stroke-width="12" stroke-linecap="round"/>
</svg>
<div class="legend"><span><b>Ảnh gốc 5.000 px.</b> Sau khi resize về 224 px, đường kẻ 2 px ở mép trên chỉ còn ≈ 0,15 px.</span><span class="r"><b>Trong kính lúp:</b> 2 hàng trắng ở mép, và vạch đỏ là giới hạn 16 hàng pixel mà EdgeGBM đọc.</span></div>
</figure>
<nav class="toc" aria-label="Mục lục"><a href="#s1">Phản xạ đầu tiên của năm 2026</a><a href="#s2">Bài toán: lỗi viền ảnh</a><a href="#s3">Vì sao bài toán này khó</a><a href="#s4">Giải pháp đang chạy và vấn đề của nó</a><a href="#s5">Ý tưởng chính: chỉ đọc viền</a><a href="#s6">Bốn quyết định thiết kế</a><a href="#s7">Kết quả</a><a href="#s8">Những gì không hiệu quả</a><a href="#s9">Bài học: khi nào nên thử ML truyền thống?</a><a href="#s10">Kết</a></nav>
<h2 id="s1">Phản xạ đầu tiên của năm 2026</h2>
<p>Ngày nay, khi gặp một bài toán thị giác máy tính, phản xạ đầu tiên của hầu hết chúng ta là lấy một foundation model rồi fine-tune. DINOv3, CLIP, một VLM nào đó, thêm LoRA, vài epoch là xong. Phản xạ đó thường đúng, và chính chúng tôi cũng từng làm như vậy.</p>
<p>Bài viết này kể về một lần phản xạ đó <strong>sai</strong>. Mục đích không phải để nói deep learning dở. Mục đích là chỉ ra rằng khi hiểu rõ <em>tín hiệu nằm ở đâu</em>, một mô hình nhỏ dùng đặc trưng thiết kế tay có thể vượt xa một backbone hàng chục triệu tham số, ngay trên bài toán mà backbone đó được huấn luyện riêng để giải.</p>
<h2 id="s2">Bài toán: lỗi viền ảnh</h2>
<p>Mỗi ngày, hệ thống duyệt ảnh của PIXTA nhận hơn chục nghìn ảnh từ contributor. Trước khi được bán, mỗi ảnh phải qua một loạt bước kiểm tra tự động và kiểm duyệt của con người. Một trong những lý do từ chối thường gặp là <strong>lỗi viền ảnh (border artifact)</strong>:</p>
<ul>
<li>khung viền còn sót lại khi scan ảnh;</li>
<li>dải trắng hoặc đen do crop chưa sạch;</li>
<li>ảnh bị xoay vài độ rồi đặt lên một nền trắng, để lại các tam giác ở góc;</li>
<li>hay đơn giản là <strong>một đường kẻ 1 pixel</strong> chạy dọc mép ảnh.</li>
</ul>
<figure><img alt="Bốn lỗi viền thật" src="/blog/img/duong-ke-2-pixel/ex_defect_types.png" /><figcaption>Hình 1. Bốn lỗi viền thật trong tập đánh giá. Hàng trên là ảnh thu nhỏ, khung đỏ đánh dấu vùng được phóng to ở hàng dưới (độ phân giải gốc; ô caro là phần nằm ngoài ảnh). Từ trái sang: dải trắng 5 px trên ảnh rộng 9.504 px; dải xám 43 px ở mép trên; dải trắng 32 px chỉ phủ một đoạn mép trái; dải trắng 16 px có "bậc" ở góc. Ở kích thước thu nhỏ, gần như không thể thấy lỗi. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA, được cắt và phóng to để minh hoạ.</figcaption></figure>
<p>Khách mua ảnh sẽ không chấp nhận những lỗi này, nên chúng phải bị loại. Nhưng điều quan trọng hơn là bộ kiểm tra tự động <strong>không được từ chối nhầm ảnh tốt</strong>. Mỗi lần từ chối nhầm, contributor mất công gửi lại, còn reviewer mất thời gian xử lý khiếu nại.</p>
<p>Yêu cầu này càng khắt khe vì lỗi viền <strong>cực kỳ hiếm</strong>. Từ tháng 5 đến tháng 9/2026, trước khi giải pháp mới được áp dụng, chỉ khoảng 4,5 trên 100.000 ảnh được duyệt bị loại vì lỗi này. Với tỉ lệ đó, một bộ lọc chỉ báo nhầm (false alarm) 1% số ảnh tốt, nghe có vẻ rất tốt, vẫn sẽ tạo ra <strong>hơn 200 lần báo nhầm cho mỗi lỗi thật</strong>. Vì vậy, thước đo đầu tiên chúng tôi nhìn là <em>tỉ lệ báo nhầm trên ảnh tốt</em>, rồi mới đến số lỗi bắt được.</p>
<h2 id="s3">Vì sao bài toán này khó</h2>
<p><strong>1. Lỗi quá nhỏ so với bức ảnh.</strong> Một đường kẻ rộng 1–3 pixel trên ảnh 5.000 pixel chỉ còn chưa tới 0,15 pixel sau khi resize về 224×224, kích thước đầu vào phổ biến của các backbone. Phần lớn độ tương phản của nó bị "trung bình hoá" mất.</p>
<figure><img alt="Đường kẻ mảnh biến mất khi resize" src="/blog/img/duong-ke-2-pixel/fig_resolution_loss.png" /><figcaption>Hình 2. (a) Một ảnh lỗi thật: đường sáng 1–2 px ở mép trên rõ ràng ở độ phân giải gốc, nhưng gần như biến mất sau khi resize toàn ảnh về 224×224. (b) Trên 48 ảnh lỗi thật, sau khi resize về 224 px, độ tương phản ở mép chỉ còn trung vị 31% so với ban đầu. Ở 1024 px con số này là 97%. Nguồn: ảnh do contributor gửi duyệt tại PIXTA; số liệu từ tập đánh giá nội bộ.</figcaption></figure>
<p><strong>2. Gần như không có dữ liệu dương.</strong> Toàn bộ tập validation và test của chúng tôi có gần 40.000 ảnh, nhưng chỉ <strong>84 ảnh mắc lỗi rõ ràng</strong>. Tỉ lệ này đã cao hơn thực tế nhiều, vì tập đánh giá được lấy mẫu dồn về phía ảnh bị loại: gần một nửa là ảnh bị loại, so với khoảng 4% trên production. Fine-tune một mạng sâu trên 84 ví dụ thì model gần như chắc chắn sẽ học thuộc lòng. Hơn nữa, 84 ảnh này cần được giữ lại để <em>đo lường</em>, không thể dùng hết để huấn luyện.</p>
<p><strong>3. Nhãn không đáng tin ở cả hai phía.</strong> Khi nhờ reviewer xem lại 148 ảnh mà một detector cũ báo lỗi nhưng nhãn ghi "đạt", chúng tôi phát hiện <strong>33 ảnh (22%) thực ra có lỗi thật</strong>. Nghĩa là một phần "báo nhầm" của detector cũ là lỗi của nhãn, không phải của model. Phía ngược lại cũng vậy: về sau, khi xem lại 7 ảnh "lỗi" mà model mới bỏ sót, reviewer kết luận 4 ảnh thực ra là ảnh đạt. Ngoài ra, có những đường kẻ mảnh, mờ mà chính reviewer cũng không thống nhất được nên loại hay không.</p>
<figure><img alt="Lỗi thật và ảnh đạt trông gần giống nhau" src="/blog/img/duong-ke-2-pixel/ex_real_vs_false_alarm.png" /><figcaption>Hình 3. Bên trái: lỗi thật, một dải trắng 4 px dọc mép dưới. Bên phải: ảnh được reviewer xác nhận là đạt, nhưng cột pixel ngoài cùng ở mép phải tối hơn phần bên trong khoảng 40 mức sáng. Với một thuật toán, cả hai đều là "mép khác bên trong". Ranh giới giữa hai trường hợp là quy định duyệt ảnh, không phải một con số tương phản. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA, được cắt và phóng to để minh hoạ.</figcaption></figure>
<h2 id="s4">Giải pháp đang chạy và vấn đề của nó</h2>
<p>Giải pháp production lúc đó đúng như phản xạ ở trên: một <strong>image classifier dựa trên DINOv3</strong>, fine-tune bằng LoRA, nhìn ảnh qua 5 view đã resize.</p>
<p>Đó là một thiết kế hợp lý cho rất nhiều bài toán. Nhưng với lỗi viền, nó có hai điểm bất lợi mang tính bản chất:</p>
<ul>
<li><strong>Model được huấn luyện để hiểu nội dung.</strong> Trong khi đó, lỗi viền không liên quan gì đến việc ảnh chụp con mèo hay toà nhà.</li>
<li><strong>Độ phân giải đầu vào bị cố định bởi pre-training.</strong> Tín hiệu chỉ nằm trong 2 hàng pixel thì đã bị pha loãng trước khi model kịp nhìn thấy.</li>
</ul>
<p>Hệ quả là trên tập đánh giá, module này <strong>báo nhầm 1,30% số ảnh tốt</strong>, tức hơn 200 lần báo nhầm cho mỗi lỗi thật ở tỉ lệ lỗi thực tế. Trên production, lỗi viền trở thành lý do loại ảnh phổ biến nhất của hệ thống, dù bản thân lỗi này cực kỳ hiếm.</p>
<h2 id="s5">Ý tưởng chính: chỉ đọc viền</h2>
<p>Thay vì hỏi <em>"làm sao để model to nhìn rõ hơn?"</em>, chúng tôi đặt lại câu hỏi:</p>
<blockquote>
<p>Lỗi viền là một <strong>tín hiệu cục bộ</strong>, nằm trong vài hàng pixel ngoài cùng và <strong>không phụ thuộc vào nội dung ảnh</strong>. Vậy tại sao phải nhìn nội dung?</p>
</blockquote>
<p>Từ quan sát đó, thiết kế của detector, mà chúng tôi gọi là <strong>EdgeGBM</strong>, gồm hai nhánh chạy song song:</p>
<figure><img alt="Hai nhánh của EdgeGBM" src="/blog/img/duong-ke-2-pixel/ex_pipeline.png" /><figcaption>Hình 4. Hai nhánh của EdgeGBM, minh hoạ trên hai ảnh lỗi thật. Nhánh 1: ảnh có dải trắng 5 px ở mép trên; trong 4 dải viền, chỉ dải "Trên" có hàng trắng sát mép, và đó cũng là cạnh duy nhất có điểm vượt ngưỡng. Nhánh 2: ảnh bị xoay 1,2° rồi đặt trên nền trắng, thỏa cả ba điều kiện hình học. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA, được cắt và phóng to để minh hoạ.</figcaption></figure>
<p><strong>Nhánh 1, đọc viền</strong>, xử lý phần lớn các lỗi: đường kẻ, dải màu, khung. Với mỗi cạnh, nhánh này chỉ cắt 16 hàng pixel sát mép, tóm tắt chúng bằng 126 con số, rồi một model gradient boosting chấm cho cạnh đó một điểm từ 0 đến 1. Điểm của cả ảnh là điểm của cạnh "tệ" nhất. Trong ví dụ ở Hình 4, cạnh trên có dải trắng nên được 1,00, còn ba cạnh kia đều dưới 0,1.</p>
<p><strong>Nhánh 2, luật hình học</strong>, dành riêng cho một kiểu lỗi mà nhánh 1 không thấy rõ: ảnh bị xoay vài độ rồi đặt lên nền trắng hoặc đen. Nhánh này không học gì cả, chỉ đo góc xoay và mức lấp đầy (chi tiết ở phần sau).</p>
<p>Ảnh bị báo lỗi nếu <strong>một trong hai nhánh</strong> báo lỗi.</p>
<p>Phần còn lại của bài là bốn quyết định thiết kế đã biến ý tưởng đơn giản này thành một giải pháp dùng được.</p>
<h2 id="s6">Bốn quyết định thiết kế</h2>
<h3>1. Biểu diễn: 126 con số cho mỗi cạnh</h3>
<p>Với mỗi cạnh, chúng tôi cắt ra một dải 16 hàng pixel, <strong>lấy hai lần</strong>: một lần ở độ phân giải gốc (đường kẻ 1–3 px sống sót nguyên vẹn) và một lần trên thumbnail 1024 px (dải 5–12 px dễ so với vùng xung quanh hơn). Ngoài ra còn một "profile độ sâu" đi vào trong ảnh tới 30% kích thước, để nhận ra các dải viền dày.</p>
<p>Từ các dải đó, chúng tôi tính những thống kê mà một người làm xử lý ảnh sẽ nghĩ tới đầu tiên:</p>
<ul>
<li>độ chênh sáng giữa 1–2 hàng ngoài cùng và các hàng bên trong;</li>
<li><strong>độ "gãy"</strong>: bước nhảy ở mép có lớn hơn mọi bước nhảy sâu hơn trong dải hay không;</li>
<li>độ nhám của vùng bên trong, chênh lệch màu, số hàng "phẳng" liên tiếp tính từ mép.</li>
</ul>
<p>Hai thủ thuật nhỏ nhưng quan trọng:</p>
<ul>
<li><strong>Đặc trưng tương đối.</strong> Mỗi thống kê được trừ đi trung vị của ba cạnh còn lại. Phần lớn ảnh sạch ở hầu hết các cạnh, nên một cạnh "khác ba cạnh kia" là tín hiệu mạnh.</li>
<li><strong>Đặc trưng cục bộ.</strong> Đây là giá trị lớn nhất trên một cửa sổ bằng 5% chiều dài cạnh, giúp bắt những lỗi chỉ chiếm một đoạn cạnh.</li>
</ul>
<p>Mỗi thống kê chỉ phụ thuộc tối đa 16 hàng pixel, nên chi phí tính toán gần như không tăng theo kích thước ảnh. Phần tính đặc trưng chỉ mất khoảng <strong>25 ms</strong>. Thời gian còn lại chủ yếu là giải mã JPEG.</p>
<h3>2. Không có dữ liệu thật? Tự tạo ra lỗi</h3>
<p>Đây là phần chúng tôi thấy "đáng tiền" nhất. Lỗi viền là một họ hình dạng rất hẹp: <strong>đường kẻ</strong>, <strong>dải</strong>, hoặc <strong>hình nêm</strong> ở góc, với độ dày và màu sắc khác nhau. Vì thế chúng tôi viết một bộ sinh lỗi có tham số rõ ràng:</p>
<ul>
<li><em>đường kẻ</em> rộng 0,8–3,5 px, <em>dải</em> rộng 2–300 px, <em>hình nêm</em> dày tối đa 3–60 px và thu nhỏ dần từ một góc;</li>
<li>màu đen, trắng, lệch sáng ±10–45 mức so với vùng ngay bên trong, hoặc màu ngẫu nhiên;</li>
<li>đôi khi chỉ phủ 20–70% chiều dài cạnh, có pha trộn và nhiễu.</li>
</ul>
<p>Bộ sinh lỗi được áp lên khoảng <strong>3.450 ảnh sạch</strong>, tạo ra hơn <strong>41.000 cạnh</strong>, trong đó khoảng 16.000 cạnh có lỗi.</p>
<figure><img alt="Ví dụ lỗi giả lập" src="/blog/img/duong-ke-2-pixel/fig_synthetic.png" /><figcaption>Hình 5. Các loại lỗi giả lập được chèn vào mép trên của cùng một ảnh sạch. Đường đứt đỏ đánh dấu giới hạn 16 hàng mà model đọc. Đường kẻ mảnh và dải lệch sáng nhẹ được cố tình làm khó nhìn. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA; lỗi được chèn bằng bộ sinh lỗi của chúng tôi.</figcaption></figure>
<p>Lợi ích rất rõ: dữ liệu dương <strong>không giới hạn</strong>, vị trí và độ dày của lỗi <strong>biết chính xác</strong>, và <strong>84 ảnh lỗi thật được giữ nguyên để đánh giá</strong>. Không có ảnh lỗi thật nào bị "đốt" vào việc huấn luyện classifier.</p>
<h3>3. Lỗi giả lập không giống hệt lỗi thật, nên cân lại trọng số</h3>
<p>Dữ liệu giả lập luôn có khoảng cách với thực tế. Để đo khoảng cách này, chúng tôi huấn luyện một classifier phụ phân biệt 135 cạnh lỗi thật với 4.000 cạnh lỗi giả lập. Classifier đó đạt AUC 0,945, tức là hai nhóm <em>khá dễ phân biệt</em>. Lỗi thật thường tương phản mạnh hơn nhiều: khoảng cách màu giữa mép và vùng trong có trung vị 59 ở lỗi thật, so với 18 ở lỗi giả lập.</p>
<p>Nếu coi mọi lỗi giả lập ngang nhau, model sẽ dành công sức cho những mẫu dễ nhưng phi thực tế. Cách xử lý của chúng tôi là dùng chính classifier phụ đó để <strong>chấm mức độ "giống thật"</strong> của từng mẫu giả lập, rồi tăng trọng số cho mẫu giống thật và giảm trọng số cho mẫu không giống.</p>
<p>Điểm hay của cách này là lỗi thật vẫn ảnh hưởng đến quá trình huấn luyện, nhưng chỉ gián tiếp qua trọng số chứ không trực tiếp làm dữ liệu train. 135 cạnh lỗi thật này cũng được lấy từ các đợt dữ liệu khác, không phải tập đánh giá, nên 84 ảnh lỗi dùng để đo kết quả vẫn được giữ riêng.</p>
<h3>4. Học từ chính những lần báo nhầm</h3>
<p>Phiên bản đầu của model, chỉ học từ lỗi giả lập, vẫn gắn cờ nhầm một số ảnh tốt. Chúng tôi đưa các ảnh bị gắn cờ cho reviewer kiểm tra lại, và họ xác nhận <strong>218 ảnh thực ra không có lỗi</strong>. Phần lớn là các "viền tự nhiên": vân gỗ, nền giấy, bầu trời tối dần về mép. Đây đúng là loại ảnh âm mà bộ sinh lỗi không tạo ra được, nên chúng tôi đưa chúng vào huấn luyện với trọng số cao.</p>
<p>Cái bẫy ở đây là các ảnh này nằm trong chính tập đánh giá. Nếu không cẩn thận, model sẽ được chấm điểm trên ảnh nó đã thấy, và ngưỡng chọn ra sẽ đẹp một cách giả tạo. Chúng tôi xử lý bằng <strong>cross-fitting</strong>: chia tập thành 5 phần, nhóm theo lô upload để ảnh cùng lô không bị tách ra hai phía, và mỗi ảnh chỉ được chấm bởi model <em>không</em> huấn luyện trên phần chứa nó. Ngưỡng được chọn trên các điểm "chưa thấy" này. Khi chọn ngưỡng trên tập validation rồi áp sang tập test, tỉ lệ báo nhầm gần như giữ nguyên (ví dụ 0,50% trên validation thành 0,51% trên test).</p>
<h3>Một mảnh ghép nhỏ: luật hình học</h3>
<p>Khi một ảnh bị xoay vài độ rồi đặt lên nền trắng, bốn góc sẽ lộ ra bốn tam giác nền. Mỗi tam giác dày vài chục pixel ở một đầu và mỏng dần về 0 ở đầu kia, nên nhìn từ 16 hàng ngoài cùng, phần lớn chiều dài cạnh trông vẫn "bình thường". Thay vì ép model học kiểu lỗi này, chúng tôi viết một luật hình học chạy trên bản thu nhỏ 640 px (nhánh 2 ở Hình 4):</p>
<ol>
<li>Tìm <strong>nền đệm</strong>: các vùng gần như trắng tuyệt đối (hoặc đen tuyệt đối) nối liền với mép ảnh.</li>
<li>Phần còn lại là <strong>nội dung</strong>. Khớp một <strong>hình chữ nhật xoay</strong> nhỏ nhất bao quanh nội dung.</li>
<li>Báo lỗi khi cả ba điều kiện cùng đúng:</li>
<li>nội dung bị xoay từ 0,5° đến 45°;</li>
<li>nội dung lấp đầy ít nhất 90% hình chữ nhật đó, tức là nó đúng là một bức ảnh chữ nhật bị xoay, không phải một vật có hình dạng bất kỳ;</li>
<li>nội dung chạm gần sát cả bốn mép ảnh (lề dưới 2%).</li>
</ol>
<p>Điều kiện cuối cùng để tránh báo nhầm ảnh sản phẩm chụp trên phông trắng. Ở những ảnh đó nền trắng cũng nối với mép, nhưng vật thể nằm giữa với lề rộng, nên luật bỏ qua.</p>
<figure><img alt="Luật hình học: hai ảnh bị bắt và một ảnh được bỏ qua" src="/blog/img/duong-ke-2-pixel/ex_layout_rule.png" /><figcaption>Hình 6. Luật hình học trên ba ảnh. Vùng tô cam là nền đệm, khung đỏ là hình chữ nhật xoay khớp với nội dung. Trái và giữa: hai ảnh bị xoay rồi đặt trên nền trắng, thỏa cả ba điều kiện nên bị báo lỗi. Phải: ảnh sản phẩm trên phông trắng (ảnh đạt). Góc đo được tình cờ vẫn nằm trong khoảng 0,5–45°, nhưng chiếc ô chỉ lấp đầy 69% khung và lề rộng 17,8% (khung đen), nên luật bỏ qua. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA.</figcaption></figure>
<p>Trên tập đánh giá, luật này không báo nhầm ảnh nào trong hơn 20.000 ảnh tốt và bắt đủ 4/4 lỗi ảnh xoay đã biết. Cần nói rõ là các ngưỡng được chỉnh dựa trên 3 trong 4 ảnh đó, nên con số 4/4 chưa phải một phép đo độc lập.</p>
<p>Không phải mọi thứ đều cần học máy. Đôi khi 20 dòng hình học là đủ.</p>
<h2 id="s7">Kết quả</h2>
<h3>Trên tập đánh giá</h3>
<p>Tập đánh giá gồm <strong>20.367 ảnh tốt</strong> và <strong>84 ảnh lỗi rõ ràng</strong>, theo nhãn đã được làm sạch một lần trước khi thử nghiệm.</p>
<div class="scroll"><table>
<thead>
<tr>
<th></th>
<th>Báo nhầm trên ảnh tốt</th>
<th>Lỗi bắt được</th>
</tr>
</thead>
<tbody>
<tr>
<td>Hệ thống production (DINOv3 + LoRA)</td>
<td>265 ảnh (<strong>1,30%</strong>)</td>
<td>79/84</td>
</tr>
<tr>
<td><strong>EdgeGBM</strong> (mức mặc định)</td>
<td>48 ảnh (<strong>0,24%</strong>)</td>
<td>77/84</td>
</tr>
</tbody>
</table></div>
<p>Số lần báo nhầm giảm <strong>5,5 lần</strong>, đổi lại theo nhãn ban đầu EdgeGBM bỏ sót 7 ảnh, nhiều hơn giải pháp cũ 2 ảnh. Khi gửi lại cả 7 ảnh này cho reviewer đánh giá lại nhãn, chỉ <strong>3 ảnh thực sự cần loại</strong>; 4 ảnh còn lại được chấp nhận là ảnh đạt. Nghĩa là trên thực tế EdgeGBM chỉ bỏ sót 3 lỗi. Để so sánh công bằng với hệ thống cũ (các ảnh nó bỏ sót không được review lại), các bảng và biểu đồ trong bài vẫn dùng nhãn ban đầu.</p>
<p>Bảng trên chưa phải là so sánh thú vị nhất. Thú vị hơn là đặt các phương pháp <strong>ở cùng số lần báo nhầm</strong>:</p>
<figure><img alt="Recall theo tỉ lệ báo nhầm" src="/blog/img/duong-ke-2-pixel/fig_recall_fpr.png" /><figcaption>Hình 7. Tỉ lệ lỗi bắt được theo tỉ lệ báo nhầm (trục log). Ngôi sao là điểm vận hành thực tế của giải pháp cũ trên production. Nguồn số liệu: tập đánh giá nội bộ của PIXTA.</figcaption></figure>
<p>Ở mức 48 lần báo nhầm, module DINOv3 chỉ bắt được <strong>tối đa 38 trên 84 lỗi</strong>. EdgeGBM bắt được <strong>74</strong>, và <strong>77</strong> khi có thêm luật hình học. Ngưỡng của DINOv3 trong phép so sánh này còn được chọn trực tiếp trên tập đánh giá, tức là đã ưu ái cho DINOv3.</p>
<p>Một chi tiết đáng chú ý: <strong>AUC của tất cả các model gần như bằng nhau (0,978–0,989)</strong>. Nếu chỉ nhìn AUC, ta sẽ kết luận các model tương đương. Khác biệt chỉ lộ ra ở vùng báo nhầm thấp, và đó lại là vùng duy nhất có ý nghĩa vận hành. Đây là một bài học riêng: <strong>với sự kiện hiếm, đừng chọn model bằng AUC</strong>.</p>
<h3>Còn Gemini thì sao?</h3>
<p>Chúng tôi cũng thử hỏi thẳng Gemini "ảnh này có lỗi viền không?" với nhiều cách đặt prompt. Ở cùng mức báo nhầm 0,24%, EdgeGBM vẫn bắt được nhiều lỗi hơn cách tốt nhất của Gemini, vốn cần tới 3 lần gọi API cho mỗi ảnh. Muốn bắt nhiều hơn, Gemini phải chấp nhận báo nhầm gấp 5 lần. Nguyên nhân vẫn là câu chuyện cũ: ảnh bị thu nhỏ trước khi model kịp nhìn thấy đường kẻ.</p>
<figure><img alt="EdgeGBM so với Gemini" src="/blog/img/duong-ke-2-pixel/ex_gemini.png" /><figcaption>Hình 8. Lỗi bắt được và tỉ lệ báo nhầm của EdgeGBM và các cách dùng Gemini, đo trên một tập thử riêng gồm 138 ảnh lỗi thật và khoảng 1.500 ảnh bình thường từ production. Nguồn số liệu: thử nghiệm nội bộ của PIXTA.</figcaption></figure>
<h3>Trên lưu lượng production thực tế</h3>
<p>Tập đánh giá không hoàn toàn độc lập, vì ảnh báo nhầm của nó đã được dùng làm dữ liệu huấn luyện, dù có cross-fitting. Để kiểm tra trên dữ liệu hoàn toàn mới, chúng tôi lấy mẫu <strong>2.000 ảnh</strong> từ hai ngày lưu lượng thực tế.</p>
<p>Trong 994 ảnh của mẫu đã được reviewer duyệt "đạt", EdgeGBM <strong>không báo nhầm ảnh nào</strong>, trong khi giải pháp cũ báo nhầm 71 ảnh.</p>
<p>Với một hệ thống duyệt ảnh, hệ quả quan trọng nhất nằm ở <strong>tỉ lệ tự động duyệt</strong>. Trong hai ngày đó, lỗi viền là lý do loại ảnh phổ biến nhất của máy, và hệ thống chỉ tự động duyệt được khoảng 65% số ảnh. Thay module cũ bằng EdgeGBM giúp tỉ lệ này <strong>tăng thêm hơn 10%, lên trên 75%</strong>: cứ 100 ảnh gửi lên, reviewer bớt phải xem tay hơn 10 ảnh.</p>
<h3>Chi phí</h3>
<p>Mỗi ảnh mất <strong>0,3–0,5 giây trên CPU</strong>, phần lớn là giải mã JPEG. Không cần GPU. Thêm vào đó, mỗi quyết định đều giải thích được: có thể chỉ ra cạnh nào, thống kê nào khiến ảnh bị báo lỗi.</p>
<h2 id="s8">Những gì không hiệu quả</h2>
<p>Phần này thường bị lược bỏ trong các bài viết, nhưng chúng tôi thấy nó hữu ích không kém:</p>
<ul>
<li><strong>Thêm thật nhiều ảnh "tốt" làm dữ liệu âm không giúp gì, có lúc còn làm model tệ đi.</strong> Lý do có thể là trong đống ảnh gắn nhãn "tốt" vẫn lẫn lỗi thật (nhớ con số 22% ở trên). Ảnh âm <em>đã được xác nhận</em> có giá trị hơn rất nhiều so với ảnh âm <em>được cho là đúng</em>.</li>
<li><strong>Lọc báo nhầm bằng một ngưỡng tương phản đơn giản không được.</strong> Ngưỡng loại bỏ được các viền tự nhiên mờ, nhưng cũng loại luôn 1/4 số lỗi thật (những đường kẻ mảnh chỉ phủ một đoạn cạnh).</li>
<li><strong>Ba lỗi còn sót, và vì sao chúng tôi dừng ở đây.</strong> Sau khi reviewer đánh giá lại, EdgeGBM chỉ còn bỏ sót 3 lỗi thật. Một ảnh có điểm chỉ thấp hơn ngưỡng 0,0002. Hai ảnh còn lại phá vỡ giả định của thiết kế: một thanh đen nằm lùi vào trong thay vì sát mép, và một dải đen dày chỉ chiếm một góc. Điểm của hai ảnh này dưới 0,1; muốn bắt được chúng, ngưỡng phải hạ thấp đến mức báo nhầm thêm hàng nghìn ảnh tốt. Mục tiêu của đợt cải tiến này ngay từ đầu là giảm báo nhầm trong khi giữ recall tương đương giải pháp cũ. Mục tiêu đó đã đạt. Hạ ngưỡng để bắt thêm ba ảnh này sẽ kéo số báo nhầm tăng trở lại, trong khi giảm báo nhầm chính là lý do chúng tôi làm lại giải pháp này. Vì vậy, chúng tôi chấp nhận ba trường hợp này.</li>
</ul>
<figure><img alt="Ba lỗi thật EdgeGBM bỏ sót" src="/blog/img/duong-ke-2-pixel/ex_misses.png" /><figcaption>Hình 9. Ba lỗi thật mà EdgeGBM bỏ sót ở mức mặc định, đã được reviewer xác nhận khi đánh giá lại. Trái: thanh đen nằm lùi vào trong khoảng 45 px, phía ngoài vẫn là nội dung ảnh, nên mép ảnh không có "bước nhảy" nào. Giữa: dải xám 7 px trên một ảnh nhỏ (1.170 px); điểm của ảnh này chỉ thấp hơn ngưỡng 0,0002. Phải: dải đen dày khoảng 55 px nhưng chỉ ở góc trên bên phải, nghiêng như hình nêm. Nguồn ảnh: ảnh do contributor gửi duyệt tại PIXTA, được cắt và phóng to để minh hoạ.</figcaption></figure>
<h2 id="s9">Bài học: khi nào nên thử ML truyền thống?</h2>
<p>Nhìn lại, chúng tôi rút ra một checklist đơn giản. Nếu bài toán của bạn có nhiều điểm sau, hãy thử một baseline "cổ điển" trước khi kéo foundation model ra:</p>
<ol>
<li><strong>Tín hiệu nằm ở đâu?</strong> Nếu nó cục bộ, có thể mô tả bằng vài thống kê và không phụ thuộc vào nội dung, thì model hiểu nội dung là sai công cụ.</li>
<li><strong>Bước tiền xử lý có giết tín hiệu không?</strong> Resize, crop, nén: hãy đo xem tín hiệu còn lại bao nhiêu <em>trước khi</em> model nhìn thấy nó. Trong bài toán này, <strong>resize mới là thứ quyết định model có thấy lỗi hay không, không phải bản thân model</strong>.</li>
<li><strong>Có tự tạo được dữ liệu dương không?</strong> Nếu lỗi thuộc một họ hình dạng hẹp, viết một bộ sinh lỗi thường rẻ hơn nhiều so với thu thập và gán nhãn, và giúp giữ dữ liệu thật cho việc đánh giá.</li>
<li><strong>Nhãn có đáng tin không?</strong> Hãy kiểm tra lại cả các mẫu "báo nhầm" lẫn "bỏ sót" trước khi kết luận model sai. Trong bài toán này, 22% số "báo nhầm" và 4/7 số "bỏ sót" hoá ra là lỗi của nhãn.</li>
<li><strong>Chi phí vận hành và khả năng giải thích có quan trọng không?</strong> Một mô hình chạy CPU trong vài trăm mili-giây và giải thích được từng quyết định là lợi thế lớn khi đưa vào production.</li>
</ol>
<p>Điều này không có nghĩa foundation model hết vai trò. Chỉ là mỗi công cụ cần được đặt đúng chỗ của nó.</p>
<h2 id="s10">Kết</h2>
<p>Trong thời đại mà gần như mọi bài toán đều có thể "ném" cho một model lớn, kỹ năng đáng giá nhất có lẽ vẫn là kỹ năng cũ: <strong>nhìn kỹ dữ liệu, hiểu tín hiệu nằm ở đâu, rồi chọn công cụ vừa đủ</strong>. Ở bài toán này, 126 con số tính từ 16 hàng pixel và một ensemble cây quyết định nhỏ đã làm tốt hơn cả một backbone hiện đại lẫn Gemini, chỉ cần CPU để chạy, và giúp tỉ lệ tự động duyệt tăng thêm hơn 10%.</p>
<p>Đôi khi, để thấy được một đường kẻ 2 pixel, bạn không cần một model to hơn. Bạn chỉ cần biết nhìn vào đâu.</p>
<p class="data-note">Số liệu lấy từ tập đánh giá nội bộ và một mẫu 2.000 ảnh production.</p>
