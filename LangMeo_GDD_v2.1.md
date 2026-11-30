# LÀNG MÈO V2.1 — GDD: BẢN ĐỒ LỚN + LÀNG SỐNG + TRÒ CHƠI THẬT
Chốt 30/11/2026. Ghi nhận feedback Dev: V2.0 bản đồ bé, thưa và minigame thiên về biểu diễn. V2.1 sửa đúng ba nhược điểm này, giữ nền tảng V1.1–V2.0, bản sắc 20 mèo cư dân + mèo con, isometric, OBS 9:16 và local save.

## 1. Bản đồ thực sự rộng và nhiều điểm đến
Nền bản đồ V1.2 cũ **24×26 = 624 đơn vị vuông**. V2.1 mở **42×42 = 1.764 đơn vị vuông (~2,83×)**. Có đủ 13 khu định danh, bản đồ liên thông: **nhà ở, chợ, ruộng, ao cá, bếp, xưởng, trường mèo, nhà thuốc, sân lễ hội, bến thuyền, đồi hoa, rừng tre, quảng trường**. Mỗi khu có kiến trúc low-poly, nhà/đạo cụ, đèn, ghế, đường kết nối và bảng tên; cây/hoa/đất/đường được lặp bằng instancing để giảm draw call. Khu chợ/bến/đồi mở khóa V1.2 vẫn có mục tiêu cộng đồng; thêm cảnh mở rộng nhưng không reset dữ liệu khu cũ.

**Camera:** vuốt/kéo trên canvas để di chuyển; con lăn zoom; double-click xem toàn cảnh; có 13 nút đến từng khu trong panel ngoài OBS. Bình luận `!tham cho`, `!tham ruong`, `!tham truong`, `!tham ben`, `!tham ho`, `!tham hoa`, `!tham tre`, `!tham nha`, `!tham thuoc`, `!tham xuong`, `!tham bep`, `!tham hoi`, `!tham quangtruong` để thăm khu. `!dung gieng|cau|thuyen|lo|ca|hoa|ghe|den` kích hoạt một đạo cụ. Camera mặc định vẫn dựng 9:16, không ép toàn bộ bản đồ vào một ảnh khiến mèo quá nhỏ.

## 2. Làng sống độc lập với quà tặng
20 nghề có trạm làm việc khác nhau trên bản đồ 42×42, chia nhóm đổi ca **45 giây**; nông dân tưới/thu hoạch, ngư dân câu cá, làm bánh/nấu ăn, may vá, gác đêm, trồng hoa, chơi nhạc, thợ mộc, thảo dược, đưa thư, trường/lớp, chợ, đèn, thuyền. Dụng cụ có chuyển động liên tục; mèo đang ở trạm dùng animation hợp nghề. Mèo ngủ ban đêm (trừ gác đêm), trú mưa, mèo con vẫn đi dạo, khách từ chat vẫn tối đa 10 và mèo hoang ghé chơi ~45 giây trong mỗi chu kỳ 8 phút. Mèo hoang **không** thêm vào 20 cư dân chính.

## 3. Trò chơi có luật / người chơi / điểm / người thắng / bảng Top 10
Tạo **bảng điểm V2.1 riêng lưu qua buổi** `catVillageGames21`. Người chơi nhận **100 điểm dự đoán làng miễn phí lúc vào**, điểm kiếm được từ trò chơi; **không thể nạp bằng tiền/quà TikTok, không rút hoặc quy đổi thành tiền**. Dự đoán `!cuoc 1 10` có thể dùng điểm *ảo* để đoán kết quả đua mèo; trúng nhận 2× số điểm dự đoán. Mọi trò đều có cách tham gia không cần dự đoán/đặt điểm.

| Trò | Người xem làm gì? | Điều kiện thắng | Thưởng |
|---|---|---|---|
| Đua mèo | `!chon 1-6`; `!cuoc 1 10` (tùy chọn, điểm ảo) | Mèo được chọn về nhất trong đua V1.1 | 25 điểm nếu chọn trúng; hoặc 2× điểm ảo dự đoán |
| Đua thuyền | `!thuyen 1-4`, `!cheo` lặp lại | Đội tích nhiều lượt chèo nhất | Điểm đội + điểm người chèo |
| Câu cá may mắn | `!cau`, sau đó `!giat` | Cá hiếm có điểm cao hơn; tổng điểm đứng đầu | Điểm thưởng và danh hiệu lên bảng |
| Hái hoa | `!hoa` hoặc `!hai` | Nhiều hoa/điểm nhất | Điểm + album |
| Thi nấu | `!nau` | Tổng sao chất lượng món cao nhất | Điểm + bảng thành tích |
| Boss cáo | `!danh` | Cả phòng đạt 100 sát thương | Người góp công đều nhận thưởng |
| Rương bí ẩn | `!ruong` đăng ký trước khi rương 10 phút mở | Chọn ngẫu nhiên trong người tham gia | Điểm chung + giải riêng |
| Vòng quay miễn phí | `!quay` mỗi 10 phút | Nhận ngẫu nhiên 5–75 điểm làng | Không mua lượt quay |

Lịch V1.1 vẫn giữ race 15 phút, sự kiện 90 giây/5 phút/30 phút, mèo vàng. Game V2.1 đồng bộ kết quả trận với 3D hiện có và **xếp hàng** sự kiện trùng thời điểm thay vì tự hủy vòng chơi. Điều khiển chủ kênh có nút mở từng trò để kiểm thử; màn LIVE có khung luật đang chơi, thời gian, số người, tên người đứng đầu và chiến thắng. V2.0 Top 10, nhiệm vụ ngày, album, lễ hội, thời tiết, mở khu, backup JSON còn nguyên.

## 4. Ngân sách hiệu năng / giới hạn thực tế
- Tán cây và hoa nhiều bản sao dùng `THREE.InstancedMesh`, các vật nhỏ dùng shared geometry/material; không tạo mesh mới liên tục theo frame.
- Camera mặc định chỉ thấy phần làng và cho phép khám phá; renderer vẫn tự hạ DPR theo FPS thực đo. FPS mục tiêu **30 trên GPU máy Dev**, chưa chứng nhận.
- Tài khoản và điểm vẫn là **localStorage theo trình duyệt**, chưa có backend dùng chung giữa nhiều PC hoặc định danh TikTok ký số. Đây là **giới hạn quan trọng khi LIVE nhiều thiết bị**.
- Game không có tiền thật, đổi điểm sang quà hoặc đòi donate để tham gia; kết quả sử dụng pseudo-random, không phải hệ thống thi đấu có thể kiểm toán hay gambling được quản lý.
- Kiểm thử tự động xác nhận 13 khu, tỷ lệ diện tích, 20 người chơi/cats invariant, điểm ví, giải thưởng, lưu tiến trình. **Không thể thay thế nghiệm thu bằng mắt 5 phút**.

## 5. Nghiệm thu Dev một lượt
(1) mở demo trên PC GPU ở 9:16; (2) dùng **Toàn cảnh** thấy đủ 13 bảng tên, thử kéo/zoom qua các khu, không có đất trống; (3) xem 20 mèo đi làm ở ngoài ±14 và các trạm đồ nghề chuyển động, mèo con/khách/mèo hoang khác nhóm; (4) thử đủ 6 trò bằng chat + nút mô phỏng, ghi scoreboard, thưởng ví; (5) thử rương, quay miễn phí, boss và timer; (6) reload xem Top 10/điểm và JSON backup; (7) quan sát 5 phút trên GitHub Pages hoặc local build, đo FPS thật và lỗi Console; (8) nếu muốn ra mắt thật, tiếp tục soak 2 giờ + TikFinity real-event test V2.0. **Chỉ đánh dấu đạt FPS / LIVE thật nếu có kết quả đo.**
