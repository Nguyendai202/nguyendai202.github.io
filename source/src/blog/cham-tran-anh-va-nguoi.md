---
title: "Đếm người thay vì đếm mặt: person re-ID cho video"
description: "Luật lấy số mặt lớn nhất trên một frame không thể đếm ra hai người chưa bao giờ xuất hiện chung khung hình. Phần cuối của loạt bài: dùng person re-ID, kết hợp embedding với đặc trưng màu, để đếm người thay vì đếm mặt, với kết quả khiêm tốn nhưng trung thực."
date: 2026-12-15
lang: vi
translationKey: face-count-4-ceiling
tags: [computer-vision, content-moderation, person-reid]
---
<nav class="toc" aria-label="Mục lục"><a href="#s1">Một lỗ hổng cấu trúc</a><a href="#s2">Đếm người, không chỉ đếm mặt</a><a href="#s3">Bài học cả loạt</a><a href="#s4">Kết</a></nav>
<aside class="series"><b>Loạt bài · Đếm khuôn mặt để duyệt model release · Phần 4/4</b><ol><li><a href="/blog/recall-ao-face-detector/">Recall 93,75% là con số ảo</a></li><li><a href="/blog/tu-du-lieu-den-ham-loss/">Từ dữ liệu đến hàm loss</a></li><li><a href="/blog/hai-nhanh-hai-nguong/">Hai nhánh, hai ngưỡng</a></li><li class="cur">Đếm người thay vì đếm mặt <span>(bạn đang đọc)</span></li></ol></aside>
<h2 id="s1">Một lỗ hổng cấu trúc</h2>
<p>Ba phần trước đi từ một con số đáng ngờ (Phần 1), tới một detector hai nhánh được huấn luyện cẩn thận (Phần 2), tới việc chọn điểm vận hành cho từng nhánh (Phần 3). Phần cuối tiếp mạch video thêm một bước: <strong>vượt qua đơn vị "khuôn mặt"</strong>. Khi hai người chưa bao giờ xuất hiện trong cùng một frame, luật "lấy số mặt lớn nhất trên một frame" không thể đếm ra hai. Lúc đó cần đếm người, không đếm mặt.</p>
<h2 id="s2">Đếm người, không chỉ đếm mặt</h2>
<p>Luật đếm của chúng tôi lấy số mặt lớn nhất trên một frame rồi so với mrc. Nó có một lỗ hổng cấu trúc: <strong>hai người không bao giờ xuất hiện trong cùng một frame sẽ không bao giờ được đếm thành hai.</strong> Hình dung một video 16 frame với mrc = 1: ở các frame đầu chỉ có người A trong khung hình, rồi A đi ra và ở các frame sau chỉ có người B. Số mặt lớn nhất ở mọi frame đều là 1, nên luật hiện tại duyệt. Nhưng video có hai người thật khác nhau, nên đáng lẽ phải từ chối.</p>
<p>Hướng giải quyết là <em>person re-identification</em>: nhận ra rằng hai crop ở hai frame khác nhau là cùng một người hay hai người.</p>
<h3>Quy mô: khoảng 13% item</h3>
<p>Không phải item nào cũng cần bước này. Chúng tôi lọc dần toàn bộ 18.180 item validation theo ba điều kiện: item có ràng buộc về số người (mrc lớn hơn 0); logic sẵn có chưa tự bắt được (số mặt lớn nhất trên một frame vẫn không vượt mrc); và mặt xuất hiện ở ít nhất hai frame khác nhau sau khi gộp.</p>
<div class="scroll"><table>
<thead>
<tr><th>Bước</th><th>Điều kiện</th><th>Còn lại</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>Toàn bộ validation</td><td>18.180</td></tr>
<tr><td>1</td><td>mrc lớn hơn 0</td><td>3.673</td></tr>
<tr><td>2</td><td>Số mặt lớn nhất mỗi frame ≤ mrc</td><td>3.432</td></tr>
<tr><td>3</td><td>Từ hai frame trở lên có mặt</td><td><strong>2.372</strong></td></tr>
</tbody>
</table></div>
<p>Điều kiện 3 có lý do: nếu mọi mặt đều nằm trong đúng một frame thì không có gì để "tách", kiểm tra theo frame đã xử lý đủ. Ví dụ, một video 6 frame với số mặt sau gộp mỗi frame là [1, 0, 0, 0, 1, 0] và mrc = 1 sẽ qua điều kiện này, vì hai frame có mặt, và cần xác minh hai mặt đó có phải cùng một người hay không. 2.372 trên 18.180 item, khoảng 13%, là quy mô cần xử lý.</p>
<h3>Thử mặt trước, người sau</h3>
<p>Chúng tôi không đi thẳng vào person re-ID mà thử re-ID khuôn mặt trước vì trực giác nó đơn giản hơn. Nó thất bại đúng vì lý do đang cố giải quyết.</p>
<ul>
<li><strong>Thử đầu tiên: face re-ID.</strong> Dùng ArcFace (qua InsightFace, gói <code>buffalo_s</code>, backbone MobileFaceNet) để tự phát hiện lại và embed khuôn mặt trong từng frame, khớp với box của model đếm mặt bằng IoU rồi gom cụm theo embedding. Vấn đề: pipeline phải <em>tự phát hiện lại và căn chỉnh mặt</em> trước khi embed, mà những ca khó nhất (mặt nhỏ, nghiêng, xa, thiếu sáng) chính là loại mặt mà detector đi kèm cũng bỏ lỡ. Tỉ lệ "embedding không khớp được" (detector miss đúng box mà model đếm mặt đã tìm ra) cao đáng kể ở các tư thế khó.</li>
<li><strong>Chuyển hướng: person re-ID.</strong> Thay vì embed khuôn mặt, chúng tôi nối box mặt với box người (từ Detic, theo độ giao nhau với ngưỡng 0,5), rồi embed nguyên <em>vùng người</em> bằng TransReID (huấn luyện trên MSMT17). Crop được đưa thẳng theo box đã biết, không cần detector hay bước căn chỉnh riêng của model embedding. Dáng người, quần áo và màu sắc vẫn nhận ra được kể cả khi mặt nhỏ, nghiêng hay mờ.</li>
</ul>
<h3>Phương án đề xuất</h3>
<p>Chỉ dùng embedding của TransReID có một điểm yếu rõ. Mỗi crop người được đưa riêng vào model để lấy một vector, và với nhiều video, cùng một người ở hai frame lại <strong>đổi dáng</strong>: quay lưng rồi quay mặt, đứng lên rồi cúi xuống, bị che một phần, ở xa rồi lại gần. Embedding chỉ dựa trên hình dáng và kết cấu của crop khi đó có thể lệch nhau nhiều, nên hai crop của cùng một người bị coi là hai người khác nhau và cụm bị tách nhầm.</p>
<p>Điều thường không đổi giữa các frame là <strong>màu quần áo</strong>. Vì vậy chúng tôi tự bổ sung thêm đặc trưng màu bên cạnh embedding. Đây là phần của riêng chúng tôi, không có sẵn trong pipeline re-ID thông thường: embedding lo phần dáng và kết cấu, màu lo phần ổn định khi dáng thay đổi. Phương án đề xuất ghép hai thứ đó, làm một lưới lọc rẻ và recall cao:</p>
<ul>
<li><strong>Khoảng cách:</strong> kết hợp 0,8 phần embedding và 0,2 phần tương quan màu ở vùng thân, rồi gom cụm kiểu single-linkage với ngưỡng 0,32. Mọi cặp crop có khoảng cách dưới 0,32 được nối lại; hai crop không cần giống nhau trực tiếp, chỉ cần cùng nối qua một trung gian là vào chung một cụm.</li>
<li><strong>Màu (phần tự thêm):</strong> lấy dải 20% đến 70% chiều cao của crop (bỏ đầu và chân), chuyển sang HSV, tính histogram hai chiều trên kênh màu sắc (H) và độ bão hòa (S) với 30×32 ô, chuẩn hóa, rồi so hai histogram bằng hệ số tương quan Pearson. Bỏ hẳn kênh độ sáng (V) vì ánh sáng đổi liên tục giữa các frame: nếu giữ V, cùng một chiếc áo ở góc tối và góc sáng sẽ bị tính thành hai màu.</li>
<li><strong>Kiểm chứng bằng Gemini:</strong> đây là cải tiến quan trọng nhất. Chỉ khi thuật toán tự quyết định từ chối, chúng tôi đưa ảnh đại diện của từng cụm cho Gemini để xác nhận đó có thật là những người khác nhau, hay bị tách nhầm do đổi ánh sáng và tư thế.</li>
</ul>
<p>Chúng tôi cũng thử bốn thuật toán gom cụm và bảy hướng cải tiến khác (chuyển động, ensemble, vị trí...). Phần lớn không hiệu quả, hoặc tệ hơn khi thử trên toàn bộ tập item.</p>
<h3>Kết quả thật: khiêm tốn, và ta nên nói thẳng</h3>
<p>Số liệu đo trong tập đã lọc sẵn, tức các item mà bước đầu tự cờ là từ chối, thường đẹp hơn thực tế. Tác động lên toàn bộ 18.180 item validation thật là:</p>
<div class="scroll"><table>
<thead>
<tr><th>Chỉ số, toàn hệ thống</th><th>Thay đổi</th><th>Tương ứng</th></tr>
</thead>
<tbody>
<tr><td>Recall NG15</td><td>+1,1%</td><td>thêm 29 ca bắt đúng</td></tr>
<tr><td>Recall accept</td><td>−0,03%</td><td>thêm khoảng 3 ca từ chối nhầm</td></tr>
</tbody>
</table></div>
<p>Đây là cải thiện nhỏ nhưng đáng tin: 29 ca bắt đúng thêm cho khoảng 3 ca nhầm. Điểm đáng nói là con số này được đo trên toàn bộ tập production, và nó giải thích vì sao ở Phần 1 chúng tôi đặt ra nguyên tắc đo trên toàn bộ tập thay vì trên một tập con tự chọn.</p>
<h3>Chi phí và cách triển khai</h3>
<p>Đo trên 2.357 item của tập ứng viên, chạy trên một GPU với pipeline chưa tối ưu song song:</p>
<div class="scroll"><table>
<thead>
<tr><th>Bước</th><th>Mỗi item</th><th>Ghi chú</th></tr>
</thead>
<tbody>
<tr><td>Tải frame, crop người</td><td>≈ 1,45 giây</td><td>chủ yếu I/O mạng</td></tr>
<tr><td>Embed và gom cụm</td><td>≈ 0,23 giây</td><td>batch theo item</td></tr>
<tr><td>Kiểm chứng Gemini</td><td>≈ 2 giây</td><td>chỉ ≈ 4% item (94/2.357)</td></tr>
<tr><td><strong>Tổng, item thường</strong></td><td>≈ 1,7 giây</td><td>96% item, không Gemini</td></tr>
<tr><td><strong>Tổng, item bị cờ</strong></td><td>≈ 3,7 giây</td><td>4% item, có Gemini</td></tr>
</tbody>
</table></div>
<p>Chi phí Gemini ước tính khoảng 1 đến 2 đô la cho toàn bộ 2.372 ứng viên, tương đương chạm khoảng 0,5% tổng số item của production. Về kiến trúc, việc kiểm tra điều kiện lọc nằm ở tầng orchestrator nên chỉ khoảng 13% lưu lượng chạm tới module mới. Module này tự tải và crop riêng thay vì dùng chung module crop hiện có, để tránh crop tràn cho mọi item có người.</p>
<h2 id="s3">Năm bài học của cả loạt</h2>
<ol>
<li><strong>Biết con số đo cái gì.</strong> Recall 93,75% là của cả hệ thống, một phần nhờ nhận nhầm tượng và một phần nhờ Detic (Phần 1).</li>
<li><strong>Kiểm tra nhãn trước khi cải tiến.</strong> Gần 1/3 ca "sót" chỉ là nhãn chưa cập nhật, và gần 1/5 "bắt nhầm" trên validation là lỗi dữ liệu (Phần 1 và 3).</li>
<li><strong>Dữ liệu là điều kiện cần, hàm loss mới quyết định.</strong> Cùng dữ liệu hard negative, BCE cho −1,4 điểm còn Varifocal cho +3,06 điểm (Phần 2).</li>
<li><strong>Mỗi nhánh một ngưỡng, so ở cùng ngân sách bắt nhầm.</strong> Ngưỡng chung là một thỏa hiệp tệ cho cả hai (Phần 3).</li>
<li><strong>Đo trên toàn bộ dữ liệu production.</strong> Số đo trên tập đã lọc sẵn luôn đẹp hơn thực tế, như ở person re-ID (Phần 4).</li>
</ol>
<h2 id="s4">Kết</h2>
<p>Cả loạt bài có chung một nhịp: mỗi lần một con số trông đẹp hoặc trông xấu, chúng tôi mở nó ra để xem nó thật sự đo cái gì. Recall 93,75% hóa ra là ảo. Tám điểm recall đến từ một hàm loss chứ không chỉ từ dữ liệu. Hai nhánh cần hai ngưỡng. Và luật đếm mặt có một lỗ hổng cấu trúc mà việc đếm người vá được một phần khiêm tốn nhưng đo được: thêm 29 ca bắt đúng cho khoảng 3 ca nhầm trên toàn bộ tập production.</p>
<p class="data-note">Số liệu về person re-ID lấy từ một báo cáo thử nghiệm nội bộ đo trên tập validation. Các con số về duyệt mẫu và mining lấy từ ghi chép dự án, chưa chạy lại cho loạt bài này.</p>
