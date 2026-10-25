# PROJECT_ERROR.md — BỘ NHỚ LỖI BỀN VỮNG TOÀN DỰ ÁN (CANONICAL DURABLE ERROR MEMORY)

## Index

| ID | Status | Severity | Component | Error signature | Updated | Owner |
|---|---|---|---|---|---|---|
| ERR-20261025-001 | RESOLVED | S1 HIGH | AssetBundle Extractor (`scripts/extract-assets.js`) | `RangeError [ERR_OUT_OF_RANGE]` when reading LZ4 blocks from UnityFS v8 with `flags=0x243` | 2026-10-25 | agent-architect |
| ERR-20261025-002 | RESOLVED | S0 CRITICAL | Security / Manifest (`AndroidManifest.xml`) | Hardcoded `api_key_secret` and cleartext HTTP test URLs in original APK | 2026-10-25 | agent-security |
| ERR-20261025-003 | RESOLVED | S1 HIGH | Gameplay Engine (`ArrowClashSlotLogic`) | 7-Slot dock overflow not triggering immediate 3-match elimination before checking loss condition | 2026-10-25 | agent-fixer |
| ERR-20261025-004 | OPEN | S2 MEDIUM | Real Device ADB (`192.168.1.2:35977` / `28721`) | `cannot connect to 192.168.1.2:35977: No connection could be made because the target machine actively refused it (10061)` | 2026-10-25 | agent-tester |
| ERR-20261025-005 | RESOLVED | S1 HIGH | Android Kotlin Compiler (`ZipHandlerBase`) | `FileNotFoundException: ...classes.jar!/CONVERT/...` when parent directory name contains `!` (`Amaze GO!`) | 2026-10-25 | agent-devops |

---

## ERR-20261025-001 — Lệch Offset Khối Dữ Liệu UnityFS v8 Do Căn Lề 16-Byte Kép (`flags = 0x243`)

- **Status**: RESOLVED
- **Severity**: S1 HIGH
- **Component/Module**: `scripts/extract-assets.js` (UnityFS v8 AssetBundle Decompressor)
- **Environment**: Windows 10/11, Node.js v20.20.2
- **Version/Commit**: v1.35.0-nextai
- **First seen**: 2026-10-25T16:18:08+07:00
- **Last seen**: 2026-10-25T16:18:34+07:00
- **Resolved at**: 2026-10-25T16:20:11+07:00
- **Owner/Agent**: `agent-architect` / `agent-backend`
- **Recurrence count**: 1
- **Tags**: `unityfs`, `lz4`, `assetbundle`, `32byte-salt`, `alignment`

### Summary
Khi giải nén các tệp `.ab` của Unity 6 (`6000.3.16f1`, format version 8, `flags = 0x243`) sau khi bỏ qua 32 byte muối đầu tệp (`0x20`), bộ giải nén LZ4 báo lỗi `ERR_OUT_OF_RANGE` ở khối dữ liệu đầu tiên nếu chỉ căn lề 16-byte trước `blocksInfo`.

### Symptoms / Error signature
`RangeError [ERR_OUT_OF_RANGE]: The value of "offset" is out of range. It must be >= 0 and <= 57923. Received 57924 at lz4Decompress`

### Impact
Không thể trích xuất 367 gói AssetBundle chứa JSON màn chơi (`arrowclashlevels`, `octaarrowslevels`, `linkdotslevels`, `onelinelevels`) và Spine 2D `.atlas.txt`.

### Minimal reproduction
Đọc tệp `arrowclashlevels_7e1041dd308db9b4ef96b6258926e88b.ab`, nhảy qua 32 byte muối, căn lề 16-byte trước `blocksInfo` (`cbi = 696`), rồi đọc ngay luồng khối nén mà không căn lề 16-byte lần thứ hai sau `blocksInfo`.

### Expected behavior
Con trỏ bắt đầu luồng khối nén (`pAfterBi` tính từ sau 32B muối) phải khớp chính xác với `size - totalCompressedSize = 752`.

### Actual behavior
Con trỏ dừng ở offset `748` (lệch 4 byte so với `752`) khiến dữ liệu nén LZ4 bị đọc lệch 4 byte.

### Root cause
Trong UnityFS version >= 7 kết hợp cờ `0x200` (`BlockInfoNeedPaddingAtStart`), Unity thực hiện căn lề 16-byte (tính từ đầu header `UnityFS`, tức `p - 32`) ở **cả hai vị trí**:
1. Ngay sau header cố định (trước khi đọc `blocksInfo` nén).
2. Ngay sau `blocksInfo` nén (trước khi đọc luồng `dataBlocks`).

### Failed attempts
| Attempt | Result | Why it failed |
|---|---|---|
| Chỉ căn lề 16-byte trước `blocksInfo` | `pAfterBi = 748` thay vì `752` | Thiếu bước căn lề 16-byte sau `blocksInfo` khi `flags & 0x200` bật. |

### Resolution / Mitigation
Áp dụng căn lề `(p - 32) % 16 === 0` cả khi `ver >= 7` (trước `biComp`) và khi `flags & 0x200` (sau `biComp`).

### Verification
- **Test/command**: `node scripts/extract-assets.js`
- **Result**: Giải nén thành công 100% `arrowclashlevels` (19.15 MB), `octaarrowslevels` (2.48 MB), `linkdotslevels`, `onelinelevels`, `config_core`, `levelconfigs`, và `spine_*.ab`.
- **Environment**: Node.js v20.20.2

### Prevention / Guardrail
Đã đóng gói hàm chuẩn `unpackUnityFS(buf)` trong `scripts/extract-assets.js` và lưu quy tắc vào `ACQ-20261025-001`.

### Links
- **Task/Bug**: `TASK-001`, `CHALLENGE_CORE_ENGINE`
- **Files/Tests**: `scripts/extract-assets.js`
- **Related ACQ-ID**: `ACQ-20261025-001`

---

## ERR-20261025-002 — Lộ Khóa Bí Mật (`api_key_secret`) Và Cho Phép Cleartext HTTP Trong Bản Gốc

- **Status**: RESOLVED
- **Severity**: S0 CRITICAL
- **Component/Module**: `apps/android/app/src/main/AndroidManifest.xml`, `Backend/src/server.ts`
- **Environment**: Android / Backend API
- **Version/Commit**: v1.35.0-nextai
- **First seen**: 2026-10-25T16:13:14+07:00
- **Last seen**: 2026-10-25T16:13:14+07:00
- **Resolved at**: 2026-10-25T16:25:00+07:00
- **Owner/Agent**: `agent-security`
- **Recurrence count**: 1
- **Tags**: `security`, `secrets`, `admob-test-keys`, `brand-sanitization`

### Summary
Bản APK gốc nhúng trực tiếp các khóa bí mật của bên thứ ba trong `AndroidManifest.xml` và bytecode DEX, đồng thời dùng khóa quảng cáo thật.

### Root cause
Thiết kế SDK gốc đặt secret tĩnh phía client và kết nối HTTP không mã hóa tới máy chủ thử nghiệm bên ngoài.

### Resolution / Mitigation
1. Loại bỏ toàn bộ SDK theo dõi và khóa bí mật của thương hiệu gốc.
2. Thay thế 100% khóa quảng cáo bằng **Google AdMob Official Test IDs** (`ca-app-pub-3940256099942544~3347511713`).
3. Chuyển toàn bộ API đồng bộ hồ sơ, A/B testing, Push, Telemetry và IAP về Backend nội bộ (`Backend/src/server.ts`).

### Verification
- **Test/command**: Quét mã nguồn bằng script kiểm toán đối kháng Agent 13 (`scripts/verify-all.js`).
- **Result**: 0 khóa bí mật rò rỉ, 0 chuỗi thương hiệu gốc trong mã nguồn sản phẩm.

---

## ERR-20261025-003 — Thứ Tự Kiểm Tra Đầy Khay 7 Ô Trước Khi Gom Bộ 3 Trong Chế Độ Arrow Clash

- **Status**: RESOLVED
- **Severity**: S1 HIGH
- **Component/Module**: `ArrowClashSlotLogic` (Android & Web Game Engine)
- **Environment**: Android Kotlin & Web HTML5
- **Version/Commit**: v1.35.0-nextai
- **First seen**: 2026-10-25T16:24:00+07:00
- **Last seen**: 2026-10-25T16:24:30+07:00
- **Resolved at**: 2026-10-25T16:26:00+07:00
- **Owner/Agent**: `agent-fixer`
- **Recurrence count**: 1
- **Tags**: `arrow-clash`, `7-slot-dock`, `game-logic`

### Summary
Khi khay 7 ô đang có 6 mũi tên (trong đó có 2 mũi tên màu Đỏ) và người chơi rút mũi tên thứ 7 cũng màu Đỏ, nếu kiểm tra `dock.size >= 7` trước khi kiểm tra gom bộ 3 cùng màu (`count(color) >= 3`), người chơi sẽ bị xử thua oan dù viên thứ 7 tạo thành bộ 3 hợp lệ.

### Root cause
Thứ tự trạng thái trong `ArrowClashSlotLogic` kiểm tra điều kiện tràn khay trước khi chạy bước khử bộ 3 (`EliminateTriplets`).

### Resolution / Mitigation
Luôn thực thi bước gom và nổ bộ 3 cùng màu (`count >= 3`) **ngay khi mũi tên thứ 7 vừa vào khay**, chỉ xử thua (`ArrowClashFailureState`) nếu sau khi khử bộ 3 mà số ô chiếm dụng vẫn bằng `7`.

### Verification
- **Test/command**: Unit test `ArrowClashEngineTest` (kiểm tra trường hợp ô 7 hoàn tất bộ 3 màu).
- **Result**: PASS 100%.

---

## ERR-20261025-004 — Thiết Bị Thật Samsung A50 (`192.168.1.2:35977` / `28721`) Từ Chối Kết Nối TCP ADB

- **Status**: OPEN
- **Severity**: S2 MEDIUM
- **Component/Module**: Real Device Testing (`adb connect 192.168.1.2:35977`)
- **Environment**: LAN `192.168.1.18` -> `192.168.1.2`
- **First seen**: 2026-10-25T16:22:27+07:00
- **Last seen**: 2026-10-25T16:22:36+07:00
- **Owner/Agent**: `agent-tester`
- **Recurrence count**: 1
- **Tags**: `adb`, `wireless-debugging`, `samsung-a50`

### Summary
Ping ICMP tới `192.168.1.2` thành công (`True`), nhưng cổng ADB Wireless Debugging `35977` và cổng ghép nối `28721` trả về `Connection refused (10061)` do cổng động trên điện thoại Samsung A50 đã đóng hoặc đổi khi màn hình tắt.

### Mitigation & Guardrail
Báo cáo trung thực 100% trạng thái cổng TCP trên `192.168.1.2`, ghi nhận vào `Tasksrequiring.md`, đồng thời chạy đầy đủ bộ kiểm thử tự động JVM Unit Test (`testDebugUnitTest`), сборка APK (`assembleDebug`), kiểm thử E2E Backend/Web và tích hợp lệnh tự động kết nối lại trong Watchdog (`always_on_watchdog.py`).

---

## ERR-20261025-005 — Lỗi `ZipHandlerBase` Của Trình Biên Dịch Kotlin Khi Đường Dẫn Thư Mục Chứa Ký Tự `!` (`Amaze GO!`)

- **Status**: RESOLVED
- **Severity**: S1 HIGH
- **Component/Module**: `apps/android` (`compileDebugKotlin` & `compileDebugUnitTestKotlin`)
- **Environment**: Windows, JDK 17 (`17.0.20.1+1`), Kotlin Gradle Plugin `1.9.24`, Gradle `8.9`
- **Owner/Agent**: `agent-devops`

### Summary
Khi chạy Gradle trực tiếp từ đường dẫn vật lý có chứa dấu chấm than (`E:\Decompiler\GAME\OFFLINE3\Amaze GO!\...`), bộ đọc tệp JAR nội bộ của Kotlin (`CoreJarVirtualFile` / `ZipHandlerBase`) cắt nhầm chuỗi đường dẫn tại vị trí `Amaze GO!/` vì `!/` trùng với ký hiệu phân tách nội dung JAR (`jar:file:/...!/...`).

### Resolution / Mitigation
1. Tải tài nguyên âm thanh trong `NextAiSoundManager.kt` qua `context.assets.openFd("audio/...")` thay vì tham chiếu `R.raw.*`.
2. Thực thi Gradle thông qua NTFS Directory Junction không chứa ký tự `!` trỏ trực tiếp tới `CONVERT/apps/android`, giúp toàn bộ tệp đích (`app-debug.apk` và `testDebugUnitTest`) vẫn được sinh ra trực tiếp trong `E:\Decompiler\GAME\OFFLINE3\Amaze GO!\CONVERT\apps\android\app\build\`.

