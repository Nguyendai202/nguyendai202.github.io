---
title: Mẫu bài viết – copy file này để bắt đầu
description: Một câu tóm tắt bài, hiện ở danh sách bài và khi share link.
date: 2026-12-14
lang: vi
tags: [ai-engineering]
draft: true
---

File này là **bản nháp mẫu** (`draft: true`), nên nó chỉ hiện khi chạy `npm run serve` trên máy và không bao giờ lên trang thật. Copy file, đổi tên (tên file thành đường dẫn: `ten-bai.md` → `/blog/ten-bai/`), sửa phần đầu file rồi viết.

## Tiêu đề mục

Đoạn văn thường. Có thể dùng *nghiêng*, **đậm**, `code ngắn` và [link](https://nguyendai202.github.io/).

> Một câu trích dẫn hoặc ý chính muốn nhấn mạnh.

- Gạch đầu dòng một
- Gạch đầu dòng hai

```python
# Khối code
model = YOLO("yolov8n.pt")
results = model("image.jpg")
```

| Mô hình | FPS trên Jetson Nano |
|---|---|
| Trước tối ưu | 12 |
| Sau TensorRT | 30–45 |

Ảnh: đặt file vào `src/blog/img/` rồi chèn `![mô tả ảnh](/blog/img/ten-anh.jpg)`.
