# TinyTalk · Bé học tiếng Anh

TinyTalk là ứng dụng web dành cho trẻ nhỏ trên iPad. Bé chạm vào hình để nghe từ tiếng Anh, vẽ trên trang trắng hoặc chọn một trong tám trò chơi. Ứng dụng dùng HTML, CSS và JavaScript thuần. Hình, phông chữ và âm thanh đều nằm trong kho.

## Chạy trên máy

Chạy lệnh sau trong thư mục chứa `index.html`, rồi mở [TinyTalk](http://localhost:3000) trong trình duyệt.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Để dùng trên iPad, có thể phục vụ thư mục gốc bằng một máy chủ web tĩnh và mở địa chỉ đó trong Safari. Âm thanh bắt đầu sau khi người dùng chạm vào màn hình.

## Khám phá cùng bé

- **Bé học** có sáu chủ đề gồm động vật, trái cây, phương tiện, màu sắc, hình dạng và cơ thể.
- **Bé vẽ** có bút nhiều màu, ba cỡ nét, tẩy và hoàn tác.
- **Bé chơi** gồm Tìm đúng hình, Cho thú ăn, Trốn tìm, Bé tô màu, Chăm sóc bạn, Cùng vận động, Ghép hình và Thế giới tí hon.

Trong **Bé chơi → Thế giới tí hon**, bé có thể khám phá 64 chi tiết ở sáu địa điểm. Thử chạm vào đàn vật nuôi, cho bò ăn cỏ khô, làm trứng nở hoặc chạm vào cá heo. Nút loa phát lại đúng đoạn vừa nghe. Nốt nhạc bật hoặc tắt âm thanh nền. Ngôi sao gợi ý một vật để khám phá.

Phần **Cài đặt** ở màn hình học cho phép đọc chậm, ẩn chữ, tắt chuyển động hoặc tắt hiệu ứng âm thanh. Những lựa chọn này được lưu trong trình duyệt. Trò vận động để bé tự xác nhận đã làm theo, không cần camera hoặc micro.

## Âm thanh và hình ảnh

- [Nguồn bản thu thiên nhiên và giấy phép](sounds/credits.txt) ghi rõ tên bản thu, tác giả, liên kết và cách biên tập. Mục này cũng mở được trong Cài đặt.
- Bảy loài ở nông trại có hai đoạn thu cho mỗi loài. Tiếng chim và cá heo lấy từ các bản ghi thực địa của U.S. National Park Service và NOAA Fisheries. Tiếng mèo là bản thu của tuberatanka.
- Khi chạm vào sứa, bạch tuộc và những loài biển khác ngoài cá heo, bé nghe âm thanh của nước. Các cử động của khủng long đi kèm tiếng bước chân, lá hoặc cành cây. Tiếng lá khô gợi tiếng trứng nứt và tiếng bướm vỗ cánh.
- [Nguồn hiệu ứng của phần học và các trò khác](effects/credits.txt). Giọng đọc tiếng Anh được tạo với Kokoro-82M v1.0, giọng af_heart và af_bella.
- Tranh minh họa kết hợp hình tạo bằng AI và đồ họa SVG. [Fredoka](fonts/Fredoka-LICENSE.txt) và [Nunito](fonts/Nunito-LICENSE.txt) dùng giấy phép SIL Open Font License.

## Đóng gói

Dùng Node.js để tạo một tệp `TinyTalk.html` chứa cả hình, tiếng và mã nguồn. Tệp này có thể mở trực tiếp trong trình duyệt hỗ trợ JavaScript với tệp cục bộ. Các ứng dụng chỉ xem trước tệp HTML có thể chặn tương tác.

```sh
node tools/bundle.cjs
```

## Kiểm tra Thế giới tí hon

Giữ máy chủ cục bộ đang chạy. Dùng Playwright để kiểm tra thao tác chạm, chuyển động, giọng đọc, âm thanh, chuyển cảnh và dừng phát khi thoát trò chơi.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
ENGINE=webkit ORIENTATION=portrait node tests/world.cjs
ENGINE=chromium ORIENTATION=landscape node tests/world.cjs
```

Có thể đặt `TEST_URL` để kiểm tra địa chỉ khác và `PLACE=farm` để chạy riêng nông trại. Các địa điểm còn lại có tên `ocean`, `home`, `city`, `dinosaurs` và `supermarket`.
