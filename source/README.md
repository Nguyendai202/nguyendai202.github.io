# Source of nguyendai202.github.io

Bilingual (VI/EN) personal hub built with Eleventy. All text lives in `src/_data/site.js`.

Update the site:

    cd source && npm ci && npx eleventy
    # then copy the generated _site/ into the repo root (index.html, projects/, ...) and commit

The repo root holds the built site, served by GitHub Pages from the main branch.
The previous content of this repo (an e-card generator) is still available in git history before the commit "Replace with personal hub".

## Viết blog

1. Copy `src/blog/mau-bai-viet.md` thành `src/blog/ten-bai.md` (tên file = đường dẫn `/blog/ten-bai/`).
2. Sửa phần đầu file: `title`, `description`, `date`, `lang` (`vi` hoặc `en`), `tags`. Giữ `draft: true` khi còn đang viết.
3. Xem thử: `npm run serve` rồi mở http://localhost:8080/blog/ (bản nháp chỉ hiện ở đây).
4. Xong thì xoá dòng `draft: true`, chạy `npx eleventy`, copy `_site/` ra thư mục gốc repo, commit và push.

Ảnh của bài đặt trong `src/blog/img/`. Bài mới tự hiện ở trang Blog, mục "Bài viết mới" trên trang chủ và RSS (`/feed.xml`).

## Dịch một bài viết (VI ⇄ EN)

Tạo hai file `.md` trong `src/blog/`, mỗi file một ngôn ngữ (`lang: vi` / `lang: en`), và đặt cùng một giá trị `translationKey` trong front matter (xem `duong-ke-2-pixel.md` và `two-pixel-line.md`). Khi đó:

- nút VI/EN trên trang bài sẽ chuyển sang bản dịch tương ứng;
- danh sách blog và trang chủ chỉ hiện bản đúng với ngôn ngữ đang chọn;
- bài chưa có bản dịch vẫn hiện ở cả hai ngôn ngữ, kèm nhãn VI/EN.

Thẻ dự án có thể trỏ tới bài bằng `url: { vi: "/blog/...", en: "/blog/..." }`.
