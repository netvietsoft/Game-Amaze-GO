# Amaze GO! (v1.35.0 Build 77) — 100% Standard XML, Color & Asset Redesign Specification

Tài liệu chuẩn hóa **100% XML, bảng màu gốc (Unity Prefab RGBA) và toàn bộ 1.883 Sprite đã cắt chuẩn** từ 64 bundle `sprite_*.ab` của game gốc **Amaze GO!**, phục vụ trực tiếp cho **Designer làm Redesign / Reskin** chỉ cần chỉnh file XML hoặc thay thế file PNG cùng kích thước là ốp vào chạy ngay trên cả Web HTML5 và Android APK/AAB.

---

## 1. Cấu Trúc Hệ Thống File XML Chuẩn Hóa

Toàn bộ giao diện (`HomeStyle3UI`, `GamePlayView`, `GameSettingStyle3UI`, `SuccessScoreResultStyle3UI`, `SkinView`) được điều khiển tự động bởi 3 file XML chuẩn:

| File XML | Đường dẫn | Vai trò cho Designer |
|---|---|---|
| **`colors.xml`** (Web & Engine) | `CONVERT/assets/config/colors.xml` | Chứa toàn bộ mã màu `<color name="...">` trích xuất chính xác từ `m_Color` trong các Unity Prefab (`prefab_ui_home`, `prefab_gameplay_view`, `prefab_ui_result`, `prefab_ui_settings`) và bảng 20 màu rắn (`arrow_palette_00..20`). |
| **`colors.xml`** (Android Native) | `CONVERT/apps/android/app/src/main/res/values/colors.xml` | Bản đồng bộ chuẩn Android Resource cho project Kotlin / Jetpack Compose / WebView. |
| **`ui_design_system.xml`** | `CONVERT/assets/config/ui_design_system.xml` | Định nghĩa cấu trúc từng màn hình (`<screen>`), ánh xạ từng thành phần UI (`data-ui-sprite="..."`) tới đường dẫn ảnh PNG, thông số 9-slice (`slice="L,B,R,T"`), kích thước gốc (`width`, `height`) và màu tint (`tint`). |
| **`sprite_manifest.xml`** | `CONVERT/assets/config/sprite_manifest.xml` | Danh mục đầy đủ **1.883 sprites** từ toàn bộ **64 bundle `sprite_*.ab`**, kèm tọa độ cắt (`x, y, w, h`), 9-slice border (`slice="L,B,R,T"`), và tâm (`pivot="px,py"`). |

---

## 2. Công Cụ Trực Quan Cho Designer: **🎨 XML & Asset Redesign Studio**

Ngay trên thanh Top Bar của màn hình Home (`http://localhost:4120/`), bấm nút **`XML UI`** để mở **🎨 XML & Asset Redesign Studio**:
1. **Tab `colors.xml`**: Chỉnh màu trực tiếp bằng Color Picker cho từng token `<color name="...">` và xem giao diện + màu rắn trên bàn chơi đổi màu **real-time**.
2. **Tab `ui_design_system.xml`**: Kiểm tra từng `data-ui-sprite` đang gắn với file PNG nào, kích thước bao nhiêu, thông số 9-slice ra sao.
3. **Tab `Export XML` / Nút `Download XML`**: Xuất ngay file `colors.xml` mới sau khi phối màu xong để bàn giao cho Developer.

---

## 3. Bảng Màu Chuẩn 100% Từ Unity Prefab (`colors.xml`)

| Tên Token (`<color name="...">`) | Mã Hex Gốc | Vị Trí Sử Dụng Trong Prefab Gốc |
|---|---|---|
| `home_bg_main` | `#FCECD5` | Nền chính ấm màu kem của `HomeStyle3UI` (`prefab_ui_home`) |
| `home_bg_arrow_flow` | `#F1E3CD` | Họa tiết mũi tên chìm `Style3ArrowFlow.png` trên nền Home |
| `top_btn_shadow` | `#EF8A31` | Đổ bóng cam 3D `Style3ShadowHeight90.png` dưới các nút tròn Top Bar |
| `top_btn_icon` | `#C6894E` | Màu icon bánh răng `Style3SettingBtnIcon.png` |
| `top_pill_bg` | `#FFF9EE` | Nền thanh năng lượng / tiền vàng `Style3EnergageBg.png` |
| `top_streak_gold` | `#FFC133` | Vương miện chuỗi thắng `Style3WinningstreakCrown.png` |
| `card_outline_warm` | `#EFAD6D` | Viền khung thẻ chế độ chơi `DaliyTroyphBgoutline.png` |
| `card_daily_btn_green` | `#22B573` | Nút xanh lá `Style3BtnSmall.png` trên thẻ Daily / Shark / 16 Modes |
| `card_cube_btn_orange` | `#EF8A31` | Nút cam `CommonBtnSmall.png` trên thẻ 3D Cube / Arrow Clash |
| `goal_track_bg` | `#F2D0B0` | Khung nền bản đồ Saga `goal_bg.png` (`GoalMapItemStyle3`) |
| `goal_node_outer` | `#EFDCC5` | Nền ô màn chơi thường `goal_icon_bg.png` |
| `goal_node_inner` | `#C07937` | Viền trong ô màn chơi `goal_icon_bg.png` |
| `goal_node_active` | `#DF8E46` | Ô màn chơi hiện tại `goal_icon_fill.png` |
| `goal_tarot_purple` | `#9E54CD` | Ô mốc thưởng Tarot `icon_taluo_logo_2_s_bg.png` |
| `btn_play_main` | `#1D5CDC` | Nút lớn `PlayBtn` (`Style3BtnCommon.png` `900×148`) |
| `btn_play_shadow` | `#123E96` | Đế 3D xanh đậm `Style3ShadowA.png` của `PlayBtn` |
| `btn_play_streak_tag` | `#249C6B` | Nhãn chuỗi thắng `Style3WinningstreakBtn.png` gắn trong `PlayBtn` |
| `btn_onelife_main` | `#8A3BF5` | Nút lớn `OneLifeBtn` (`Style3BtnCommon.png` `900×148` tím) |
| `btn_onelife_shadow` | `#581CA8` | Đế 3D tím đậm `Style3ShadowA.png` của `OneLifeBtn` |
| `gp_bg_cream` | `#FEF9ED` | Nền bàn chơi `GamePlayView` (`prefab_gameplay_view`) |
| `gp_top_text` | `#39200D` | Chữ tiêu đề `Level X` và tiêu đề Popup (`#39200D`) |
| `gp_heart_active` | `#E46539` | Trái tim mạng sống `CommonIconHeart1.png` trên thanh `HeartView` |
| `gp_booster_bg` | `#FEF9ED` | Nền nút Booster tròn `Style3GameBtnBg.png` (`198×198`) |
| `gp_booster_shadow` | `#DFC7A7` | Đế bóng nút Booster `Style3ShaodwB.png` (`198×198`) |
| `gp_zoom_bar_bg` | `#C0B49F` | Thanh trượt Zoom dọc `BarBg.png` bên phải bàn chơi |
| `dialog_bg_cream` | `#FFFBF2` | Khung nền Popup `Style3DialogBg.png` (`972×1064`) |
| `dialog_area_beige` | `#F3E2C7` | Vùng nội dung trong Popup `Style3DialogAreaBg.png` |

---

## 4. Danh Sách Sprite Chủ Đạo Theo Màn Hình (Để Designer Thay Thế 1:1)

Tất cả ảnh nằm tại `CONVERT/assets/images/sprites_extracted/`. Khi thiết kế lại (Redesign), Designer chỉ cần xuất file PNG **giữ nguyên tên file và kích thước chuẩn** dưới đây:

### 4.1. Màn Hình Chính (`HomeStyle3UI` — `prefab_ui_home`)
- `logo.png` (`559×167`): Logo thương hiệu chính giữa màn hình Home.
- `Style3ArrowFlow.png` (`1080×1080`): Họa tiết các mũi tên chìm lặp lại trên nền Home.
- `Style3CircleBtn.png` (`90×90`) + `Style3ShadowHeight90.png` (`90×90`): Nút tròn góc trên bên trái.
- `Style3SettingBtnIcon.png` (`54×57`): Icon bánh răng Cài đặt.
- `Style3EnergageBg.png` (`256×84`, 9-slice `39,0,41,0`): Khung viên thuốc hiển thị Chuỗi thắng / Xu / Mạng.
- `Style3WinningstreakCrown.png` (`60×51`): Vương miện vàng chuỗi thắng.
- `CommonCoin.png` (`48×48`) + `CommonBtnAdd.png` (`56×56`): Đồng xu vàng và nút dấu cộng.
- `Style3HeartWater.png` (`76×67`): Trái tim mạng sống trên thanh Top Bar.
- **Bộ 5 Thẻ Chế Độ Chơi (Tỷ lệ chuẩn `492×640` = `1 : 1.30`, đứng độc lập không chồng chéo)**:
  1. `HomeDaiyCardWhiteUnLock.png` (`240×314`) + `DailyTrophy01.png` (`114×118`): Thẻ Daily Challenge.
  2. `Card_Cube1.png` (`240×314`) + `sprite_home__cube.png` (`159×182`) + `NewTag.png` (`90×48`): Thẻ 3D Arrow Cube.
  3. `SharkCard.png` (`240×314`): Thẻ Boss & Shark Rush.
  4. `clash_entrance_bg.png` (`240×314`): Thẻ Arrow Clash.
  5. `octa_entrance_bg.png` (`240×314`): Thẻ Octa & 16 Modes.
  - Khung viền chung: `DaliyTroyphBgoutline.png` (`244×318`, 9-slice `61,61,61,61`).
- **Bản đồ Saga (`GoalMapItemStyle3`)**:
  - `goal_bg.png` (`64×146`), `goal_icon_bg.png` (`99×99`), `goal_icon_fill.png` (`89×89`), `icon_taluo_logo_2_s.png` (`86×87` - mốc Tarot), `home_bar_icon_2.png` (`96×96` - mốc Topic Chess).
- **2 Nút Bấm Lớn Xếp Chồng Ở Đáy (`900×148`)**:
  - `Style3BtnCommon.png` (`468×148`, 9-slice `70,0,70,0`) + `Style3ShadowA.png` (`468×148`) + `Style3BtnEff.png` (`312×148`).
  - `death_home_btn_icon.png` (`82×66`): Icon đầu lâu trái tim trên nút `OneLifeBtn`.

### 4.2. Màn Hình Chơi Game (`GamePlayView` — `prefab_gameplay_view`)
- **Top HUD**:
  - `Style3CircleBtn.png` (`90×90`) + `Style3ShaodwB.png` (`198×198`).
  - `CommonIconBack.png` (`72×72`), `CommonIconSkin.png` (`72×72`), `CommonIconSet.png` (`72×72`).
  - `CommonIconHeart1.png` (`46×54`): 3 trái tim mạng sống trên thanh `HeartView`.
  - `ProgressNumIcon.png` (`51×29`): Icon mũi tên cạnh bộ đếm `Arrows: X/Y`.
- **Thanh Zoom Dọc Bên Phải (`ZoomSliderView`)**:
  - `Slider_Bg.png` (`56×272`), `BarBg.png` (`20×154`), `PlusIcon.png` (`28×28`), `MinusIcon.png` (`28×28`).
- **3 Nút Booster Ở Đáy (`PropView`)**:
  - `Style3GameBtnBg.png` (`198×198`) + `Style3ShaodwB.png` (`198×198`).
  - `Style3GameHintBtnIcon.png` (`96×96`): Nút Gợi ý (Hint).
  - `propbtnbg.png` (`198×198`) + `thundericongame.png` (`94×98`): Nút Sét (Thunder).
  - `Style3GameBtnAssistline.png` (`96×96`): Nút Tia ngắm (Assist Line).

### 4.3. Các Hộp Thoại (`GameSettingStyle3UI`, `SkinView`, `SuccessScoreResultStyle3UI`)
- `Style3DialogBg.png` (`972×1064`, 9-slice `138,140,127,165`): Khung nền Popup.
- `Style3DialogAreaBg.png` (`900×644`, 9-slice `66,57,62,67`): Khung vùng nội dung trong Popup.
- `Style3CloseBtn.png` (`44×44`): Nút đóng Popup.
- `Style3SoundIcon.png` (`90×90`), `Style3VibrationIcon.png` (`90×90`): Icon Âm thanh & Rung.
- `Common_ColorYellow.png`, `Common_ColorGreen.png`, `Common_ColorBlue.png`, `Common_ColorDark.png` (`206×214`): 4 ô chọn giao diện màu trong `SkinView`.
- `topbg.png` (`567×127`), `StarStyle3_2.png` (`91×91`), `Settlement_iocn_s_style3.png` (`210×184`), `result_hint_style3.png` (`80×80`), `result_aim_style3.png` (`80×80`): Bộ tài nguyên màn hình Chiến thắng (`SuccessScoreResultStyle3UI`).
