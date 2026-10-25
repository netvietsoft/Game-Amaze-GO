# AGENTS.md — HIẾN PHÁP DÀNH CHO TẤT CẢ AI AGENT (CANONICAL RUNTIME LAW)

Phiên bản: **2.1.2** (Development Workspace Standard — Design-Gated + Reconstruction + Project Knowledge Learning Loop)
Dự án: **NextAI Amaze GO! (`com.nextai.amaze`)**

## 1. Thứ Tự Đọc Bắt Buộc Trước Khi Thực Hiện Task (Start Protocol)
1. Đọc [README.md](./README.md)
2. Đọc `AGENTS.md` (tài liệu này)
3. Đọc [Docs/rules.md](./Docs/rules.md)
4. Đọc [PROJECT_ERROR.md](./PROJECT_ERROR.md) và tra cứu theo module, error signature, dependency của task
5. Đọc [ACQUIREMENTS.md](./ACQUIREMENTS.md) và áp dụng các entry `VALIDATED`/`STANDARD` liên quan
6. Đọc [.ai/project.yaml](./.ai/project.yaml), [.ai/agents.yaml](./.ai/agents.yaml), [.ai/state.json](./.ai/state.json) và [.ai/locks.json](./.ai/locks.json)
7. Đọc tài liệu Architecture, Contract, Spec và Design System liên quan trong `Docs/`
8. Kiểm tra `git status` và branch hiện hành trước khi ghi file
9. Đọc [UPDATETODOS.md](./UPDATETODOS.md), [PROJECT_MEMORY.md](./PROJECT_MEMORY.md), [TASK_LOG.md](./TASK_LOG.md)
10. Mọi trao đổi với Chủ tịch Tony phải tuân thủ tuyệt đối luật tại `../VAN-HANH/Development_Workspace_Standard_V2.1_Design_Gated 29-9-2026.txt`. Tuyệt đối cấm báo cáo sai sự thật.

## 2. 24 Luật Cứng (Hard Rules)
1. Không sửa code/config/data khi chưa có `TASK ID` (hoặc `INCIDENT ID`).
2. Không sửa file ngoài phạm vi `files_allowed` của task.
3. Không sửa file đang bị khóa trong `.ai/locks.json`.
4. Không thao tác trực tiếp trên nhánh `main` mà không qua kiểm định.
5. Không sửa kết quả kỳ vọng của test chỉ để làm test xanh (`NEVER change expected test results merely to make tests pass`).
6. Không xóa test đang lỗi.
7. Không skip/disable test khi chưa có phê duyệt.
8. Không tắt lint, typecheck hoặc security scan.
9. Không cài thêm dependency ngoài `LIBRARY.MD` nếu không có lý do chính đáng và ADR.
10. Không thay đổi kiến trúc khi chưa có ADR trong `Docs/ADR/`.
11. Không thay đổi schema cơ sở dữ liệu mà không có script migration/rollback.
12. Không để lộ secret, private key, production token trong code, log hoặc tài liệu.
13. Không tự động chạy lệnh Git hủy diệt (`git reset --hard`, `git clean -fd`).
14. Không `git push --force`.
15. Luôn chạy verification (build/test/parity) trước khi tạo checkpoint commit.
16. Luôn cập nhật trạng thái task trong `.ai/state.json` và `UPDATETODOS.md`.
17. Luôn cập nhật `Docs/Changelog/CHANGELOG.md` cho mọi thay đổi có ý nghĩa.
18. Luôn tạo handoff trong `.ai/handoffs/` khi kết thúc phiên làm việc.
19. Dừng vòng lặp tự sửa sau tối đa `max_fix_cycles: 5`.
20. Không đoán mò trạng thái dự án; phải kiểm tra code, docs và dữ liệu thực tế.
21. Luôn đọc `PROJECT_ERROR.md` và `ACQUIREMENTS.md` trước khi lập kế hoạch.
22. Không đánh dấu lỗi `RESOLVED` nếu chưa có kiểm chứng lặp lại được và guardrail phòng ngừa.
23. Cập nhật tri thức dự án bền vững trong cùng đợt thay đổi khi phát hiện lỗi hoặc bài học mới.
24. Loại bỏ 100% tên thương hiệu gốc (`oakever`, `learnings`, `meevii`, `dailyinnovation`, `beatles`, `maticoo`, `flowx`) khỏi mã nguồn sản phẩm và thay bằng hệ sinh thái `nextai` (`com.nextai.amaze`, `NextAI Global`, `nextai.solution`, `nextai.technology`).
