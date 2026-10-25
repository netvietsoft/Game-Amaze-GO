# PROJECT_MEMORY.md — BỘ NHỚ VẬN HÀNH HIỆN HÀNH CỦA DỰ ÁN

- **Tên dự án đích**: NextAI Amaze GO! (`com.nextai.amaze`)
- **Nguồn phân tích**: `E:\Decompiler\GAME\OFFLINE3\Amaze GO!\SOURCE` (Unity 6 `6000.3.16f1`, IL2CPP v39, 367 AssetBundles)
- **Đích tái dựng**: `E:\Decompiler\GAME\OFFLINE3\Amaze GO!\CONVERT`
- **Kiến trúc đích**:
  1. `Backend/`: TypeScript + Node.js Server (REST API + Admin CMS + Relational & OLAP Schema) chạy trên cổng `4120` (tự động kiểm tra cổng trống trong `1000..10000`).
  2. `apps/android/`: Ứng dụng Android gốc viết bằng **Kotlin + Jetpack Compose**, tích hợp 16 chế độ chơi, 3 nhóm giao diện A/B (`Style1`, `Style2`, `Style3`), âm thanh WAV/MP3 thực tế, khóa AdMob Test và kết nối API nội bộ.
  3. `games/`: 16 thư mục game độc lập (`01-classic-2d` đến `16-battle-iq-rank`).
  4. `apps/web/`: Cổng Web Game HTML5 tổng hợp toàn bộ 16 game đã có, chơi trực tiếp trên trình duyệt và đồng bộ với Backend.
- **Trạng thái tài nguyên**: Đã trích xuất thành công 95 màn chơi JSON thực tế (`ArrowClash`, `OctaArrows`, `LinkDots`, `OneLine`), 7 bộ `Spine 2D Atlas`, 35 tệp âm thanh (`.mp3` + `.wav`), 18 tệp ảnh/biểu tượng/sprite (`.png`, `.webp`, `.svg`) và font chữ (`.ttf`) vào `CONVERT/assets/`.
