# 🐱 Cat Village LIVE — V2.0 Release Candidate

Một thế giới làng mèo 3D isometric 9:16 cho TikTok LIVE: **20 mèo cư dân cố định + 1 mèo con**, các khu mở khóa, nghề, mini-game, hội làng, nhiệm vụ, Top 10 và bộ sưu tập. V1.1–V1.2 không bị thay bằng game khác. Tương tác bình luận và like luôn miễn phí.

**Demo:** https://dvsoai.github.io/cat-village-live/

**V2.0 Release Candidate ≠ LIVE đã nghiệm thu:** GitHub Actions có thể xác nhận test/build/deploy, nhưng 30 FPS thực tế, trình duyệt chạy 2 giờ và dữ liệu TikTok LIVE từ tài khoản Dev phải được thử trên máy phát. Không gọi V2.0 “production verified” cho đến khi hoàn thành các bước đó.

## 📺 V2.2 — Sân chơi hiển thị THẬT trong LIVE 9:16

**Vấn đề V2.1:** những chức năng quan trọng chủ yếu xuất hiện ở panel bên ngoài khung phát sóng. **V2.2 sửa bằng một overlay luôn hiển thị bên trong chính khung 9:16**, không phụ thuộc việc OBS có crop panel hay không.

Khi mở demo, bạn thấy ngay **HP BOSS CÁO 400**, **3 đồng hồ**, **lưới đất Cam/Xanh**, **6 mèo chạy xuống đường đua 2 phút có chướng ngại**, **mèo con mang tên/avatar người xem**, **Miu trả lời và đố vui 5 phút/lần**, **luật một–hai dòng và Top 3**. Bản đồ 42×42 Three.js vẫn hoạt động phía sau; **168 ô đất InstancedMesh đổi màu thật** khi giao tranh.

**Lệnh dành cho người xem:** bình luận bất kỳ để có mèo con mang tên; `!cam`/`!xanh` chọn đội; `!chon 1-6` chọn mèo đua; `!danh` đánh boss 12 HP miễn phí; `!banana` tạo vật cản miễn phí (mỗi người một lần/vòng); trả lời câu đố Miu trực tiếp trong chat. Like cho mèo con nhảy, follow được chào tên lớn, rose tô đất, quà lớn chiếm nhiều ô và gây sát thương, gift Banana/Chuối làm mèo dẫn đầu trượt. Hoàn toàn **có cách tham gia không trả tiền**.

**Thử thấy ngay:** mở panel `📺 V2.2 — Thử HIỆU ỨNG ngay trong khung 9:16` và bấm lần lượt Chat, Like, Follow, Chiếm đất, Rose, Boss mèo, Đua, Chuối, Boss, Câu đố. **Phản hồi nhìn thấy trong khung video ở bên trái**, không chỉ là text ở panel.

**Hiệu năng có giới hạn công khai:** lưu tối đa 1200 hồ sơ người xem và 800 mèo con tạm trong phiên, **chỉ vẽ 14 mèo con có tên/avatar cùng lúc và luân phiên** để giữ ngân sách FPS. Đây không phải hiển thị 800 model 3D cùng lúc. Voice Miu là **phản hồi mẫu có kiểm soát**, không phải AI chatbot hiểu mọi câu; TTS tiếng Việt chỉ bật khi chủ kênh chủ động bật và rate-limit 3,5 giây. Tất cả kết quả thắng/thua đều tính điểm và lưu localStorage; chưa phải server đa thiết bị.

**Nguồn và GDD:** [LangMeo_GDD_v2.2.md](./LangMeo_GDD_v2.2.md). Ví dụ công khai từ [Livecade Territory War](https://github.com/livecade/territory-war-tiktok-live-game), [Livecade Tower War](https://livecade.itch.io/tower-war), [TT Interactive](https://wgmojo.gg/widgets/best-tiktok-live-games/), [TikFinity Event API](https://tikfinity.zerody.one/tiktok/obsoverlays). Không có số liệu kiểm chứng riêng về tỷ lệ giữ chân.

## 🗺️ V2.1 — Bản đồ lớn + Làng sống + Trò chơi có điểm

- **Thế giới 42×42 (1.764 đơn vị²)**, mở rộng từ 24×26 (624 đơn vị²): lớn **2,83 lần** về diện tích. Có **13 khu**: nhà ở, chợ, ruộng, ao cá, bếp, xưởng, trường mèo, nhà thuốc, sân lễ hội, bến thuyền, đồi hoa, rừng tre, quảng trường. Mỗi khu có kiến trúc, đường, đèn và đồ đạc; hoa/cây tái sử dụng InstancedMesh.
- Kéo chuột hoặc vuốt trên khung game để **di chuyển camera**, cuộn để **zoom**, nhấp đúp để xem toàn cảnh; trong bảng điều khiển có **13 nút chọn khu**. Người xem có thể chat `!tham cho`, `!tham ruong`, `!tham ben`, `!tham truong`, `!tham ho`, `!tham hoa`, `!tham tre` hoặc `!dung gieng`, `!dung ca`, `!dung ghe` để tương tác.
- **20 nghề** làm việc theo lịch 45 giây ở đúng các khu; đồ nghề động cho nông dân, thợ câu, nướng bánh, may, nhạc công, nhà thuốc, chợ, thư viện, đua thuyền và gác đêm. Mèo con & khách tạm giữ nguyên; thêm **mèo hoang không thường trú** thỉnh thoảng đi lạc.
- **Trò chơi chat có luật, điểm, kết quả và Top 10 lưu qua phiên:** `!chon 1-6` / `!cuoc 1 10` (dự đoán bằng điểm miễn phí), `!thuyen 1-4` + `!cheo`, `!cau` + `!giat`, `!hoa` / `!hai`, `!nau`, `!danh`, `!ruong`, `!quay`, `!bang`. Bảng điều khiển cho chủ kênh có nút mở từng trò để kiểm tra; trong khung LIVE có luật và đồng hồ.
- **Điểm dự đoán là điểm ảo miễn phí**, không mua bằng TikTok coin, không thể đổi sang tiền, hàng hóa hoặc phần thưởng giá trị thực. Mọi trò có lệnh tham gia miễn phí; không bắt buộc dùng điểm dự đoán.
- Tiến độ game V2.1 lưu ở `catVillageGames21`, được đưa vào sao lưu JSON V2.0. **LocalStorage không đồng bộ giữa các trình duyệt**; LIVE nhiều máy cần một backend trước khi vận hành chuyên nghiệp.

**GDD mới:** [LangMeo_GDD_v2.1.md](./LangMeo_GDD_v2.1.md). Kết quả CI không chứng minh game đạt 30 FPS: Dev vẫn cần đo trên GPU và kiểm tra 5 phút trực quan với TikTok overlay.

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

