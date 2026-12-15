---
title: "Từ dữ liệu đến hàm loss: tám điểm recall của bộ phát hiện khuôn mặt hai nhánh"
description: "Thêm hard negative vào dữ liệu làm recall tụt, đổi hàm loss làm nó tăng trở lại. Phần 2: thiết kế hai nhánh full và tile, dữ liệu huấn luyện, hai quy trình mining hard positive/negative, và vì sao Varifocal Loss thay BCE đem về +8,06 điểm recall accept."
date: 2026-12-15
lang: vi
translationKey: face-count-2-data-to-loss
tags: [computer-vision, object-detection, loss-functions]
---
<nav class="toc" aria-label="Mục lục"><a href="#s1">Thiết kế hai nhánh</a><a href="#s2">Dữ liệu huấn luyện</a><a href="#s3">Cấu hình train</a><a href="#s4">Lần train đầu</a><a href="#s5">Model sai ở đâu</a><a href="#s6">Hai quy trình mining</a><a href="#s7">Vòng 1: recall tụt</a><a href="#s8">Thủ phạm: BCE</a><a href="#s9">Trần còn lại</a><a href="#s10">Kết</a></nav>
<aside class="series"><b>Loạt bài · Đếm khuôn mặt để duyệt model release · Phần 2/4</b><ol><li><a href="/blog/recall-ao-face-detector/">Recall 93,75% là con số ảo</a></li><li class="cur">Từ dữ liệu đến hàm loss <span>(bạn đang đọc)</span></li><li><a href="/blog/hai-nhanh-hai-nguong/">Hai nhánh, hai ngưỡng</a></li><li><a href="/blog/cham-tran-anh-va-nguoi/">Đếm người thay vì đếm mặt</a></li></ol></aside>
<h2 id="s1">Thiết kế: hai nhánh bổ sung nhau</h2>
<p>Phần 1 kết thúc với một mốc benchmark trung thực và một dải kích thước mặt rộng gấp 138 lần. Phần này kể về điều chúng tôi làm tiếp theo, và có một đoạn mà thêm dữ liệu tốt lại làm kết quả xấu đi.</p>
<p>Hai quyết định thiết kế cốt lõi:</p>
<ol>
<li><strong>Tự huấn luyện detector khuôn mặt</strong>, thích nghi với dữ liệu production, thay vì dùng thẳng model huấn luyện trên WIDER FACE.</li>
<li><strong>Tách suy luận thành hai nhánh bổ sung nhau</strong> thay vì một model chung.</li>
</ol>
<ul>
<li><strong>Nhánh full</strong> resize cả ảnh về kích thước đầu vào của mạng và phát hiện một lần. Ưu điểm: giữ bố cục, quan hệ không gian và vật thể lớn. Nhược điểm: vật nhỏ mất chi tiết khi resize.</li>
<li><strong>Nhánh tile</strong> (theo kỹ thuật SAHI) cắt ảnh thành các lát 640×640 chồng lấn 0,2 và phát hiện từng lát. Ưu điểm: giữ độ phân giải hiệu dụng cho vật nhỏ. Nhược điểm: mất ngữ cảnh xa, box bị trùng hoặc cắt ngang.</li>
</ul>
<p>Hai nhánh chạy song song, rồi một bước gộp theo kích thước hợp nhất kết quả (chi tiết ở Phần 3). Cơ sở là bài báo SAHI (Akyon và cộng sự, ICIP 2022): cắt lát cả lúc fine-tune lẫn lúc suy luận giúp AP tăng tới 12,7–14,5% trên các tập vật nhỏ trong bài báo đó. Chúng tôi dùng nó như một giả thuyết, không như bằng chứng cho tập dữ liệu của mình.</p>
<h2 id="s2">Dữ liệu huấn luyện: hai nguồn, năm quyết định</h2>
<p>Không nguồn nào đủ một mình. Dữ liệu nội bộ (gán nhãn trên Roboflow, định dạng COCO) có sẵn hard negative như tượng, tiền, tranh và ma-nơ-canh ở 47% số ảnh. WIDER FACE (từ Roboflow Universe) thì không có ảnh hard negative nào:</p>
<div class="scroll"><table>
<thead>
<tr><th>Nguồn</th><th>Ảnh</th><th>Box mặt</th><th>Có negative</th><th>Box trung vị</th><th>Mặt/ảnh</th></tr>
</thead>
<tbody>
<tr><td>Nội bộ</td><td>2.973</td><td>4.250</td><td>47% ảnh</td><td>72,4 px</td><td>2,70</td></tr>
<tr><td>WIDER FACE</td><td>16.103</td><td>199.077</td><td>0%</td><td>15,0 px</td><td>12,36</td></tr>
</tbody>
</table></div>
<p>Dữ liệu nội bộ quá ít để tổng quát hóa tốt, nhưng nó dạy model <em>cái gì không phải mặt</em>. WIDER FACE bù khối lượng và độ đa dạng, nhưng không có hard negative nào và mặt quá nhỏ (trung vị 15 px) để nhận diện thật sự. Từ đó có năm quyết định:</p>
<ol>
<li><strong>Dùng cả hai nguồn.</strong> Nội bộ dạy "không phải mặt" (47% ảnh có negative), WIDER FACE bù volume và diversity.</li>
<li><strong>Lọc WIDER FACE ở cạnh mặt tối thiểu 40 px.</strong> Mốc 40 px nằm giữa ngưỡng nhận diện bắt đầu suy giảm (32 px) và nhu cầu giữ đủ dữ liệu hữu ích. Nó loại 65% số box nhưng chỉ mất 5,4% số ảnh.</li>
<li><strong>Oversample dữ liệu nội bộ ×5</strong> (bằng symlink), để giữ 100% độ đa dạng của WIDER FACE mà hard negative hiếm vẫn xuất hiện đủ thường.</li>
<li><strong>Chỉ cắt lát ảnh nội bộ.</strong> Ảnh nội bộ là footage 4K thật. WIDER FACE vốn đã là các crop gọn, cắt thêm vô ích.</li>
<li><strong>Chia train/validation theo ảnh gốc.</strong> Nếu các lát của cùng một ảnh rơi vào cả hai tập, recall đo được sẽ cao ảo.</li>
</ol>
<h2 id="s3">Cấu hình huấn luyện</h2>
<p>Các cấu hình dưới đây là của những vòng huấn luyện đầu, chạy bằng framework Ultralytics. Các checkpoint đang chạy ở Phần 3 là phiên bản về sau của chúng, qua nhiều vòng mining nữa.</p>
<ul>
<li><strong>Màu sắc (HSV):</strong> mạnh hơn mặc định, để sinh ảnh tối, lệch màu và ánh sáng thay đổi mạnh, bám điều kiện thực tế đã thấy ở Phần 1.</li>
<li><strong>Mosaic:</strong> ghép bốn ảnh có thể làm mặt quá nhỏ, tạo tỉ lệ và ngữ cảnh không tự nhiên, méo mật độ người và cắt mặt bất thường (bài YOLO5Face ghi nhận mosaic có thể làm giảm hiệu năng với ảnh nhỏ). Chúng tôi chỉ bật nhẹ (0,1) và chỉ ở các epoch cuối.</li>
<li><strong>Xoay:</strong> thêm xoay ngang và xoay dọc, chỉnh tỉ lệ để xoay ngang chiếm khoảng 85% trong batch, khớp phân bố hướng ảnh thật.</li>
<li><strong>Scale theo nhánh:</strong> nhánh tile tắt hẳn, vì mặt đã nhỏ sẵn, phóng lên thì vỡ ảnh mà thu xuống cũng vỡ. Nhánh full giữ 0,3, vì ảnh gốc đã có nhiều ảnh to.</li>
<li><strong>Khởi tạo và tối ưu:</strong> mọi lần train đều pretrain từ WIDER FACE, train toàn bộ kiến trúc (không freeze backbone), Adam với learning rate khởi tạo 1e-4, và ReduceLROnPlateau giảm một nửa learning rate nếu loss validation không giảm sau 3 epoch.</li>
<li><strong>Loss:</strong> giữ mặc định của Ultralytics gồm CIoU (box), DFL (Distribution Focal Loss) và BCE (phân loại). Điều này sẽ trở thành điểm mấu chốt ở dưới.</li>
</ul>
<h2 id="s4">Lần train đầu: mốc mới</h2>
<p>Nhánh full train ở kích thước 1920, giữ nguyên box gốc (nhãn ở tọa độ ảnh gốc, không crop). Nhánh tile train trên các lát 640×640 cắt bằng SAHI, chỉ giữ box nhãn có từ 70% diện tích nằm trong lát so với box gốc, để loại các box bị cắt cụt quá nhiều.</p>
<p>Kết quả trên validation của production: <strong>recall accept tăng 6,4 điểm</strong> so với hệ thống cũ, và <strong>recall NG15 đạt 68,66%</strong>. Con số sau thấp hơn nhiều so với 93,75% của Phần 1, nhưng đây mới là mốc trung thực, và mọi cải thiện về sau tính từ đây.</p>
<h2 id="s5">Model đang sai ở đâu?</h2>
<p>Thay vì đoán, chúng tôi xem trực tiếp lỗi. Với 200 ca bỏ sót đã xác nhận thật, có 104 ca model miss hoàn toàn (độ tin cậy bằng 0). Khớp bằng IoU tại <em>đúng vị trí mặt thật</em>, không phải "có một box nào đó trong frame". Với 394 ca bắt nhầm xác nhận thật, 239 ca (61%) rơi vào bảy nhóm hoàn toàn chưa có dữ liệu huấn luyện.</p>
<figure class="fig"><img alt="Các nhóm lỗi bỏ sót và bắt nhầm" src="/blog/img/dem-mat/fig_errors.png" /><figcaption>Hình 1. Các nhóm lỗi của lần train đầu. Trái: bỏ sót. Phải: bắt nhầm, trong đó màu cam là các nhóm chưa có dữ liệu huấn luyện và màu xám là nhóm đã có từ 275 ảnh trở lên. Một ca có thể thuộc hơn một nhóm, nên các cột không cộng lại bằng số ca.</figcaption></figure>
<p>Các nhóm bỏ sót, gồm mặt quay hẳn sang bên (chỉ thấy tai và má), mặt bị lưới, dây hoặc vật che phần lớn, mặt chỉ vài chục pixel ở góc xa, và frame xoay 90° theo metadata dù mặt vẫn chính diện. Các nhóm bắt nhầm gồm chân dung in trên tờ tiền giấy (0,73), kẹo đỏ bọc giấy bóng (0,64), nếp gấp găng tay đen (0,60) và một hình CGI mặt hề (0,79). Ba nhóm còn lại (tượng và ma-nơ-canh, cây cối, mặt động vật) đã có sẵn ít nhất 275 ảnh mỗi nhóm trong tập huấn luyện nên không cần mine thêm.</p>
<h2 id="s6">Hai quy trình mining song song</h2>
<p>Cả hai quy trình khai thác kho validation và test cũ có sẵn (hơn 50.000 footage, không rò rỉ với production), nhưng rẽ hai hướng.</p>
<h3>A. Vá lỗi bỏ sót (hard positive)</h3>
<ol>
<li>Chạy một pipeline do chúng tôi viết (với sự trợ giúp của Claude) dùng hash để lấy các frame khác nhau trong cùng một video, và CLIP để khớp ngữ nghĩa giữa nhiều video, nhằm mine ra các frame nghi là miss theo từng nhóm lỗi.</li>
<li>Chạy hệ thống hiện tại trên các frame đó, loại những frame model đã phát hiện đúng. Còn lại <strong>439 ảnh miss thật</strong>. Phân bố ước tính theo tỉ lệ nhóm (chưa phải số đếm thật): mặt nghiêng 132, bị che 102, nhỏ và xa 61, đầu nghiêng 41, frame xoay 35, tư thế lạ 30, nằm ngang 21, cận cảnh sát mặt 17.</li>
<li>Người review lần 1 loại ảnh mine sai hoặc không phù hợp.</li>
<li>Gán box tự động bằng YOLOv7 kết hợp Gemini.</li>
<li>Người review lần 2 sửa độ khít của box và xác nhận nhãn cuối.</li>
<li>Đưa vào huấn luyện cả hai nhánh.</li>
</ol>
<h3>B. Vá lỗi bắt nhầm (hard negative)</h3>
<ol>
<li>Dựa trên bảy nhóm confusor đã phân loại ở bước EDA (tranh minh họa, nếp vải, hoạ tiết đồ vật, bề mặt thức ăn, mặt nạ và robot, đá và địa hình, bọt và giọt nước).</li>
<li>Tạo một tập con mới từ validation cũ, chạy hệ thống mới và gom các vật đang bị bắt nhầm. Phân bố gần giống mẫu 394 ca, xác nhận đây là mẫu hình nhất quán chứ không phải nhiễu.</li>
<li>Kiểm tra ở cả hai bộ (validation production và tập con mới): cả hai đều bắt nhầm nhiều ở <strong>nhánh tile</strong>. Nguyên nhân: cả ảnh train lẫn ảnh suy luận của nhánh tile đều bị cắt, nên thiếu ngữ cảnh và chữ xung quanh, khiến model dễ nhầm. <strong>92% ca bắt nhầm đến từ nhánh tile.</strong></li>
<li>Đưa toàn bộ dữ liệu thu được vào nhánh tile và huấn luyện lại.</li>
</ol>
<h2 id="s7">Vòng 1: thêm hard negative, recall accept lại tụt</h2>
<p>Kết quả vòng đầu có hai nửa trái ngược. Recall NG15 tăng lên <strong>74,02%</strong> (+5,36 điểm so với lần train đầu), đúng như kỳ vọng. Nhưng <strong>recall accept giảm 1,4 điểm</strong>, nghĩa là có nhiều item hợp lệ bị từ chối oan hơn, ngược với mục đích thêm hard negative.</p>
<p>Phân tích nguyên nhân cho thấy bức tranh đã đảo ngược: lần này <strong>70% ca bắt nhầm đến từ nhánh full</strong> và chỉ 30% từ nhánh tile (so với 92% từ tile trước đó). Hard negative đã có tác động, nhưng chưa đủ mạnh. Nếu không bổ sung, tỉ lệ bắt nhầm sẽ còn tăng cao hơn khi đắp thêm dữ liệu huấn luyện mới.</p>
<h2 id="s8">Thủ phạm: BCE, và một hàm loss biết phân biệt khó dễ</h2>
<p>Nghi phạm là hàm loss phân loại. Binary cross-entropy (BCE) cho mỗi mẫu một loss theo cùng công thức, không phân biệt dễ hay khó:</p>
<p><code>BCE = −[ y·log(p) + (1−y)·log(1−p) ]</code></p>
<p>với p là xác suất model dự đoán và y là nhãn thật (0 hoặc 1). Khi negative dễ áp đảo về số lượng (hầu hết vị trí trong ảnh không phải mặt), tổng gradient của chúng vẫn lấn át số ít hard negative quan trọng. BCE cũng không quan tâm chất lượng box.</p>
<p>Varifocal Loss (VFL) là một loss có nhận biết IoU:</p>
<p><code>VFL = −q·log(p) − (1−q)·p<sup>γ</sup>·log(1−p)</code></p>
<p>với q bằng 0 cho negative và bằng IoU giữa box dự đoán và nhãn thật cho positive, còn γ là hệ số focusing. Với negative dễ (p thấp), p<sup>γ</sup> nhỏ nên loss gần như bị tắt. Với negative khó và tự tin sai (p cao), p<sup>γ</sup> gần 1 nên gradient được giữ nguyên. Với positive, VFL thưởng thêm theo độ khớp box với nhãn.</p>
<figure class="fig"><img alt="Loss của một vị trí không phải mặt theo xác suất dự đoán, BCE và Varifocal" src="/blog/img/dem-mat/fig_loss.png" /><figcaption>Hình 2. Loss của một vị trí không phải mặt theo xác suất model dự đoán "có mặt". Minh họa với γ = 2 (không phải giá trị cấu hình đã dùng). Ở p = 0,05, BCE cho 0,051 còn VFL cho 0,0001. Ở p = 0,8, BCE cho 1,61 còn VFL cho 1,03. Tỉ lệ giữa loss của negative khó và negative dễ tăng từ khoảng 31 lần (BCE) lên khoảng 8.000 lần (VFL).</figcaption></figure>
<p>Nói gọn, VFL "hạ tiếng đám đông dễ và khuếch đại đúng phần khó", kèm chuẩn hóa chất lượng box. Chúng tôi đổi BCE sang VFL và huấn luyện lại. Kết quả: <strong>recall accept tăng trở lại 3,06 điểm, recall NG15 tăng thêm từ 74,02% lên 75,68%, và bắt nhầm cũng giảm</strong>. Không có đánh đổi nào.</p>
<figure class="fig"><img alt="Tiến trình recall NG15 và recall accept qua ba lần huấn luyện" src="/blog/img/dem-mat/fig_progress.png" /><figcaption>Hình 3. Tiến trình qua ba lần huấn luyện. Recall accept tính theo điểm cộng so với hệ thống production cũ; recall NG15 là giá trị tuyệt đối. Đường chấm là trần recall ước tính 79,66%.</figcaption></figure>
<p>Cộng dồn: recall accept tăng <strong>8,06 điểm so với hệ thống cũ</strong> (6,4 − 1,4 + 3,06), vượt mục tiêu 8 điểm đặt ra từ đầu, và recall NG15 tăng 7,02 điểm so với lần train đầu (từ 68,66% lên 75,68%).</p>
<p>Bài học: <strong>thêm hard negative vào dữ liệu là điều kiện cần nhưng chưa đủ.</strong> Nếu hàm loss vẫn để negative dễ áp đảo gradient, model không thực sự học được từ đúng phần dữ liệu quan trọng. Phải xem lại cả pipeline loss và tối ưu hóa, không chỉ nhìn vào dữ liệu.</p>
<h2 id="s9">Trần recall và phần còn lại</h2>
<p>Chúng tôi cũng ước tính trần recall: với pipeline hiện tại (lấy mẫu 1 frame mỗi giây), trần ước tính là <strong>79,66%</strong>. Phần chênh còn lại là 78 ca (2,88%) có khả năng cải thiện thêm, tập trung ở ba nhóm lỗi quen thuộc: mặt bị che một phần (33 ca), mặt nghiêng hẳn (29 ca) và mặt nhỏ ở xa (12 ca). Một ca có thể thuộc hơn một nhóm.</p>
<p>Điều đáng nói là trần này không phải trần của model mà là trần của <em>cả pipeline</em>. Khi mặt chưa bao giờ rơi vào một frame được lấy mẫu, không detector nào cứu được.</p>
<h2 id="s10">Kết</h2>
<ol>
<li><strong>Nhìn trực tiếp vào lỗi trước khi mine dữ liệu.</strong> Biểu đồ nhóm lỗi biến "thêm dữ liệu" thành hai quy trình có mục tiêu rõ.</li>
<li><strong>Hard negative cần một hàm loss biết dùng nó.</strong> Cùng dữ liệu, đổi BCE sang VFL biến kết quả từ −1,4 điểm thành +3,06 điểm.</li>
<li><strong>Tách lỗi theo nhánh sau mỗi vòng.</strong> Lỗi nhảy từ 92% ở tile sang 70% ở full chỉ sau một vòng bổ sung, và nếu không tách, ta đã sửa nhầm chỗ.</li>
</ol>
<p class="next"><span>Phần tiếp theo</span><a href="/blog/hai-nhanh-hai-nguong/">Hai nhánh, hai ngưỡng →</a> Khi cả hai nhánh đã train xong: mỗi nhánh cần một ngưỡng riêng, và liệu nhánh tile có đáng giữ trên video.</p>
<p class="data-note">Số liệu lấy từ buổi seminar nội bộ về cải tiến bộ phát hiện khuôn mặt, đo trên tập validation của production (18.180 item) trước khi dọn lại nhãn, theo các chỉ số recall accept và recall NG15 của cả hệ thống. Các con số ở Phần 3 dùng tập đã dọn nhãn và chỉ số tách theo luật đếm mặt, nên không trùng với phần này.</p>
