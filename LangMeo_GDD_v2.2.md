# GDD V2.2 — LIVE-FIRST: NGƯỜI XEM PHẢI THẤY GAME TRONG 9:16
Chốt 30/11/2026 · Triển khai trên Three.js/Vite, không thay thế 20 cư dân + mèo con cũ, nghề, vùng bản đồ 42×42 hay save V1.1–V2.1.

## 1. Điều được nghiên cứu công khai và điều chỉ là giả thuyết
Đã kiểm tra nguồn công khai:
- [Livecade Territory War](https://github.com/livecade/territory-war-tiktok-live-game) mô tả người xem chọn đội qua chat, được bóng mang ảnh hồ sơ, bóng đi trên đất và tô màu vùng chiếm, kết thúc theo thời gian và hiện đội thắng.
- [TT Interactive — Best TikTok LIVE Games (2026)](https://wgmojo.gg/widgets/best-tiktok-live-games/) liệt kê Territory War (ảnh người xem), Marble Race (quà tăng tốc và vật cản), Tower War, cùng cách ánh xạ quà có thể tùy chỉnh.
- [Livecade Tower War](https://livecade.itch.io/tower-war) mô tả bình luận miễn phí tăng tháp, quà làm đổ/cướp ô, tên người chơi được hiện trên sân chơi, chiến thắng rõ ràng.
- [TikFinity Official Event API](https://tikfinity.zerody.one/tiktok/obsoverlays): WebSocket cục bộ `ws://localhost:21213/`, TikFinity Desktop cùng máy và sự kiện chat, gift, like, follow.

Những điều trên **chứng minh các format/feature có nhà cung cấp công bố**, không chứng minh tỷ lệ giữ chân, doanh thu, con số người đồng thời hoặc thứ hạng viral. “3 dòng luật / 1 nhân vật mỗi người / phản hồi trong 3 giây” là **quyết định thiết kế do Dev đưa ra**, không phải số liệu nghiên cứu thống kê. Các tên “Miu Live”, “Chùa Online” và con số 800 người trong brief không được xác minh độc lập trong lượt này.

## 2. Sân chơi thực sự nằm trong LIVE
- Màn hình dọc 9:16 dùng **`v22-layer` thường trực phủ bên trong chính `.screen`**, không nằm trong panel. HUD cũ V1.1–V2.1 được ẩn về mặt hiển thị ở chế độ V2.2 để không chồng, nhưng **logic gameplay và lưu dữ liệu cũ vẫn chạy**.
- Đầu trang có **thanh HP boss cáo 400**, đồng hồ territory 02:00, race 02:00, boss 05:00.
- Trung tâm có **lưới đất 12×14** Cam/Xanh, **6 làn đua mèo động với vật cản**, khu mèo con có **avatar TikTok + tên**. Đất trong scene Three.js 42×42 cũng được tô bằng **168 ô InstancedMesh**, không chỉ tô ở HTML.
- Footer hiện **luật 1–2 dòng**, Miu nói, câu đố 5 phút, Top 3 tích lũy. Người mới tham gia, quà, follow, người thắng, mèo trượt hiện **banner rõ 3–6 giây**.
- Sân chơi 2D Canvas2D (giới hạn cập nhật ~24 FPS) được dùng ở giữa scene 3D, không thêm hàng trăm rig 3D nặng. Cảnh 3D bên dưới vẫn hoạt động.

## 3. Người xem có mèo con của riêng mình
- Bình luận bất kỳ: tạo/nhớ hồ sơ cá nhân từ tên (thực tế WebSocket TikFinity) và hiển thị một mèo con có tên, avatar đã lọc HTTPS trong khung. Động tác ngẫu nhiên/nhấp nhô, like nhảy, follow xuất hiện banner chào to và Miu gọi tên nếu chủ kênh bật TTS.
- Tối đa **800 actor mèo khách đang được theo dõi trong bộ nhớ**; để bảo vệ FPS **hiển thị tối đa 14 avatar/mèo con tại một thời điểm rồi xoay vòng sau mỗi 7 giây**. Hồ sơ tính điểm được lưu riêng (tối đa 1200). Đây không phải 800 rig 3D render đồng thời; nếu Dev cần 800 trên màn cùng lúc phải có crowd LOD + thử GPU riêng.
- Mỗi mèo khách **không làm thay đổi 20 cư dân cố định** hoặc NPC mèo con cốt truyện.

## 4. Territory War mèo
- `!cam` / `!xanh` chọn đội. Chat thường tô 1 ô miễn phí; like góp ô và làm mèo con nhảy.
- Hoa hồng: **+1 ô mỗi hoa** (quà combo tính sau repeatEnd); quà lớn: **nhiều ô** và hiệu ứng; đội nhiều ô sau **2 phút** thắng, hiện banner lớn và tích lũy số lần thắng qua phiên. Bản đồ 3D và map scoreboard dùng cùng trạng thái.
- Đây là phương án đơn giản (chọn ô có thể đổi màu), **khác chiến thuật “bóng đi tới biên rồi tô” của một số game trên thị trường**; animation bóng/kitten tượng trưng kết quả người xem tác động, cần thêm AI frontier nếu muốn mô phỏng Territory War nguyên bản.

## 5. Marble Race mèo
- Vòng **2 phút** tự chạy liên tục, 6 mèo xuống đường đua với vật cản và phần trăm tiến độ.
- `!chon 1-6` chọn mèo cho khán giả. Quà sau khi đã chọn **tăng tốc mèo của mình**. Gift có tên `Banana`/`Chuối` hoặc `!banana` miễn phí (giới hạn 1 lần/người/vòng) tạo chướng ngại làm giảm tiến độ mèo dẫn đầu.
- Hết giờ: tính mèo đầu bảng, phát banner thắng, gọi tên người chọn đúng, **+35 điểm thành tích** và lưu Top 3/Top 10 theo hồ sơ game V2.2.

## 6. Raid Boss cáo
- Thanh máu 400/400 HP **luôn hiển thị ở đầu khung LIVE** và đếm ngược 5 phút. Người xem `!danh` đánh **12 sát thương miễn phí**. Quà gây sát thương theo coins có giới hạn, không tước quyền tham gia miễn phí.
- Boss chết: mưa cá vàng + thông báo nhận rương; người tham gia trong lượt được cộng điểm cộng đồng trong V2.2 (không tự chuyển thành vật phẩm V2.1 khi chưa có cầu nối).
- Boss tự hồi sinh cuối mốc 5 phút nếu sống sót/đã bị hạ, trò không bị đứng hình.

## 7. Miu nói và câu đố
- Miu dùng **phản hồi mẫu được kiểm soát**, không tự suy luận như một chatbot AI. Chat làm thay đổi bubble, câu có dấu hỏi nhận lời đáp ngắn theo thư viện; giọng `vi-VN` qua `speechSynthesis` **chỉ khi broadcaster bật âm thanh**, hạn chế 1 lượt phát mỗi ~3,5 giây để tránh spam.
- Mỗi 5 phút có một câu đố tiếng Việt (các câu hỏi cố định, có đáp án), đúng đầu tiên thắng **+45 điểm**, hiện tên to, Miu gọi tên bằng TTS nếu bật.

## 8. Sự kiện TikTok, giới hạn và nghiệm thu
- TikFinity gửi `chat/like/follow/gift`; chống spam, avatar HTTPS, giới hạn độ dài nickname, combo gift đã xử lý bởi V2.0. Riêng gift name được giữ qua adapter để phân biệt Banana.
- Lưu tiến độ `catVillageLive22` vào localStorage cùng các key cũ; có thể thêm vào JSON backup. **Chưa có đồng bộ backend xuyên máy, chưa thử TikTok LIVE của Dev**.
- Kiểm tra Dev: (1) Chỉ mở video 9:16 thấy boss, 3 timer, Cam/Xanh, 6 mèo đang chạy, Miu, luật và Top3 trong **3 giây đầu**; (2) thử chat → mèo con tên/avatar; (3) like → nhảy; (4) follow → banner; (5) chat !cam/!xanh + gifts → đất đổi màu thật; (6) !chon & gift Banana → mèo tiến/trượt; (7) !danh → HP giảm, tới 0 có mưa cá; (8) câu đố Miu 5 phút và một người trả lời đúng; (9) reload bảo toàn Top, wins; (10) FPS đo trên GPU Dev và 5 phút kiểm tra HUD thực bằng mắt.
- Test Node/CI chỉ chứng minh **logic và build**, không chứng minh UI đọc được trên thiết bị, FPS≥30, 800 người thực hay TikFinity LIVE thật.
