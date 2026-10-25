# NextAI Amaze GO! (`com.nextai.amaze` v1.35.0)
## Full-Stack Reconstructed Super-App (16 Game Modes + Backend API/CMS/OLAP + Web HTML5 Portal)

> **Brand & Publisher**: **NextAI Global / NextAI Technology / NextAI Solution** (`nextai.global` | `nextai.technology` | `nextai.solution`)
> **Workspace Standard**: Development Workspace Standard V2.1.2 (Design-Gated + APK-to-Full-Stack Reconstruction + Project Knowledge Learning Loop)

---

## 1. Tổng Quan Dự Án (Project Overview)
**NextAI Amaze GO!** là hệ sinh thái giải đố mũi tên đa chế độ (16-in-1 Super Puzzle Platform) được tái dựng toàn diện và làm sạch thương hiệu 100% từ hồ sơ phân tích ngược sang kiến trúc hiện đại:
1. **Android Native Application (`apps/android`)**: Viết bằng **Kotlin + Jetpack Compose + Material 3 + Custom 2D/3D Canvas Engine**, hỗ trợ đủ **16 Chế độ chơi & LiveOps**, **3 Nhóm Giao diện A/B (`Style1`, `Style2`, `Style3`)**, âm thanh đa kênh, hiệu ứng hạt và đồng bộ đám mây nội bộ.
2. **Internal Backend, CMS & OLAP Server (`Backend/`)**: Viết bằng **TypeScript + Node.js**, cung cấp hệ thống REST API nội bộ (`/api/v1/*`), trang quản trị **Web CMS (`/cms`)**, cùng cơ sở dữ liệu **Relational (SQLite/SQL) & OLAP Analytics Schema**, tự động chọn cổng trống trong dải `1000..10000` (mặc định `4120`).
3. **Standalone Modular Games (`games/01-classic-2d` .. `games/16-battle-iq-rank`)**: 16 thư mục game độc lập, mỗi game có đầy đủ dữ liệu màn chơi trích xuất thực tế (`arrow_clash_levels.json`, `octa_arrows_levels.json`, `link_dots_levels.json`, `one_line_levels.json`, `master_levels_16_modes.json`) và bộ chạy HTML5 độc lập.
4. **Unified Web HTML5 Game Portal (`apps/web/`)**: Cổng Web Game HTML5 tổng hợp toàn bộ 16 chế độ chơi, tích hợp biểu đồ **IQ Radar 5 trục**, hệ thống âm thanh WebAudio + WAV/MP3 thực tế, chuyển đổi giao diện `Style1/2/3` và kết nối trực tiếp tới Backend API nội bộ.

---

## 2. Kiến Trúc & Tech Stack
- **Mobile App**: Kotlin 1.9+, Jetpack Compose, Material 3, Android SDK `minSdk=25`, `targetSdk=36`, `compileSdk=36`, Gradle 8.9, JDK 17.
- **Backend & CMS**: TypeScript 5.x, Node.js 20+, REST API, Embedded Relational + OLAP Engine, Server-Sent Telemetry & Admin CMS UI.
- **Web Game Hub**: HTML5 Canvas / SVG / CSS3 Modern Glass (`Style3`), Vanilla ES2022 Modules, WebAudio Synth + Real Extracted Audio/Level Assets.
- **Quảng Cáo (Ad Mediation)**: Đã thay thế 100% bằng **Google AdMob Official Test IDs** (`ca-app-pub-3940256099942544~3347511713`).

---

## 3. Hướng Dẫn Cài Đặt & Khởi Chạy (Setup & Run)

### 3.1. Giải nén & Đồng bộ Tài nguyên Thực tế từ `SOURCE`
```powershell
node scripts/extract-assets.js
```

### 3.2. Khởi chạy Backend API + CMS + Web Game Portal (Cổng tự động `1000..10000`, mặc định `4120`)
```powershell
cd Backend
npm install
npm run build
npm start
```
- **Web Game HTML5 Portal (16 Games)**: `http://localhost:4120/`
- **Admin CMS Dashboard**: `http://localhost:4120/cms`
- **OpenAPI / Health Check**: `http://localhost:4120/api/v1/health`

### 3.3. Build & Kiểm thử Ứng dụng Android Kotlin + Jetpack Compose
```powershell
cd apps/android
$env:JAVA_HOME="E:\AndroidSDK\jdk17\jdk-17.0.20.1+1"
$env:ANDROID_HOME="E:\AndroidSDK"
C:\Users\ADMIN\.gradle\wrapper\dists\gradle-8.9-bin\90cnw93cvbtalezasaz0blq0a\gradle-8.9\bin\gradle.bat assembleDebug testDebugUnitTest
```

---

## 4. Liên Kết Tài Liệu Chuẩn (Canonical Links)
- [Hiến Pháp Agent (`AGENTS.md`)](./AGENTS.md)
- [Luật Dự Án (`Docs/rules.md`)](./Docs/rules.md)
- [Bộ Nhớ Lỗi Bền Vững (`PROJECT_ERROR.md`)](./PROJECT_ERROR.md)
- [Tri Thức Chưng Cất (`ACQUIREMENTS.md`)](./ACQUIREMENTS.md)
- [Trạng Thái Tiến Độ (`UPDATETODOS.md`)](./UPDATETODOS.md)
- [Danh Mục Cần Chủ Tịch Bổ Sung (`Tasksrequiring.md`)](./Tasksrequiring.md)
- [Kiến Trúc Tổng Thể (`Docs/Architecture/overview.md`)](./Docs/Architecture/overview.md)
- [Hệ Thống Thiết Kế (`Docs/Design/DESIGN_SYSTEM.md`)](./Docs/Design/DESIGN_SYSTEM.md)
- [Quy Trình Kiểm Thử (`Docs/Testing/testing-strategy.md`)](./Docs/Testing/testing-strategy.md)
- [Hồ Sơ Phản Biện Đối Kháng Agent 13 (`../VAN-HANH/PHAN-BIEN/README_QUY_TRINH_PHAN_BIEN.md`)](../VAN-HANH/PHAN-BIEN/README_QUY_TRINH_PHAN_BIEN.md)
