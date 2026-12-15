---
title: "Hai nhánh, hai ngưỡng: mỗi detector cần một điểm vận hành riêng"
description: "Hai detector tự huấn luyện (tile và full) cho video cần hai ngưỡng khác nhau: chọn riêng giữ thêm 3,5–5,1 điểm recall so với ngưỡng chung. Và khi đã chỉnh đúng, nhánh tile không thêm được recall trên video. Phần 3 của loạt bài."
date: 2026-12-15
lang: vi
translationKey: face-count-two-branches
tags: [computer-vision, content-moderation]
---
<nav class="toc" aria-label="Mục lục"><a href="#s1">Hai câu hỏi</a><a href="#s2">Luật và cách đo</a><a href="#s3">Nhãn trước đã</a><a href="#s4">Mỗi nhánh một ngưỡng</a><a href="#s5">Tile có đáng giữ?</a><a href="#s6">Giới hạn và rút ra</a></nav>
<aside class="series"><b>Loạt bài · Đếm khuôn mặt để duyệt model release · Phần 3/4</b><ol><li><a href="/blog/recall-ao-face-detector/">Recall 93,75% là con số ảo</a></li><li><a href="/blog/tu-du-lieu-den-ham-loss/">Từ dữ liệu đến hàm loss</a></li><li class="cur">Hai nhánh, hai ngưỡng <span>(bạn đang đọc)</span></li><li><a href="/blog/cham-tran-anh-va-nguoi/">Đếm người thay vì đếm mặt</a></li></ol></aside>
<h2 id="s1">Hai câu hỏi</h2>
<p>Sau Phần 2 chúng tôi có hai checkpoint tự huấn luyện: nhánh tile (YOLOv12s) và nhánh full (DEIMv2-S). Phần 1 đã cho thấy một con số đo cả hệ thống có thể che giấu nhiều thứ, nên ở đây chúng tôi đo riêng <em>lớp quyết định</em> trên video, tức ngưỡng, luật đếm và cách gộp hai nhánh, chứ không đo model. Hai câu hỏi:</p>
<ol>
<li><strong>Hai nhánh cho độ tin cậy không cùng thang đo, vậy một ngưỡng chung còn đúng không?</strong> Câu hỏi này đắt vì luật loại item ngay khi <em>một</em> trong khoảng 17 frame lấy mẫu có số mặt vượt số release, nên chỉ một box giả tự tin ở một frame là đủ gây ra một lần bắt nhầm.</li>
<li><strong>Nhánh tile có thực sự đáng giữ không</strong>, khi nhánh full đã được chỉnh đúng?</li>
</ol>
<p>Câu trả lời ngắn: mỗi nhánh cần ngưỡng riêng (thêm 3,5–5,1 điểm recall so với ngưỡng chung, mà bắt nhầm còn thấp hơn), và trên video thì khi đã chỉnh đúng, nhánh tile không thêm được recall đáng kể.</p>
<h2 id="s2">Luật đếm và cách đo</h2>
<p>Với mỗi frame k, hai nhánh cho ra các box, hợp nhất thành n<sub>k</sub> khuôn mặt, và item bị loại nếu max<sub>k</sub> n<sub>k</sub> lớn hơn số release m(x) của nó. Hình 1 là đường đi đó.</p>
<figure class="fig"><svg viewBox="0 0 720 236" role="img" style="font-size:12px;width:100%;height:auto;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker></defs>
<g style="fill:var(--bg);stroke:var(--muted);stroke-width:1.2">
<rect x="6" y="92" width="92" height="60" rx="8"/>
<rect x="126" y="22" width="170" height="64" rx="8" style="fill:var(--chip)"/>
<rect x="126" y="158" width="170" height="64" rx="8" style="fill:var(--chip)"/>
<rect x="322" y="32" width="104" height="44" rx="8"/>
<rect x="322" y="168" width="104" height="44" rx="8"/>
<rect x="452" y="84" width="104" height="76" rx="8" style="fill:var(--chip)"/>
<rect x="582" y="56" width="134" height="132" rx="8"/>
</g>
<g style="stroke:var(--muted);stroke-width:1.4;fill:none" marker-end="url(#ah)">
<path d="M98 112 L126 66" marker-end="url(#ah)"/>
<path d="M98 132 L126 178" marker-end="url(#ah)"/>
<path d="M296 54 L322 54" marker-end="url(#ah)"/>
<path d="M296 190 L322 190" marker-end="url(#ah)"/>
<path d="M426 54 L452 104" marker-end="url(#ah)"/>
<path d="M426 190 L452 140" marker-end="url(#ah)"/>
<path d="M556 122 L582 122" marker-end="url(#ah)"/>
</g>
<g style="fill:var(--ink)" text-anchor="middle">
<text x="52" y="119">K frame</text><text x="52" y="136">lấy mẫu</text>
<text x="211" y="44" style="font-weight:600">Nhánh tile</text><text x="211" y="61">YOLOv12s · lát 640²</text><text x="211" y="77" style="fill:var(--muted)">chồng lấn 20%</text>
<text x="211" y="180" style="font-weight:600">Nhánh full</text><text x="211" y="197">DEIMv2-S · resize 1280²</text>
<text x="374" y="51">giữ box có</text><text x="374" y="67">conf ≥ τ<tspan dy="3" font-size="9">tile</tspan></text>
<text x="374" y="187">giữ box có</text><text x="374" y="203">conf ≥ τ<tspan dy="3" font-size="9">full</tspan></text>
<text x="504" y="115" style="font-weight:600">Gộp theo</text><text x="504" y="132">kích thước</text><text x="504" y="148" style="fill:var(--muted)">(IoS)</text>
<text x="649" y="92">đếm n<tspan dy="3" font-size="9">k</tspan><tspan dy="-3"> mỗi frame</tspan></text>
<text x="649" y="114" style="font-weight:600">max n<tspan dy="3" font-size="9">k</tspan><tspan dy="-3"> &gt; m(x) ?</tspan></text>
<text x="649" y="136" style="fill:var(--muted)">m(x): số release</text>
<text x="649" y="158" style="fill:var(--accent);font-weight:600">có → loại</text><text x="649" y="174" style="fill:var(--accent);font-weight:600">không → duyệt</text>
</g>
</svg><figcaption>Hình 1. Đường đi của quyết định. Cả hai nhánh lưu box thô tới độ tin cậy 0,05, nên hai ngưỡng (τ<sub>tile</sub>, τ<sub>full</sub>) có thể đổi sau khi đã chạy model. Item bị loại khi số mặt lớn nhất trên một frame vượt số release m(x).</figcaption></figure>
<p>Hai nhánh mô tả cùng khuôn mặt ở hai tỉ lệ, nên phải gộp trước khi đếm. Chúng tôi gộp theo <strong>tỉ lệ giao trên box nhỏ hơn</strong> (IoS, ngưỡng 0,5) thay vì IoU, vì IoU chấm thấp khi box này nằm gọn trong box kia. Nếu từ hai box tile trở lên khớp một box full, đó là các mảnh của một mặt lớn hơn một lát và ta giữ box full. Nếu chỉ một box tile khớp, ta dùng box tile khi diện tích chuẩn hóa nhỏ hơn 0,0012 (điểm mà trên 7.490 box validation, nhánh full bắt đầu vượt tile về recall) và box full trong trường hợp còn lại. Mọi box sau gộp đều do đúng một nhánh tạo ra, không lấy trung bình tọa độ hay điểm số.</p>
<p>Điều đáng giá nhất về kỹ thuật là <strong>cả hai nhánh lưu mọi box có độ tin cậy từ 0,05</strong>, còn hai ngưỡng chỉ áp dụng sau đó. Nhờ vậy cả phân tích dưới đây chạy trên dự đoán đã lưu, quét hàng trăm cặp ngưỡng mà không phải chạy lại model.</p>
<p>Chúng tôi đo hai thứ, tách biệt: <em>recall trên item vi phạm</em> và <em>tỉ lệ bắt nhầm</em> (FC) trên item hợp lệ, tức phần bù của recall accept ở Phần 2. Để so công bằng, chúng tôi so ở <strong>cùng ngân sách bắt nhầm</strong> b: chọn trên validation cặp ngưỡng cho recall cao nhất với FC ≤ b, rồi báo kết quả của cặp đó trên tập test tách riêng.</p>
<div class="scroll"><table>
<thead>
<tr><th>Domain</th><th>Tập</th><th>Số item</th><th>Vi phạm</th><th>Hợp lệ</th></tr>
</thead>
<tbody>
<tr><td>Video</td><td>validation</td><td>17.751</td><td>2.710</td><td>13.586</td></tr>
<tr><td>Video</td><td>test</td><td>18.833</td><td>2.672</td><td>14.422</td></tr>
</tbody>
</table></div>
<p>Phần còn lại của mỗi tập là các item bị loại vì lý do khác. Nhãn ở đây là nhãn đã dọn, nên các tập này không trùng con số ở Phần 1 và 2.</p>
<h2 id="s3">Nhãn trước đã</h2>
<p>Như Phần 1 đã cảnh báo, chúng tôi đối chiếu nhãn với các bảng nguồn của sàn trước khi đo. Trên validation có <strong>174 item mang số release cũ</strong> (ghi 0, hồ sơ thực tế từ 1 đến 12) và 4 item sai mã từ chối. Trên test có 5 item sai số release và <strong>292 item gắn nhãn "hợp lệ" thật ra đã bị một module khác từ chối</strong> (một bước kiểm tra chuyển động ảnh tĩnh, không liên quan đến khuôn mặt).</p>
<div class="scroll"><table>
<thead>
<tr><th>Tập</th><th>Nhãn</th><th>Bắt nhầm</th><th>FC (%)</th><th>Bắt đúng</th><th>Recall (%)</th></tr>
</thead>
<tbody>
<tr><td>Validation</td><td>gốc</td><td>809</td><td>5,95</td><td>2.202</td><td>81,28</td></tr>
<tr><td>Validation</td><td><strong>đã sửa</strong></td><td>662</td><td><strong>4,87</strong></td><td>2.200</td><td>81,18</td></tr>
<tr><td>Test</td><td>gốc</td><td>723</td><td>4,91</td><td>2.124</td><td>79,49</td></tr>
<tr><td>Test</td><td><strong>đã sửa</strong></td><td>722</td><td><strong>5,01</strong></td><td>2.120</td><td>79,34</td></tr>
</tbody>
</table></div>
<p>Ở cặp ngưỡng đang chạy (0,8; 0,3), sửa nhãn đưa FC trên validation từ 5,95% xuống 4,87%: <strong>147 trong 809 lần "bắt nhầm" (18%) là lỗi nhãn</strong>, còn recall gần như không đổi. Trên test, 292 item rời mẫu số hợp lệ nên FC nhích từ 4,91% lên 5,01%. Việc duyệt các mẫu do model đề xuất cho thấy cùng kiểu: trong 879 item nghi là sót ở validation chỉ 200 (23%) được xác nhận, và trong 851 box được cho là dương tính giả, 457 hóa ra là mặt thật (hai số này lấy từ ghi chép dự án, không chạy lại).</p>
<h2 id="s4">Phát hiện 1: mỗi nhánh cần một ngưỡng riêng</h2>
<p>Hình 2 vẽ recall theo tỉ lệ bắt nhầm cho 142 cặp ngưỡng của detector video. Đường màu cam là trường hợp dùng <em>một ngưỡng chung</em> cho cả hai nhánh: nó nằm hẳn dưới đường biên tốt nhất ở cả hai tập.</p>
<figure><img alt="Recall theo tỉ lệ bắt nhầm của detector video" src="/blog/img/hai-nhanh-hai-nguong/ex_frontier_footage.png" /><figcaption>Hình 2. Recall trên item vi phạm theo tỉ lệ bắt nhầm trên item hợp lệ, cho 142 cặp ngưỡng của detector video (chấm xám), một ngưỡng chung (cam), riêng nhánh full trên lưới 35 ngưỡng mịn hơn (xanh lá, nét đứt), đường biên của mọi cặp (xanh dương) và cặp đang chạy (0,8; 0,3) (ngôi sao). Ngưỡng chung nằm dưới đường biên, còn riêng nhánh full bám sát đường biên.</figcaption></figure>
<p>Bảng dưới lượng hóa điều đó trên tập test. Mỗi cặp (tile; full) được chọn trên validation với cùng FC mà ngưỡng chung có ở đó. Hai cột giữa ghi giá trị theo dạng <em>ngưỡng chung → cặp được chọn</em>; Δ là cặp trừ chung, tính bằng điểm phần trăm:</p>
<div class="scroll"><table>
<thead>
<tr><th>τ chung</th><th>Cặp chọn</th><th>FC (%)</th><th>Recall (%)</th><th>Δ FC</th><th>Δ recall</th></tr>
</thead>
<tbody>
<tr><td>0,40</td><td>(0,70; 0,05)</td><td>34,48 → 27,49</td><td>92,93 → 96,74</td><td>−6,99</td><td>+3,81</td></tr>
<tr><td>0,50</td><td>(0,80; 0,10)</td><td>18,87 → 15,23</td><td>86,86 → 91,92</td><td>−3,64</td><td>+5,06</td></tr>
<tr><td>0,58</td><td>(0,80; 0,20)</td><td>10,98 → 8,03</td><td>81,44 → 84,96</td><td>−2,95</td><td>+3,52</td></tr>
<tr><td>0,70</td><td>(0,85; 0,40)</td><td>4,88 → 2,86</td><td>70,85 → 70,81</td><td>−2,02</td><td>−0,04</td></tr>
</tbody>
</table></div>
<p>Ở ba ngưỡng đầu, cặp riêng giữ thêm <strong>3,5–5,1 điểm recall</strong> và bắt nhầm ít hơn <strong>2,9–7,0 điểm</strong>. Ở 0,70 nó giữ nguyên recall với FC thấp hơn 2,0 điểm. Trong cả bốn cặp, <strong>ngưỡng của nhánh tile cao hơn ngưỡng của nhánh full</strong> (ví dụ 0,8 và 0,2 so với 0,58 chung), và cặp đang chạy (0,8; 0,3) nằm đúng trên đường biên của cả hai tập.</p>
<p>Một cách đọc: vì luật lấy max qua frame và qua box, mỗi box giả đều đắt, mà nhánh tile đề xuất box ở <em>mọi lát của mọi frame</em>. Ghi chép dự án khớp với cách đọc này: trong 1.151 item mà một checkpoint mới loại còn checkpoint cũ duyệt (ở ngưỡng chung 0,58), 763 item là item hợp lệ, và ở 91,7% trong 1.151 item đó phần box dư có dính tới nhánh tile (số liệu từ ghi chép, không chạy lại).</p>
<h2 id="s5">Phát hiện 2: nhánh tile có đáng giữ không?</h2>
<p>Ở ngưỡng cố định, nhánh tile trông có ích: thêm nó vào nhánh full (τ = 0,3, FC 3,64%, recall 75,37% trên test) cho cặp đang chạy (0,8; 0,3) với recall 79,34% và FC 5,01%. Nhưng phép so này giữ nguyên ngưỡng của nhánh full, nên chỉ di chuyển dọc một đường đánh đổi chứ không dịch chuyển đường đó. So đúng phải là <strong>ở cùng FC</strong>, với nhánh full được chỉnh trên lưới 35 ngưỡng. Trong bảng, cột "2 nhánh" và "Chỉ full" là recall test (%), Δ là hiệu của hai cột, tính bằng điểm:</p>
<div class="scroll"><table>
<thead>
<tr><th>Ngân sách</th><th>Cặp 2 nhánh</th><th>FC test</th><th>2 nhánh</th><th>Chỉ full</th><th>Δ</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>(0,85; 0,70)</td><td>1,29</td><td>54,34</td><td>57,37</td><td>−3,03</td></tr>
<tr><td>2</td><td>(0,85; 0,50)</td><td>2,07</td><td>64,22</td><td>65,71</td><td>−1,49</td></tr>
<tr><td>3</td><td>(0,85; 0,40)</td><td>2,86</td><td>70,81</td><td>71,96</td><td>−1,15</td></tr>
<tr><td>4</td><td>(0,80; 0,40)</td><td>3,74</td><td>74,59</td><td>75,71</td><td>−1,13</td></tr>
<tr><td>5</td><td>(0,80; 0,30)</td><td>5,01</td><td>79,34</td><td>79,30</td><td>+0,04</td></tr>
<tr><td>8</td><td>(0,80; 0,20)</td><td>8,03</td><td>84,96</td><td>84,98</td><td>−0,02</td></tr>
<tr><td>10</td><td>(0,70; 0,20)</td><td>10,41</td><td>86,94</td><td>88,04</td><td>−1,10</td></tr>
<tr><td>15</td><td>(0,80; 0,10)</td><td>15,23</td><td>91,92</td><td>91,79</td><td>+0,13</td></tr>
</tbody>
</table></div>
<p>Ở cả tám ngân sách từ 1% đến 15%, cặp hai nhánh và đường cong riêng của nhánh full chênh nhau từ <strong>−3,0 đến +0,1 điểm recall</strong>. Nói cách khác, <strong>khi nhánh full đã được chỉnh đúng, nhánh tile không thêm được recall nào trên tập này.</strong></p>
<p>Ở mức từng item, hai nhánh chồng nhau nhiều. Trong 2.120 item vi phạm mà cặp đang chạy bắt đúng, 1.416 item do cả hai nhánh bắt, 598 chỉ nhánh full, 104 chỉ nhánh tile và 2 chỉ xuất hiện sau khi gộp. Trong 722 lần bắt nhầm, các con số tương ứng là 85, 440, 179 và 18; riêng nhánh full đã gây 525 lần, riêng nhánh tile 264 lần. Tile có một ít item của riêng nó, nhưng chúng bị bù lại bằng những lần bắt nhầm của riêng nó.</p>
<h2 id="s6">Giới hạn và rút ra</h2>
<p>Đây là phân tích thực nghiệm trên một hệ thống, không phải thuật toán mới, nên giới hạn cần nói rõ:</p>
<ul>
<li>Kết luận chỉ nói về lớp "chỉ có khuôn mặt" của hệ thống video, trên hai tập của một sàn. Chúng tôi không có tập con mặt rất nhỏ được gán nhãn, nên không thể nói tile là thừa với mặt rất nhỏ, hay với các bước sau của hệ thống.</li>
<li>So ở cùng FC dùng nội suy tuyến tính trên đường cong 35 điểm; lưới của nhánh full mịn hơn lưới của cặp, hơi có lợi cho nhánh full.</li>
</ul>
<p>Ba điều đáng mang đi: <strong>mỗi nhánh một ngưỡng</strong> (và báo cả đường biên thay vì một điểm); <strong>so ở cùng ngân sách bắt nhầm</strong>, vì cố định ngưỡng rồi thêm một nhánh luôn trông có lợi; và <strong>lưu đầu ra thô ở ngưỡng thấp</strong>, để mọi phân tích ngưỡng sau này đều rẻ và lặp lại được. Phản xạ đầu tiên khi một hệ thống cho kết quả lạ là huấn luyện lại. Phản xạ đáng có hơn là mở các ngưỡng ra xem tín hiệu nằm ở đâu.</p>
<p class="next"><span>Phần tiếp theo</span><a href="/blog/cham-tran-anh-va-nguoi/">Đếm người thay vì đếm mặt →</a> Luật lấy số mặt lớn nhất trên một frame không đếm ra hai người chưa bao giờ chung khung hình, nên ta đếm người thay vì đếm mặt.</p>
<p class="data-note">Số liệu lấy từ các tập đánh giá nội bộ của một sàn nội dung stock (hai tập video), đã dọn nhãn nên không trùng với Phần 1 và 2. Các số về duyệt mẫu và dọn nhãn lấy từ ghi chép dự án, chưa chạy lại cho bài này.</p>
