# App "Tiếng Trung 300 từ"

App web tĩnh, không cần máy chủ và không dùng Claude khi chạy. Chép cả thư mục này lên bất kỳ chỗ nào phục vụ web qua https là dùng được.

- `index.html`, `style.css`, `app.js`: giao diện và cách học.
- `data.js`: 30 bài, 300 từ, câu ví dụ, ngữ pháp, hội thoại.
- `strokes.json`: nét chữ. `audio/`: âm thanh, mỗi bài một tệp.
- `sw.js`: giữ app trong máy để mở khi mất mạng. Sửa bất kỳ tệp nào ngoài `audio/` thì tăng số ở `CORE`; sửa `audio/` thì tăng số ở `AUDIO` trong `sw.js` và `CACHE` trong `app.js`.
- Tiến độ nằm trong localStorage của trình duyệt, khóa `tt300.v1`. Không đổi khóa và không đổi chữ Hán của từ, nếu không người học mất tiến độ.

Nguồn: danh sách HSK 3.0 cấp 1 (300 từ); Audio-cmn (Yue Tan, Chen Wang, Nicolas Vion, Hugo Lopez), CC BY-SA 4.0, đã cắt và nén lại; giọng máy Kokoro 82M v1.1-zh (Apache 2.0); Hanzi Writer (MIT) và dữ liệu nét Make Me a Hanzi (Arphic Public License); phông Alegreya Sans (OFL).
