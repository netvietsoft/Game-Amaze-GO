# ACQUIREMENTS.md — TRI THỨC DỰ ÁN ĐÃ CHƯNG CẤT (CANONICAL DISTILLED PROJECT KNOWLEDGE)

## Index

| ID | Status | Category | Component | Summary | Updated | Owner |
|---|---|---|---|---|---|---|
| ACQ-20261025-001 | STANDARD | GAME | `scripts/extract-assets.js` | Giải mã `global-metadata.dat` v39 (XOR `0x66`) và bóc tách UnityFS v8 có 32-byte salt + căn lề 16-byte kép | 2026-10-25 | agent-architect |
| ACQ-20261025-002 | STANDARD | GAME | `ArrowEngine` (Android & Web) | Thuật toán sinh bàn cờ mũi tên 2D/8-Way đảm bảo 100% giải được (DAG Topological Solvability Guarantee) | 2026-10-25 | agent-frontend |
| ACQ-20261025-003 | STANDARD | BACKEND | `Backend/src/server.ts` | Kiến trúc hợp nhất API + CMS + OLAP + Web Game Hub trên 1 tiến trình TypeScript tự động dò cổng trống `1000..10000` | 2026-10-25 | agent-backend |

---

## ACQ-20261025-001 — Giải Mã Unity 6 IL2CPP v39 Metadata & Bóc Tách UnityFS v8 Có Muối 32-Byte

- **Status**: STANDARD
- **Category**: GAME
- **Component/Module**: `scripts/extract-assets.js`
- **Created at**: 2026-10-25
- **Updated at**: 2026-10-25
- **Owner/Agent**: `agent-architect`
- **Tags**: `unity6`, `il2cpp-v39`, `unityfs-v8`, `lz4`

### Context / Problem
Các tựa game Unity 6 (`6000.3.x`) sử dụng IL2CPP Metadata v39 thường bảo vệ tệp `global-metadata.dat` bằng cách ghi đè 8 byte đầu và XOR payload, đồng thời chèn 32 byte rác trước chữ ký `UnityFS` của mọi tệp `.ab`.

### Distilled knowledge
1. Với `global-metadata.dat` v39: khôi phục 8 byte đầu thành `AF 1B B1 FA 27 00 00 00` và XOR từ offset `8` với `0x66`. Bảng `stringLiteral` tại offset `380` gồm các phần tử 4-byte (`dataIndex`), độ dài chuỗi tính bằng hiệu hai offset liên tiếp.
2. Với `*.ab` UnityFS v8 (`flags = 0x243`): bỏ qua 32 byte đầu (`offset = 32`), căn lề 16-byte tương đối (`(p - 32) % 16 === 0`) **cả trước và sau** khối `blocksInfo` nén trước khi giải nén từng block bằng LZ4.

### Evidence / Verification
- Đã trích xuất thành công 25 màn `ArrowClash`, 25 màn `OctaArrows`, 20 màn `LinkDots`, 25 màn `OneLine` và 7 bộ `Spine 2D Atlas` bằng `node scripts/extract-assets.js`.
- **Related ERR-ID**: `ERR-20261025-001`

---

## ACQ-20261025-002 — Thuật Toán Đảm Bảo 100% Bàn Cờ Mũi Tên Có Lời Giải (Reverse Peel DAG Generator)

- **Status**: STANDARD
- **Category**: GAME
- **Component/Module**: `apps/android` & `apps/web` (`ArrowBoardEngine`)
- **Created at**: 2026-10-25
- **Updated at**: 2026-10-25
- **Owner/Agent**: `agent-frontend`
- **Tags**: `tap-out`, `solvability`, `dag`, `hint-solver`

### Context / Problem
Nếu đặt hướng mũi tên ngẫu nhiên trên lưới `NxN`, rất dễ sinh ra chu trình khóa chéo (`A` chặn `B`, `B` chặn `A`) khiến người chơi không thể giải bàn cờ nếu không dùng đạo cụ Thunder.

### Current optimal solution
Khi sinh bàn cờ động hoặc kiểm tra bàn cờ, xây dựng thứ tự rút ngược (Topological Peel Order): ở mỗi bước, chọn một ô và gán hướng sao cho tia raycast đi tới mép bàn cờ chỉ đi qua các ô **đã được rút ở bước trước đó**. Nhờ vậy, luôn tồn tại ít nhất một chuỗi nước đi hợp lệ giải sạch 100% bàn cờ mà không mất tim nào, đồng thời `_hintSolver` luôn tìm được mũi tên hợp lệ trong $O(N^2)$.

---

## ACQ-20261025-003 — Kiến Trúc Hợp Nhất Backend API + CMS + OLAP + Web Game Hub Tự Dò Cổng `1000..10000`

- **Status**: STANDARD
- **Category**: BACKEND
- **Component/Module**: `Backend/src/server.ts`
- **Created at**: 2026-10-25
- **Updated at**: 2026-10-25
- **Owner/Agent**: `agent-backend`
- **Tags**: `nodejs`, `typescript`, `port-scanner`, `olap`, `cms`

### Current optimal solution
Sử dụng `net.createServer()` kiểm tra cổng trống tuần tự từ cổng ưu tiên (`4120`) trong dải `1000..10000` trước khi `listen()`. Phục vụ đồng thời REST API (`/api/v1/*`), trang quản trị CMS (`/cms`), cổng Web Game HTML5 16 chế độ (`/`) và kho game độc lập (`/games/*`) trên cùng một máy chủ giúp triệt tiêu lỗi CORS và đơn giản hóa triển khai.
