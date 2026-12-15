---
title: "Recall 93,75% là con số ảo: vì sao chúng tôi dựng lại bộ phát hiện khuôn mặt"
description: "Hệ thống duyệt tự động của một sàn nội dung stock báo recall 93,75% khi đếm khuôn mặt, nhưng con số đó được pha loãng bởi hiện tượng pareidolia và một model khác âm thầm bù. Phần 1: hệ thống, mục tiêu, dữ liệu validation và độ tin cậy của nhãn."
date: 2026-12-15
lang: vi
translationKey: face-count-1-fake-recall
tags: [computer-vision, content-moderation]
---
<nav class="toc" aria-label="Mục lục"><a href="#s1">Con số đẹp đến đáng ngờ</a><a href="#s2">Vì sao phải đếm mặt</a><a href="#s3">Hệ thống lúc đó</a><a href="#s4">Recall cao nhưng ảo</a><a href="#s5">Mục tiêu</a><a href="#s6">Dữ liệu validation</a><a href="#s7">Nhãn đáng tin đến đâu</a><a href="#s8">Kết</a></nav>
<aside class="series"><b>Loạt bài · Đếm khuôn mặt để duyệt model release · Phần 1/4</b><ol><li class="cur">Recall 93,75% là con số ảo <span>(bạn đang đọc)</span></li><li><a href="/blog/tu-du-lieu-den-ham-loss/">Từ dữ liệu đến hàm loss</a></li><li><a href="/blog/hai-nhanh-hai-nguong/">Hai nhánh, hai ngưỡng</a></li><li><a href="/blog/cham-tran-anh-va-nguoi/">Đếm người thay vì đếm mặt</a></li></ol></aside>
<h2 id="s1">Một con số đẹp đến đáng ngờ</h2>
<p>Hệ thống duyệt tự động của chúng tôi báo <strong>recall 93,75%</strong> trên lỗi đếm khuôn mặt vượt số người mẫu được phép. Một con số như vậy dễ khiến người ta nghĩ bài toán đã xong. Chúng tôi mất một thời gian để hiểu vì sao nó không phản ánh năng lực thật của bộ phát hiện khuôn mặt, và đó là lý do loạt bài này tồn tại.</p>
<p>Loạt bài gồm bốn phần, kể lại quá trình cải thiện hệ thống đếm khuôn mặt cho video (cùng một bước mở rộng sang đếm người) ở một sàn nội dung stock. Phần này chưa có mô hình mới nào. Nó trả lời ba câu hỏi đứng trước mọi cải tiến: hệ thống đang làm gì, con số hiện tại thật ra đo cái gì, và dữ liệu dùng để đo đáng tin đến đâu.</p>
<h2 id="s2">Vì sao phải đếm khuôn mặt</h2>
<p>Số model release không phải một ràng buộc kỹ thuật tùy ý. Mỗi người nhận diện được trong một đoạn video phải có giấy phép (model release) cho phép sàn phân phối và bán lại nội dung. Số giấy phép nộp kèm item gọi là <em>mrc</em> (model release count), và việc kiểm tra "số người trong video có vượt mrc không" là chốt kỹ thuật duy nhất bảo đảm điều đó. Mã nội bộ của lỗi này là NG15.</p>
<p>Hai kiểu lỗi đều có giá thật:</p>
<ul>
<li><strong>Bỏ sót mặt thật, lọt vi phạm.</strong> Item vượt mrc không bị chặn, người xuất hiện chưa có giấy phép vẫn được phân phối và bán lại. Đây là rủi ro pháp lý và hợp đồng cho nền tảng.</li>
<li><strong>Nhận nhầm, chặn oan.</strong> Tượng, tranh, hoa văn, đồ vật bị nhận thành mặt người, và item hợp lệ bị trả lại. Chi phí là doanh thu mất đi và niềm tin của contributor.</li>
</ul>
<h2 id="s3">Hệ thống lúc đó chạy thế nào</h2>
<p>Mỗi video được lấy mẫu thành nhiều frame, và mỗi item đi qua các bước sau:</p>
<ol>
<li><strong>Cổng 1 (DinoV3):</strong> có người ở ít nhất một frame không? Nếu không, item được duyệt sớm.</li>
<li><strong>Phát hiện khuôn mặt (YOLOv7-face):</strong> chạy hai lượt, lát 640 px và cả khung 3840 px, rồi gộp bằng NMS với IoU 0,5.</li>
<li><strong>Cổng 2 (Detic):</strong> có box "người", hoặc có khuôn mặt với độ tin cậy từ 0,65 trở lên không? Nếu không, duyệt sớm.</li>
<li><strong>Đếm:</strong> xác định các box người không chứa khuôn mặt nào (người không lộ mặt). Nếu có không quá một người như vậy thì lấy số mặt lớn nhất trên một frame; nếu nhiều hơn một thì cộng cả họ vào số đếm.</li>
<li><strong>Quyết định:</strong> số đếm ≤ mrc thì duyệt, lớn hơn mrc thì từ chối.</li>
</ol>
<h2 id="s4">Recall cao, nhưng là recall ảo</h2>
<p>Trên tập validation của production, hệ thống này đạt recall 93,75% cho lỗi NG15, với tỉ lệ nhận nhầm 15,48%: cứ khoảng sáu item hợp lệ thì một item bị từ chối oan. Hai nguyên nhân khiến con số 93,75% đáng ngờ.</p>
<h3>Lý do 1: thấy mặt ở nơi không có mặt</h3>
<p>Detector khuôn mặt của hệ thống cũ (yolov7-w6-face, huấn luyện trên WIDER FACE) bắn nhầm rất nhiều vật giống mặt người, và với độ tin cậy cao hơn cả mặt thật ở mức trung bình. Hai bức tượng đá chưa từng xuất hiện trong huấn luyện đạt 0,87 đến 0,89. Một bức tượng vàng chạm khắc đạt 0,864. Đầu một con lợn Guinea đạt 0,744. Tất cả đều vượt xa ngưỡng từ chối 0,65.</p>
<p>Đây là pareidolia, hiện tượng mạng nơ-ron "thấy mặt" trong vật không phải mặt, và nó khớp với những gì văn liệu mô tả về shortcut learning (Geirhos và cộng sự, <em>Nature Machine Intelligence</em> 2020) và pareidolia ở model thị giác (Hamilton và cộng sự, ECCV 2024). Hệ quả cho việc đo đạc: một item bị từ chối vì một bức tượng vẫn được tính là "bắt đúng", dù model không hề nhận ra đúng bản chất.</p>
<h3>Lý do 2: một model khác âm thầm bù</h3>
<p>Hệ thống không chỉ dựa vào box khuôn mặt để đếm. Khi Detic phát hiện một người mà không box khuôn mặt nào khớp, bước đếm vẫn cộng người đó vào. Ví dụ, khi mặt của một người bị che gần hết hoặc quay nghiêng, nhánh khuôn mặt không tạo được box nào cho người đó, nhưng Detic vẫn phát hiện đúng một người ở vị trí ấy và bước đếm vẫn cộng họ vào. Item vẫn bị từ chối, và từ chối đúng. Quyết định đúng, nhưng không nhờ detector khuôn mặt.</p>
<p>Cộng hai lý do lại: 93,75% là recall của <em>cả hệ thống</em>, một phần nhờ vật giống mặt bị nhận nhầm và một phần nhờ Detic. Nó không phải năng lực của bộ phát hiện khuôn mặt, nên không thể dùng làm mốc để biết một detector mới tốt hơn bao nhiêu.</p>
<h2 id="s5">Đặt mục tiêu trước khi cải tiến</h2>
<p>Từ đó chúng tôi chốt bốn điều trước khi viết dòng code nào:</p>
<ul>
<li><strong>Mục tiêu:</strong> tăng <em>recall accept</em> thêm 8 điểm phần trăm so với hệ thống hiện tại. Recall accept là tỉ lệ item hợp lệ được duyệt đúng, tức phần bù của tỉ lệ từ chối oan. Song song, tìm một con số recall NG15 "hợp lý" làm mốc benchmark thay cho 93,75%.</li>
<li><strong>Dữ liệu đánh giá:</strong> toàn bộ validation và test của production (18.180 và 19.264 item), không phải một tập con tự chọn. Đây là bẫy chúng tôi từng gặp ở một dự án trước (xem Phần 4). Không rò rỉ: mọi nguồn hard negative và hard positive mới đều được kiểm chéo với cả hai tập trước khi huấn luyện.</li>
<li><strong>Yêu cầu hệ thống:</strong> xử lý tối thiểu 3.000 item mỗi ngày và không tăng chi phí. Vì vậy cải thiện phải nằm ở lúc huấn luyện (augmentation, dữ liệu) hoặc offline, không phải ở lượng tính toán lúc chạy.</li>
<li><strong>Tiêu chí:</strong> đo bằng recall accept và recall NG15 trên validation của production.</li>
</ul>
<p>Giá trị kỳ vọng: khoảng 11% item có thể được duyệt tự động thêm (9 điểm đến trực tiếp từ lỗi này, 2 điểm còn lại cần tháo thêm các ràng buộc chéo với những lỗi khác), cùng cách tiếp cận áp dụng được cho hệ thống duyệt ảnh, và chi phí hệ thống không tăng.</p>
<h2 id="s6">Dữ liệu validation: mặt to gấp 138 lần mặt nhỏ</h2>
<p>Tập validation của production gồm 18.180 item, 90% có độ phân giải từ 4K trở lên. Nội dung trộn lẫn ảnh dựng studio (ánh sáng có kiểm soát, phông sạch) với ảnh đời thường (ánh sáng tự nhiên, ngược sáng, thiếu sáng), trong nhà lẫn ngoài trời, từ văn phòng và gia đình tới thể thao, sự kiện, lễ hội. Chủ thể cũng đa dạng: người ở nhiều độ tuổi và tư thế xen lẫn vật thể, phong cảnh, con vật, tượng và mô hình. Chính sự đa dạng đó là lý do tập này chứa nhiều loại hard negative khác nhau.</p>
<p>Chúng tôi đo kích thước khuôn mặt trên toàn bộ tập: 114.007 box mặt trong 5.736 item có mặt. Cạnh nhỏ nhất khoảng 19 px, lớn nhất khoảng 2.625 px, tức chênh nhau khoảng 138 lần, và trung vị là 307 px.</p>
<figure class="fig"><img alt="Khoảng kích thước khuôn mặt trong tập validation, thang log" src="/blog/img/dem-mat/fig_facesize.png" /><figcaption>Hình 1. Khoảng kích thước cạnh khuôn mặt trong tập validation. Với khung 4K resize về 1280 px (hệ số 3,0), mặt nhỏ nhất co còn khoảng 6 px; ở đầu kia, mặt lớn nhất không lọt vào một lát 640 px. Hai con số ước tính này chỉ là phép chia, không phải đo trực tiếp.</figcaption></figure>
<p>Dải kích thước rộng như vậy là động cơ của thiết kế hai nhánh ở Phần 2: nhìn cả khung để giữ bố cục và mặt lớn, cắt lát để giữ độ phân giải cho mặt nhỏ.</p>
<h2 id="s7">Nhãn đáng tin đến đâu?</h2>
<p>Trước khi cải thiện model, chúng tôi hỏi một câu khó chịu hơn: nhãn dùng để chấm điểm đáng tin đến mức nào? Đối chiếu 173 item bị ghi là "sót NG15", ba vấn đề hiện ra:</p>
<ol>
<li><strong>Người review nhầm.</strong> 5 trong 173 ca (2,9%) chính người review đã gắn ghi chú "Human reject nhầm". Có video không hề có người vẫn từng bị gán nhãn vi phạm khuôn mặt.</li>
<li><strong>Nhãn chưa kịp cập nhật.</strong> 54 ca (31,2%) bị từ chối vì thiếu model release, được bổ sung giấy phép sau đó nhưng nhãn chuẩn không đổi theo: độ trễ đồng bộ giữa hệ quản lý model release và bản snapshot của tập validation. Thêm 10 ca (5,8%) là bất đồng giữa logic AI và người review.</li>
<li><strong>Nhãn không nhất quán giữa các lượt gán.</strong> Chỉ 70% đồng thuận trên bộ 2.000 footage được review chéo. Và 65% trong 275 item review gần nhất bị sửa từ NG15 thành duyệt.</li>
</ol>
<p>Điều này không riêng chúng tôi. Northcutt, Athalye và Mueller (NeurIPS 2021) tìm thấy trung bình 3,3% nhãn sai trong 10 tập test phổ biến nhất của ngành, đủ để đảo thứ hạng giữa các model khi nhãn được sửa. Với bài toán của chúng tôi, nhãn sai là một "trần" mà không kiến trúc hay lượng dữ liệu nào phá được.</p>
<p>Quy trình chuẩn của cách làm data-centric (Andrew Ng) cho bước đầu tiên là có ít nhất hai người gán nhãn độc lập, đo mức đồng thuận và thống nhất định nghĩa. Bỏ qua bước này gây ra "data cascade", tức lỗi nhãn âm thầm lan xuống và khuếch đại thành thất bại ở production (Sambasivan và cộng sự, CHI 2021). Chúng tôi không thể làm lại toàn bộ việc gán nhãn, nhưng đã dọn lại nhãn và số release bằng các bảng nguồn, và Phần 3 mô tả kết quả của việc đó.</p>
<h2 id="s8">Kết</h2>
<p>Ba điều rút ra trước khi cải tiến:</p>
<ol>
<li><strong>Biết con số đo cái gì.</strong> 93,75% là recall của cả hệ thống, một phần nhờ nhận nhầm tượng và một phần nhờ Detic. Hãy tìm một mốc đo riêng cho thành phần bạn định cải thiện.</li>
<li><strong>Đo trên toàn bộ dữ liệu production</strong>, không trên tập con tự chọn.</li>
<li><strong>Nhãn có sai số của nó.</strong> Gần 1/3 ca "sót" chỉ là nhãn chưa cập nhật.</li>
</ol>
<p class="next"><span>Phần tiếp theo</span><a href="/blog/tu-du-lieu-den-ham-loss/">Từ dữ liệu đến hàm loss →</a> Thiết kế hai nhánh, dữ liệu huấn luyện, hai quy trình mining và vì sao một hàm loss quyết định tám điểm recall.</p>
<p class="data-note">Số liệu lấy từ tập validation và test của hệ thống duyệt tự động ở một sàn nội dung stock, theo các buổi phân tích nội bộ. Ví dụ hình ảnh không được đưa vào bài.</p>
