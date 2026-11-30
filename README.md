# 🐱 Cat Village LIVE — V2.0 Release Candidate

Một thế giới làng mèo 3D isometric 9:16 cho TikTok LIVE: **20 mèo cư dân cố định + 1 mèo con**, các khu mở khóa, nghề, mini-game, hội làng, nhiệm vụ, Top 10 và bộ sưu tập. V1.1–V1.2 không bị thay bằng game khác. Tương tác bình luận và like luôn miễn phí.

**Demo:** https://dvsoai.github.io/cat-village-live/

**V2.0 Release Candidate ≠ LIVE đã nghiệm thu:** GitHub Actions có thể xác nhận test/build/deploy, nhưng 30 FPS thực tế, trình duyệt chạy 2 giờ và dữ liệu TikTok LIVE từ tài khoản Dev phải được thử trên máy phát. Không gọi V2.0 “production verified” cho đến khi hoàn thành các bước đó.

## Phát LIVE trong 8 bước

1. **Chuẩn bị máy:** PC có GPU + trình duyệt Chrome/Edge cập nhật, OBS hoặc TikTok LIVE Studio. Đặt output dọc **1080×1920** ở OBS / Studio; dùng 30 FPS đầu ra ban đầu.
2. **Mở TikTok LIVE:** Dùng tài khoản của Dev bắt đầu LIVE thật qua TikTok LIVE Studio hoặc luồng được cấp quyền. Không nhập mật khẩu/token/stream key vào game hoặc gửi cho ChatGPT.
3. **Chạy TikFinity Desktop cùng máy:** cài và đăng nhập TikFinity theo hướng dẫn nhà cung cấp https://tikfinity.zerody.one/tiktok/chatbot , tại Setup nhập **@username TikTok của Dev**, nhấn Connect TikTok LIVE. Event API cục bộ: `ws://localhost:21213/`.
4. **Mở game:** ưu tiên chạy local nếu Browser Source HTTPS không truy cập được WebSocket localhost:
   ```sh
   git clone https://github.com/DVSoai/cat-village-live.git
   cd cat-village-live
   npm install
   npm run dev -- --host 127.0.0.1
   ```
   Mở URL mà Vite in ra (thường `http://localhost:5173/cat-village-live/`). Nếu URL thực khác, dùng đúng địa chỉ terminal.
5. **Kiểm tra kết nối:** tại **Trạm điều khiển**, giữ URL `ws://localhost:21213/` rồi bấm **Kết nối LIVE**. Chờ trạng thái “Đã kết nối”. Dùng tài khoản thứ hai chat thật, like và thử quà nhỏ để kiểm chứng dữ liệu vào game, không chỉ WebSocket connected.
6. **Cấu hình chủ kênh:** mở **🎛️ V2.0 — Bảng vận hành LIVE**; quyết định bật/tắt đọc tên, ẩn tên, tạm dừng sự kiện; bấm **💾 Xuất JSON** sao lưu trước khi phát; kiểm tra Top 10 và mục tiêu ngày.
7. **Dựng khung 9:16:** trong OBS dùng Window Capture crop **chỉ khung game** (bảng điều khiển ngoài khung), hoặc Browser Source ở URL `http://localhost:5173/cat-village-live/?overlay=1&autolive=1`, width **1080**, height **1920**. Đặt game dưới lớp thông báo/chat của TikTok Studio; tránh che HUD. Nếu dùng Browser Source khác với cửa sổ điều khiển, **state cục bộ có thể tách biệt** — không giả định đồng bộ giữa hai browser context.
8. **Kiểm tra trước khi lên sóng chính:** đọc **FPS đo** trong bảng điều khiển trong ít nhất 5 phút, sau đó thử chạy liên tục **2 giờ**; xem mèo có bị kẹt, event 90 giây/5 phút/30 phút có nổ đúng, OBS có báo dropped frames. Thử ngắt/kết nối lại TikFinity, reload vẫn giữ điểm và album; kiểm tra một gift combo kết thúc chỉ tính một lần. Nếu chưa đạt ≥30 FPS trung bình ổn định trên GPU Dev thì chưa cho bản “LIVE verified”.

## Bảng điều khiển (operator)
- **Xướng tên:** mặc định **tắt**. Bật bằng checkbox và đảm bảo thiết bị có giọng Việt; trình duyệt thường cần thao tác để cho phép phát âm.
- **Ẩn tên:** che các vùng thông báo có thể lộ tên trên khung live; dữ liệu điểm/album lưu tại trình duyệt không bị xóa.
- **Tạm dừng sự kiện:** đóng băng lịch event có timer, vẫn giữ renderer hoạt động; khi resume dịch các mốc theo thời gian tạm dừng.
- **Reset nhiệm vụ ngày:** cần xác nhận; chỉ reset đếm nhiệm vụ ngày, không xóa điểm.
- **Sao lưu:** xuất JSON chỉ gồm 6 key dữ liệu gameplay, nhập tối đa 2 MB có xác thực schema, tự tạo bản sao lưu trước import và nút khôi phục gần nhất. **Không sao lưu TikTok token**.
- **Bằng chứng chất lượng:** bấm **📊 Xuất báo cáo FPS/2 giờ** sau một phiên thử trên máy GPU Dev. Tệp JSON chứa FPS thấp nhất/trung bình, thời gian, số lần khựng hình, sự kiện 90 giây/5 phút/30 phút và lỗi JavaScript; không chứa tên người xem. Đây là số đo **trình duyệt đang chạy**, không phải số giả lập.
- Bảng QA riêng cho 20 mèo + kitten có 9 tư thế và 6 biểu cảm; chế độ một-mèo-chỉ-dùng-để-kiểm-thử nằm ngoài khung LIVE.

## Lệnh chat miễn phí
`!an`, `!vuot`, `!hat`, `!nhay`, `!chup`, `!tham`, `!choan`, `!baove`, `!cam`, `!xanh` · `!chon 1-6` (đua mèo) · `!thuyen 1-4` (đua thuyền) · `cau`, `giat`, `!hoa` · `!trungthu`, `!tet`, `!noel`, `!halloween` · `!duoi`, `!che`, `!tim`.

Mini-game câu cá, hái hoa, đua thuyền, rương; ngày/đêm và mưa/sương/cầu vồng; 3 khu mới mở bằng đóng góp cộng đồng; cấp làng Lv1–10, 20 mèo, 12 hoa, 8 cá và 10 món ăn.

## Kiểm thử và chất lượng
```sh
npm install
node --test tests/*.test.js
npm run build
```
GitHub Actions tại https://github.com/DVSoai/cat-village-live/actions tự kiểm thử, build và deploy Pages. Bài **2 giờ thời gian ảo** kiểm tra luồng timer/persist, **không** chứng minh browser sống sót 2 giờ. DPR giảm khi FPS đo thấp, không phải cam kết 30 FPS trên mọi thiết bị.

## Dữ liệu, an toàn và giới hạn
- Điểm, streak và tiến độ hiện chỉ lưu **localStorage** trên cùng browser/origin; chưa có backend đa máy, chưa xác thực định danh tài khoản người xem. Không lưu token, mật khẩu hay stream key.
- TikFinity chạy ở cùng máy livestream. Endpoint `ws://localhost:21213/` được công bố trong tài liệu nhà cung cấp; nếu HTTPS Page bị chặn truy cập localhost, dùng Vite local thay vì tắt bảo mật browser toàn cục.
- Quà được phân loại theo metadata `diamondCount` và tên quà; không hard-code giá quà làm giá thương mại cố định. Quà rose và combo được xử lý sau `repeatEnd`.
- Lỗi mạng tự retry, nhưng chưa được nghiệm thu với phiên thực tế Dev.
- V2.0 GDD: [LangMeo_GDD_v2.md](./LangMeo_GDD_v2.md). Hướng dẫn V1.2 còn ở [docs/V1.2-release-and-TikFinity.md](./docs/V1.2-release-and-TikFinity.md).

## Acceptance trước khi công bố LIVE verified
[ ] Máy GPU Dev đo FPS ≥30 với khung 9:16 và 20 mèo + NPC phụ  
[ ] Browser/OBS chạy **2 giờ thật**, không console error / event mất lịch / memory leak  
[ ] LIVE TikTok thử chat, like, follow, rose, combo gift, ngắt/kết nối lại  
[ ] Sao lưu JSON, restore sau reload, Top 10 và các bộ sưu tập còn nguyên  
[ ] Screenshot OBS 1080×1920 không chồng HUD; kiểm tra privacy & voice

