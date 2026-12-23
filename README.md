# TinyTalk · Bé học tiếng Anh

TinyTalk là ứng dụng web dành cho trẻ nhỏ trên iPad. Bé chạm vào hình để nghe từ tiếng Anh, vẽ trên trang trắng hoặc chọn một trong tám trò chơi. Ứng dụng dùng HTML, CSS và JavaScript thuần. Hình, phông chữ và âm thanh đều nằm trong kho.

## Chơi ngoại tuyến trên iPad

1. Mở [TinyTalk](https://nhatlong12311.github.io/kidplays/) bằng Safari. Chọn **Chia sẻ → Thêm vào Màn hình chính**. Nếu đã có biểu tượng, dùng lại biểu tượng đó.
2. Khi còn Wi-Fi, **mở TinyTalk từ biểu tượng trên Màn hình chính**. Safari và ứng dụng đã cài có thể dùng hai vùng lưu trữ riêng. Giữ ứng dụng mở trong lần tải đầu.
3. Đợi dấu tích xanh bên cạnh bánh răng. Trong **Cài đặt** sẽ có dòng **Sẵn sàng chơi ngoại tuyến**. Bé có thể dùng cả bảy chủ đề, trang vẽ và tám trò chơi mà không phải mở thử từng mục trước.

Ứng dụng tự lưu khoảng 19 MB nội dung, gồm cả lời đọc và hiệu ứng. Nếu tải bị gián đoạn, kết nối lại rồi bấm **Cài đặt → Thử lại**. Nếu iPad xóa dữ liệu trang web hoặc thu hồi dung lượng, mở lại từ biểu tượng khi có mạng để tải lại. Bản cập nhật chỉ thay thế bản đang dùng sau khi lưu đủ dữ liệu. Nếu màn hình vẫn hiện nội dung cũ, đóng hẳn ứng dụng rồi mở lại từ biểu tượng cũ.

## Chạy trên máy

Chạy lệnh sau trong thư mục chứa `index.html`, rồi mở [TinyTalk](http://localhost:3000) trong trình duyệt.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Để dùng trên iPad, có thể phục vụ thư mục gốc bằng một máy chủ web tĩnh và mở địa chỉ đó trong Safari. Âm thanh bắt đầu sau khi người dùng chạm vào màn hình.

## Khám phá cùng bé

- **Bé học** có 136 thẻ gồm 34 con vật, 17 thẻ trái cây, 20 phương tiện, 24 đồ dùng, 12 màu sắc, 12 hình dạng và 17 thẻ về cơ thể.
- Mỗi thẻ trong cả bảy chủ đề có **3 hoạt động**. Chạm vào thỏ lần đầu để thấy thỏ nhảy lên vẫy chào, lần hai để xem thỏ ăn cà rốt, lần ba để chơi bong bóng. Lần thứ tư thỏ lại vẫy chào. Nếu ẩn chữ tiếng Anh, thỏ gửi một trái tim thay cho lời chào “Hi!”.
- Thử chạm vào quả táo để thấy táo nảy lên, xuất hiện vết cắn rồi có chú sâu ló đầu ra. Với chiếc ô, bé sẽ gặp mưa, nắng rồi cầu vồng. Với hình tròn, bé sẽ thấy khuôn mặt nháy mắt, đồng hồ chạy kim rồi bút chì tô theo đường viền.
- TinyTalk nhớ lượt riêng của từng thẻ khi bé chọn hình khác hoặc đổi chủ đề. Quả cam và màu cam đều có tên tiếng Anh là Orange nhưng có lượt riêng. Tải lại trang sẽ bắt đầu từ lượt đầu. Bé có thể chạm lại ngay cả khi lời đọc chưa kết thúc. Khi tắt chuyển động, bé vẫn nghe được từ tiếng Anh và lượt của từng thẻ được giữ nguyên.
- Mỗi lượt có 8 hình khác nhau. Bé chạm vào hình để nghe lại, chạm **Đổi hình** hoặc chạm lại tên chủ đề để xem lượt tiếp theo. Mỗi chủ đề có thứ tự ngẫu nhiên riêng được lưu trên máy. Với màu sắc và hình dạng, mỗi lượt mới có 4 thẻ mới và 4 thẻ ôn lại.
- **Bé vẽ** có bút nhiều màu, ba cỡ nét, tẩy và hoàn tác.
- **Bé chơi** gồm Tìm đúng hình, Cho thú ăn, Trốn tìm, Bé tô màu, Chăm sóc bạn, Cùng vận động, Ghép hình và Thế giới tí hon.

**Cả 7 trò có sao đều chơi liên tục.** Khi bé đạt 3 sao, trò chơi tự chuyển sang lượt mới sau lời khen hoặc hiệu ứng. Bé chạm **Bé chơi** ở góc trên bên trái để đổi trò. Trong **Bé tô màu**, bé tô đủ 3 phần để xem bức tranh chuyển động rồi nhận một bức tranh mới.

**Tìm đúng hình** dùng đủ 136 thẻ của **Bé học**. Trên cùng màn hình, mỗi hình thuộc một chủ đề khác nhau. Bé lần lượt chọn trong 3, 4 rồi 6 hình. Lượt tiếp theo bắt đầu với 3 hình mới.

Chạm nút loa để nghe lại câu hỏi. Nếu chạm nhầm, bé được nghe tên hình vừa chọn và thử lại với các hình ở nguyên vị trí. Trò chơi hỏi lần lượt cả 7 chủ đề theo thứ tự ngẫu nhiên rồi mới trộn lại. Trong mỗi chủ đề, trò chơi hỏi hết các từ trước khi lặp lại một từ trong cùng phiên chơi.

**Trốn tìm** có 34 con vật để bé tìm theo âm thanh. **Cho thú ăn** có 12 món để bé chạm hoặc kéo đến miệng con vật. **Ghép hình** có 12 hình dạng gắn với đồ vật quen thuộc.

Trong **Bé chơi → Thế giới tí hon**, bé có thể khám phá 64 chi tiết ở sáu địa điểm. Thử chạm vào đàn vật nuôi, cho bò ăn cỏ khô, làm trứng nở hoặc chạm vào cá heo. Nút loa phát lại đúng đoạn vừa nghe. Nốt nhạc bật hoặc tắt âm thanh nền. Ngôi sao gợi ý một vật để khám phá.

Phần **Cài đặt** ở màn hình học cho phép đọc chậm, ẩn chữ, tắt chuyển động hoặc tắt hiệu ứng âm thanh. Những lựa chọn này được lưu trong trình duyệt. Trò vận động để bé tự xác nhận đã làm theo, không cần camera hoặc micro.

## Âm thanh và hình ảnh

- [Nguồn bản thu thiên nhiên và giấy phép](sounds/credits.txt) ghi rõ tên bản thu, tác giả, liên kết và cách biên tập. Mục này cũng mở được trong Cài đặt.
- Bảy loài ở nông trại có hai đoạn thu cho mỗi loài. Tiếng chim và cá heo lấy từ các bản ghi thực địa của U.S. National Park Service và NOAA Fisheries. Tiếng mèo là bản thu của tuberatanka.
- Trong **Bé học**, hổ, hươu cao cổ, ngựa vằn, gấu, cáo, koala, chim cánh cụt, sóc và ếch đều có tiếng thu thật. Xem tác giả và giấy phép trong **Cài đặt → Nguồn âm thanh Bé học**.
- Khi chạm vào sứa, bạch tuộc và những loài biển khác ngoài cá heo, bé nghe âm thanh của nước. Các cử động của khủng long đi kèm tiếng bước chân, lá hoặc cành cây. Tiếng lá khô gợi tiếng trứng nứt và tiếng bướm vỗ cánh.
- [Nguồn hiệu ứng của phần học và các trò khác](effects/credits.txt). Giọng đọc tiếng Anh được tạo với Kokoro-82M v1.0, giọng af_heart và af_bella.
- Tranh minh họa kết hợp hình tạo bằng AI và đồ họa SVG. [Fredoka](fonts/Fredoka-LICENSE.txt) và [Nunito](fonts/Nunito-LICENSE.txt) dùng giấy phép SIL Open Font License.

## Đóng gói

Dùng Node.js để tạo một tệp `TinyTalk.html` chứa cả hình, tiếng và mã nguồn. Tệp này có thể mở trực tiếp trong trình duyệt hỗ trợ JavaScript với tệp cục bộ. Các ứng dụng chỉ xem trước tệp HTML có thể chặn tương tác.

```sh
node tools/bundle.cjs
```

## Cập nhật bản ngoại tuyến

Dùng HTTPS hoặc localhost để trình duyệt cho phép service worker. Sau khi thay đổi nội dung, chạy hai lệnh dưới đây rồi đưa cả `offline-assets.js` và `offline-audio.bin` vào cùng bản phát hành với mã nguồn. Nhánh GitHub Pages là `gh-pages`, thư mục gốc.

```sh
node tools/prepare-offline.cjs
node tools/prepare-offline.cjs --check
```

`sw.js` kiểm tra nội dung tải về theo phiên bản, tách gói âm thanh thành từng tệp MP3 và xử lý yêu cầu đọc từng phần của Safari. `offline.js` theo dõi tiến độ lưu trên thiết bị. Để thử từ một trình duyệt mới, cài Playwright theo hướng dẫn bên dưới rồi chạy các lệnh sau. Bài kiểm tra tự khởi động máy chủ cục bộ ở đường dẫn `/kidplays/`, tắt máy chủ sau lần tải đầu và mở hai trang mới.

```sh
ENGINE=chromium node tests/offline.cjs
ENGINE=webkit node tests/offline.cjs
```

## Kiểm tra thẻ từ và trò chơi

Khi máy chủ cục bộ đang chạy ở cổng 3000, chạy các lệnh sau để kiểm tra lượt đổi hình, kích thước thẻ và âm thanh trên màn hình iPad dọc và ngang. Các bài kiểm tra trò chơi bao gồm phát câu hỏi, đổi chủ đề, nghe lại, chọn nhầm, chơi tiếp sau 3 sao và thoát giữa lượt.

```sh
ENGINE=chromium node tests/lessons.cjs
ENGINE=webkit node tests/lessons.cjs
ENGINE=chromium node tests/tap-motion.cjs
ENGINE=webkit node tests/tap-motion.cjs
ENGINE=chromium node tests/lesson-actions.cjs
ENGINE=webkit node tests/lesson-actions.cjs
ENGINE=chromium node tests/play-words.cjs
ENGINE=webkit node tests/play-words.cjs
ENGINE=chromium node tests/continuous.cjs
ENGINE=webkit node tests/continuous.cjs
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
