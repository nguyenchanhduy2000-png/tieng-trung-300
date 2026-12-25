# Vô Thanh Chi Ngoại (无声之外)

App web học tiếng Trung cho người Việt, kể bằng một truyện tu tiên tự viết: 30 chương, mỗi chương 5 chữ và 2 từ phim, nghe và nói trước, kèm kế hoạch học bằng sổ giấy. Trang tĩnh, không cần máy chủ, không dùng Claude khi chạy.

## Quyển 1 (trang chính)
- `index.html`, `style2.css`, `app2.js`: giao diện và cách học.
- `q1.js`: truyện, từ, câu hỏi, bảng tên người và quê. `plan.js`: kế hoạch sổ giấy và luật Hán Việt. `giai.js`: lời giảng ngữ pháp và các cặp chữ dễ nhầm.
- `ve2.js`, `chu.js`, `s1.json`: hình vẽ tay kiểu vở ghi cho từng chữ và từng bài giảng, vẽ từ nét chữ thật.
- `bien.js`: số liệu cho phần soi giọng (chỗ nối giữa các chữ trong từng câu mẫu, quãng cao thấp của từng giọng, trọng số đoán thanh). Tiếng người học chỉ xử lý trong máy, không gửi đi.
- `tra.txt`: từ điển tra theo âm Hán Việt. `img/`: tranh. `audio3/`: âm thanh.
- Tiến độ: localStorage, khóa `vtcn.v1`.

## Quyển 2 (`quyen2.html`)
- `style.css`, `app.js`, `data.js`, `strokes.json`, `hanzi-writer.min.js`, `audio/`: 300 từ HSK 3.0 cấp 1. Tiến độ: khóa `tt300.v1`.

## Khi sửa
- `sw.js` giữ app trong máy để mở khi mất mạng. Sửa tệp nào có tên trong `FILES` thì tăng số ở `CORE`. Sửa `audio3/`, `img/`, `tra.txt` hoặc `s1.json` thì đổi `vtcn-audio-2` ở cả `sw.js` và `app2.js`. Sửa `audio/` thì đổi `tt300-audio-1` ở `sw.js`, `app.js` và `app2.js`.
- Thay đổi lớn thì đổi `VER` trong `app2.js`, và sửa lời báo “App vừa được làm lại” ở cuối tệp đó.
- `audio2/` là tiếng của bản 2, giữ lại cho máy nào còn đang mở bản cũ. Sau tháng 3/2027 xóa được.
- Không đổi khóa tiến độ và không đổi chữ Hán của từ, nếu không người học mất tiến độ.

## Nguồn
Danh sách HSK 3.0; Audio-cmn (Yue Tan, Chen Wang, Nicolas Vion, Hugo Lopez), CC BY-SA 4.0, đã cắt và nén lại; giọng máy Kokoro 82M v1.1-zh (Apache 2.0); Hanzi Writer (MIT) và nét chữ Make Me a Hanzi (Arphic Public License); bảng âm Hán Việt hanviet-pinyin-wordlist (MIT); từ điển CVDICT (CC BY-SA 4.0); phông Alegreya, Alegreya Sans, Ma Shan Zheng, LXGW WenKai, Patrick Hand (OFL), đã rút gọn. Danh sách đầy đủ kèm liên kết nằm trong mục Cài đặt của app.
