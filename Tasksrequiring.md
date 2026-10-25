# Tasksrequiring.md — DANH MỤC CẤU HÌNH DEMO CẦN CHỦ TỊCH TONY CẬP NHẬT KHI LÊN PRODUCTION

> **Báo cáo từ CEO - ORCHESTRATOR (Agent 0)**:
> Theo đúng yêu cầu tại `Task.txt` và `Development_Workspace_Standard_V2.1_Design_Gated 29-9-2026.txt`, toàn bộ mã nguồn trong `CONVERT/` đã được làm sạch thương hiệu gốc, thay bằng thương hiệu **NextAI Global (`com.nextai.amaze`)**, sử dụng **Khóa Quảng Cáo Test chuẩn của Google AdMob** và **API Nội Bộ (`http://localhost:4120/api/v1`)** để chạy hoàn chỉnh 100% ngay lập tức.
> Dưới đây là danh sách các khóa/giá trị đang điền bản Demo/Test mà Chủ tịch Tony cần thay bằng khóa Production thật khi phát hành lên Google Play Store:

---

## 1. Định Danh Ứng Dụng & Chữ Ký Phát Hành (App Identity & Keystore)
| Hạng mục | Giá trị Demo / Test đang cấu hình | Vị trí file cấu hình | Ghi chú cho Chủ tịch |
| :--- | :--- | :--- | :--- |
| **Application ID / Package Name** | `com.nextai.amaze` | `apps/android/app/build.gradle.kts` | Đổi nếu Chủ tịch đăng ký tên gói khác trên Google Play Console. |
| **App Display Name** | `NextAI Amaze GO!` | `apps/android/app/src/main/res/values/strings.xml` | Tên hiển thị trên màn hình chính thiết bị. |
| **Release Signing Keystore** | Debug Keystore mặc định | `apps/android/app/build.gradle.kts` | Bổ sung `release.keystore`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` khi xuất bản `.aab` lên Store. |

---

## 2. Khóa Quảng Cáo Google AdMob (Hiện Đang Dùng Key Test Chính Thức)
| Loại Quảng Cáo | Giá trị Demo / Test đang cấu hình | Vị trí file cấu hình | Cần bổ sung khi Production |
| :--- | :--- | :--- | :--- |
| **AdMob App ID** | `ca-app-pub-3940256099942544~3347511713` | `apps/android/app/src/main/AndroidManifest.xml` | Thay bằng App ID thật của tài khoản AdMob NextAI Global. |
| **Banner Ad Unit ID** | `ca-app-pub-3940256099942544/6300978111` | `apps/android/.../ads/NextAiAdConfig.kt` | Thay bằng Banner Unit ID thật. |
| **Interstitial Ad Unit ID** | `ca-app-pub-3940256099942544/1033173712` | `apps/android/.../ads/NextAiAdConfig.kt` | Thay bằng Interstitial Unit ID thật (dùng cho `InterPreNotice`). |
| **Rewarded Video Ad Unit ID** | `ca-app-pub-3940256099942544/5224354917` | `apps/android/.../ads/NextAiAdConfig.kt` | Thay bằng Rewarded Unit ID thật (hồi sinh +3 Tim, nhận Hint/Thunder). |
| **App Open Ad Unit ID** | `ca-app-pub-3940256099942544/9257395921` | `apps/android/.../ads/NextAiAdConfig.kt` | Thay bằng App Open Unit ID thật. |

---

## 3. Danh Mục 12 Gói Mua Hàng Trong Ứng Dụng (Google Play Billing SKUs & Giá Bán)
| Mã SKU (Đã đổi sang NextAI) | Tên Gói | Loại | Giá Demo (USD) | Cần bổ sung trên Google Play Console |
| :--- | :--- | :--- | :---: | :--- |
| `com.nextai.amaze.noads` | Remove Ads Forever | `INAPP` (Non-consumable) | `$5.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.noads.pack` | VIP No-Ads + Booster Bundle | `INAPP` (Non-consumable) | `$9.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.starter.pack` | Starter Pack (80% OFF) | `INAPP` (Consumable) | `$1.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.hint.small` | Hint Pack S (5 Hints) | `INAPP` (Consumable) | `$0.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.hint.medium` | Hint Pack M (15 Hints + 3 Thunder) | `INAPP` (Consumable) | `$2.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.hint.large` | Hint Pack L (40 Hints + 10 Thunder) | `INAPP` (Consumable) | `$6.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.hearts.refill` | Full Hearts Refill (+3 Hearts) | `INAPP` (Consumable) | `$0.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.hearts.infinite1h` | Infinite Hearts (60 Minutes) | `INAPP` (Consumable) | `$1.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.thunder.pack` | Thunder Multi-Clear Pack (10 Bolts) | `INAPP` (Consumable) | `$2.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.clash.revive` | Arrow Clash Revive + Magic Clear | `INAPP` (Consumable) | `$0.99` | Tạo In-App Product tương ứng trên Play Console |
| `com.nextai.amaze.tarot.pass` | Tarot Season Event Pass (30 Days) | `SUBS` (Subscription) | `$4.99` | Tạo gói Subscription 30 ngày trên Play Console |
| `com.nextai.amaze.super.bundle` | Grand Master Bundle | `INAPP` (Consumable) | `$14.99` | Tạo In-App Product tương ứng trên Play Console |

---

## 4. Máy Chủ Backend Nội Bộ & Cloud / Firebase / Push
| Hạng mục | Giá trị Demo đang cấu hình | Vị trí file cấu hình | Cần bổ sung khi Production |
| :--- | :--- | :--- | :--- |
| **Backend Base URL** | `http://localhost:4120/api/v1` (Android Emulator: `http://10.0.2.2:4120/api/v1`) | `Backend/.env.example`, `NextAiApiClient.kt` | Đổi sang tên miền thật `https://api.nextai.global/v1` khi deploy lên VPS/Cloud. |
| **Firebase / Push Notification** | Đang dùng Internal Push Endpoint (`/api/v1/push/register`) | `Backend/src/server.ts` | Cung cấp `google-services.json` của project Firebase `nextai-amaze-go` nếu dùng FCM thật. |
| **Thiết bị Test Samsung A50** | `192.168.1.2:35977` (Ghép nối: `28721` / Code: `741742`) | `VAN-HANH/Task.txt` | Hiện tại IP `192.168.1.2` phản hồi Ping nhưng cổng Wireless Debugging `35977`/`28721` đang đóng (`Connection refused`). Khi mở lại màn hình Wireless Debugging trên Samsung A50, cập nhật cổng mới để Watchdog tự động cài APK. |
