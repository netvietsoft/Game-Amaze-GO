# Docs/rules.md — QUY TẮC KỸ THUẬT & MÃ NGUỒN TOÀN DỰ ÁN

## 1. Công Nghệ & Phiên Bản Chuẩn (Tech Stack)
- **Android Client (`apps/android`)**:
  - Ngôn ngữ: **Kotlin 1.9.24**
  - UI Framework: **Jetpack Compose** (Material 3, Compose Canvas 2D/3D, AnimatedVisibility, Custom Modifiers)
  - Android SDK: `minSdk = 25`, `targetSdk = 36`, `compileSdk = 36`
  - Build System: **Gradle 8.9** + Android Gradle Plugin `8.5.2` + JDK 17 (`E:\AndroidSDK\jdk17\jdk-17.0.20.1+1`)
- **Backend, CMS & OLAP (`Backend/`)**:
  - Runtime: **Node.js 20.x** + **TypeScript 5.x**
  - Cổng vận hành: Tự động dò cổng trống trong dải `1000..10000` (ưu tiên `4120`)
  - Cơ sở dữ liệu: Relational Schema (SQLite3/JSON transactional store) + OLAP Analytical Engine
- **Web Game Portal & Standalone Games (`apps/web`, `games/*`)**:
  - Chuẩn: HTML5 + CSS3 Variables (`Style1/2/3`) + ES2022 Modules + WebAudio API

## 2. Quy Tắc Làm Sạch Thương Hiệu (Brand Sanitization Policy)
- **Cấm tuyệt đối** sử dụng các namespace, package, class, hàm, biến, comment, URL hoặc SKU mang thương hiệu gốc (`oakever`, `learnings`, `meevii`, `dailyinnovation`, `beatles`, `maticoo`, `zmaticoo`, `flowx`) trong mã nguồn sản phẩm (`apps/`, `Backend/`, `games/`, `packages/`).
- **Thay thế bắt buộc** bằng hệ danh pháp NextAI:
  - Package Android: `com.nextai.amaze`
  - Tổ chức / Thương hiệu: `NextAI Global`, `NextAI Technology`, `NextAI Solution` (`nextai.global`, `nextai.technology`, `nextai.solution`)
  - Tiền tố SKU IAP: `com.nextai.amaze.*`

## 3. Quy Tắc Khóa Quảng Cáo & Bảo Mật (Ad Keys & Security Policy)
- Mọi khóa quảng cáo trong ứng dụng Android và cấu hình Backend phải dùng **Google AdMob Official Test IDs**:
  - App ID: `ca-app-pub-3940256099942544~3347511713`
  - Banner: `ca-app-pub-3940256099942544/6300978111`
  - Interstitial: `ca-app-pub-3940256099942544/1033173712`
  - Rewarded: `ca-app-pub-3940256099942544/5224354917`
  - App Open: `ca-app-pub-3940256099942544/9257395921`
- Tuyệt đối không nhúng khóa bí mật (`api_key_secret`, `app_secret`) vào `AndroidManifest.xml` hoặc mã client.
- Cấu hình `network_security_config.xml` chỉ cho phép kết nối nội bộ có kiểm soát trong môi trường dev/test và chặn chứng chỉ giả mạo trên bản release.

## 4. Quy Tắc Xử Lý Lỗi & Báo Cáo
- Khi gặp lỗi: tra cứu `PROJECT_ERROR.md` trước tiên. Sau khi khắc phục và kiểm chứng bằng test, cập nhật `PROJECT_ERROR.md` và chưng cất giải pháp vào `ACQUIREMENTS.md`.
- Định dạng commit Git: `type(scope): subject` hoặc `[TASK-ID][agent-name] Summary`.
- Cấm tuyệt đối báo cáo sai sự thật: mọi kết quả build, test, kết nối thiết bị phải có log thực tế đối chứng.
