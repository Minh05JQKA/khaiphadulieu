# PROMPT XÂY DỰNG WEBSITE DỰ ÁN HỌC PHẦN KHAI PHÁ DỮ LIỆU

> **Mục đích:** Tạo website học tập và trình bày dự án tương tác cho sinh viên **Lương Quang Hoàng Minh (MSV: 23K4080038)**, học phần **Khai phá dữ liệu (`HTTT4333`)**, giảng viên hướng dẫn **TS. Hoàng Hữu Trung – Trường Đại học Kinh tế, Đại học Huế**, lấy cảm hứng kiến trúc và phong cách trực quan trực tiếp từ trang môn học [https://kivegun.github.io/khai-pha-du-lieu/](https://kivegun.github.io/khai-pha-du-lieu/).

---

## 1. BỐI CẢNH & ĐỊNH HƯỚNG THIẾT KẾ
- **Tông màu & Hệ thống Design Tokens (Academic Lab Light Theme):**
  - Nền tổng thể `--bg: #edf1f7`, thẻ nội dung `--panel: #ffffff`, nền phụ/canvas `--tint: #f5f8fc`, viền mảnh `--line: #d3dbe8` (`border-radius: 14px`, không dùng gradient lòe loẹt hay dark mode neon).
  - Chữ chính `--ink: #16233f` (xanh navy đậm, dùng cho thanh điều hướng sticky và tiêu đề), chữ phụ `--ink-2: #4a5875`.
  - Bảng `5` màu phân cụm và nhấn: `--c0: #2563c9` (Xanh lam), `--c1: #d9701a` (Cam), `--c2: #178a66` (Xanh ngọc), `--c3: #b23a8e` (Tím hồng), `--c4: #7a6200` (Vàng nâu); trạng thái phản hồi `--ok: #14704f` (`#e2f4ec`) và `--no: #a8321f` (`#fbe9e5`).
- **Kiểu chữ & Trợ năng:**
  - Google Fonts: `Be Vietnam Pro` (400, 500, 600, 700) cho văn bản tiếng Việt + `JetBrains Mono` (400, 500, `tabular-nums`) cho số liệu, mã code và chỉ số mô hình.
  - Có nút **`Chữ to`** ngay góc phải thanh top-bar (bật class `html.big` tăng `font-size` từ `17px` lên `22px` để trình chiếu trên lớp).
- **Công nghệ:** Thuần `HTML5 + CSS3 + Vanilla JavaScript + HTML5 Canvas` (`0` framework nặng, `0` bước build), chạy trực tiếp ngay khi bật **GitHub Pages** tại gốc kho lưu trữ (`/`).

---

## 2. CẤU TRÚC CÁC PHẦN TRONG `index.html`

### Phần 0 — Thanh điều hướng dính (`Top Bar`)
- Tên dự án bên trái: **Khai phá dữ liệu · Dự án E-Commerce**.
- Menu neo mượt: `#tong-quan`, `#kt1-tien-xu-ly`, `#kt2-co-giam-sat`, `#kt3-khong-giam-sat`, `#phong-thi-nghiem`, `#luyen-tap`, `#tai-lieu`.
- Nút bật/tắt `Chữ to` (`aria-pressed`).

### Phần 1 — Hero Banner 2 cột (Tỉ lệ `1.05fr 0.95fr`)
- **Cột trái:** Tiêu đề lớn *“Phân tích & Khai phá Dữ liệu Hành vi Khách hàng TMĐT (2020–2026)”*, mô tả ngắn quy trình xuyên suốt 3 đồ án (KT1 → KT2 → KT3), thông tin sinh viên **Lương Quang Hoàng Minh (MSV: 23K4080038)**, giảng viên **TS. Hoàng Hữu Trung (Khoa Hệ thống Thông tin Kinh tế – ĐHKT Huế)**, hai nút CTA (*“Thử mô phỏng thuật toán”* và *“Tải báo cáo & Colab”*).
- **Cột phải (`<canvas id="heroCanvas">`):** Hoạt ảnh Canvas thời gian thực mô phỏng dữ liệu khách hàng chia cụm K-Means kết hợp điểm ngoại lai chuyển động hội tụ về tâm cụm.

### Phần 2 — Tổng quan Kiến trúc & Bộ dữ liệu Kaggle (`#tong-quan`)
- Nguồn: Kaggle `meruvakodandasuraj/e-commerce-customer-behavior-and-sales-20202026`.
- So sánh song song hai bảng thực nghiệm chính được khai thác:
  - **`orders.csv` (`25.000` đơn hàng × `28` cột gốc -> `49` đặc trưng sau tiền xử lý):** Dùng cho KT1 & KT2.
  - **`customers.csv` (`8.000` khách hàng × `20` cột gốc -> `19` đặc trưng đầu vào):** Dùng cho KT3.
- Bảng tóm tắt chuẩn học phần `HTTT4333` (`3` bài kiểm tra, công cụ `Python / Scikit-learn / Google Colab`, bảng số liệu tổng hợp).

### Phần 3 — Bài KT1: Tiền xử lý dữ liệu (`#kt1-tien-xu-ly`)
- Trình bày quy trình làm sạch chuẩn: phát hiện giá trị thiếu ở `customer_rating` → tạo biến cờ `has_rating` (`0/1`) + điền trung vị; **giữ nguyên các điểm ngoại lệ hợp lệ** (`1.315` điểm ở `unit_price_usd`, `1.928` ở `subtotal_usd`); chuẩn hóa `StandardScaler` trên `11` biến số liên tục + One-Hot Encoding → **`(25.000, 49)`**, `0` NaN; PCA giữ `9` thành phần đạt **`90,21%`** phương sai (`PC1 = 17,32%`, `PC2 = 9,35%`).
- Trình xem thư viện `7` biểu đồ thật từ thư mục `assets/charts/kt1/` (chuyển tab mượt).

### Phần 4 — Bài KT2: Học có giám sát (`#kt2-co-giam-sat`)
- Trình bày đủ 4 thuật toán & LazyPredict kèm bảng kết quả thực tế (đều chạy trên Pipeline chống rò rỉ dữ liệu & quy đổi đơn vị USD thật):
  1. **Tương quan & Hồi quy tuyến tính (`total_amount_usd ~ unit_price_usd`, `r = 0,7188`):** Phương trình `total_amount = 1,85 + 1,8118 × unit_price`, **`R² = 0,5522`**, **`MAE = 60,37 USD`**, **`RMSE = 99,82 USD`**.
  2. **LazyPredict đối chứng:** Hồi quy `PoissonRegressor` (`R² = 0,6004`), phân loại `NearestCentroid` (`Acc = 74,38%`, `ROC-AUC = 0,8119`) và `BernoulliNB` (`ROC-AUC = 0,8127`).
  3. **Hồi quy Logistic (Nhị phân `HighOrderValue > 78,78 USD`, 43 biến phi hóa đơn):** **`Accuracy = 71,78%`**, `Precision = 69,78%`, `Recall = 76,84%`, `F1 = 73,14%`, **`ROC-AUC = 0,8002`** (Odds Ratio `Electronics = 6,86×`).
  4. **KNN vs SVM (`3` phân khúc ngành hàng, 36 biến):** `KNN (k=121 qua 5-Fold CV)` đạt `Acc = 64,32%`, `Macro F1 = 59,31%` (`0,31s`); `SVM (RBF)` đạt **`Acc = 67,76%`**, **`Macro F1 = 64,74%`** (`55,24s`).
- **Tích hợp Lab tương tác dự đoán đơn hàng (`KT2 Simulator`):** Người dùng kéo thanh trượt `unit_price_usd`, `quantity`, `discount_pct`, chọn ngành hàng (`Electronics`, `Books`, `Clothing & Apparel`, ...) để tính ngay giá trị dự đoán Hồi quy tuyến tính (USD), xác suất thuộc nhóm `HighOrderValue` của Hồi quy Logistic, và xem ma trận nhầm lẫn tương tác của KNN / SVM cùng thư viện `7` biểu đồ thật trong `assets/charts/kt2/`.

### Phần 5 — Bài KT3: Học không giám sát (`#kt3-khong-giam-sat`)
- Trình bày quy trình từ `customers.csv` (`8.000 × 20` -> `19` thuộc tính):
  - **Đối chứng không gian mã hóa (`Bảng đối chứng`, `k = 3`):** One-Hot `66D` (`Sil = 0,0290`, `DBI = 4,9676`) vs **Ordinal + Label `19D` (chọn)** (`Sil = 0,1512`, `DBI = 2,3175`) vs Thuần số `13D` (`Sil = 0,2241`, `DBI = 1,8167`) — giải thích rõ vì sao chạy trên đủ 19 trường cho `Silhouette ≈ 0,15`.
  - **K-Means (`k = 3` tối ưu qua Elbow & DBI):** `SSE = 129.064,77`, `Silhouette = 0,1512`, `DBI = 2,3175`, `CH = 710,55`. Chân dung `3` cụm rõ ràng: **Phổ thông hoạt động (`71,4%`, `$913`)**, **VIP chi tiêu cao (`20,2%`, `$4.133`, `39,0` đơn, `Gold+Plat 26,0%`)**, **Rời bỏ / Ngủ đông (`8,4%`, `100% churn`, `95` ngày chưa mua lại)**.
  - **DBSCAN (`5-distance graph`, chọn `ε = 3,0, min_samples = 5`):** `4` cụm lõi (`6.238`, `376`, `5`, `4` mẫu) + **`1.377` điểm Noise `-1` (`17,2%`)**. Báo cáo song song 2 hệ chỉ số (**gồm `-1`**: `Sil = 0,0890, DBI = 2,4655`; **bỏ `-1` chỉ cụm lõi**: `Sil = 0,1390, DBI = 1,7300`), quét độ nhạy `20` cặp tham số, chứng minh nhóm Noise `-1` bắt giữ **`81,5%`** outlier đơn hàng và **`71,7%`** outlier chi tiêu (chi tiêu TB `$3.790`, `Gold+Plat 34,7%`).
- Trình xem `8` biểu đồ thật trong `assets/charts/kt3/`.

### Phần 6 — Phòng thí nghiệm Mô phỏng Thuật toán trực tiếp (`#phong-thi-nghiem`)
- Lấy tinh thần chủ đạo từ trang mẫu của TS. Hoàng Hữu Trung (*“tự tay đặt tâm cụm, thấy nó dời đi và dừng lại ở một chỗ không ngờ”*):
  - **Tab A — Thí nghiệm K-Means từng bước trên dữ liệu khách hàng 2D (Chi tiêu vs Tần suất):** Cho phép chọn `k = 2..5`, **click trực tiếp lên Canvas để tự đặt tâm cụm**, nhấn **“1 bước cập nhật”**, **“Chạy hội tụ”**, hoặc **“Ngẫu nhiên lại”**, hiển thị theo thời gian thực giá trị `SSE`, `Silhouette Score` ước lượng, số vòng lặp và từng cụm màu (`--c0..--c4`).
  - **Tab B — Thí nghiệm DBSCAN theo mật độ & bắt Noise `-1`:** Kéo thanh trượt **`epsilon (ε)`** và **`min_samples`** trên dữ liệu khách hàng lệch phải kèm các điểm "cá voi" ngoại lai, tô màu trực tiếp **Core points**, **Border points** và dấu `'×'` **Noise (`-1`)**, cập nhật ngay số cụm tìm được và tỷ lệ `% Noise`.

### Phần 7 — Trò chơi Ôn tập tính điểm (`#luyen-tap`)
- Gồm `8` câu hỏi trắc nghiệm bao quát KT1, KT2, KT3 và công thức Slide Chương V (chọn đáp án khóa ngay, hiển thị thanh tiến độ `.track`, giải thích chi tiết đúng/sai theo phong cách `.say.ok` / `.say.no`, tổng kết điểm và nút chơi lại).

### Phần 8 — Kho Tài liệu, Báo cáo PDF & Notebook Colab (`#tai-lieu`)
- Thẻ tải trực tiếp đầy đủ bộ tệp chuẩn chỉnh lưu trong `tai-lieu/`: Báo cáo PDF & Colab `.ipynb` cho KT1, KT2, KT3, bảng tính Excel KT3 (`9` sheets) và `customers_preprocessed_kt3.csv`.

---

## 3. YÊU CẦU KIỂM THỬ & TRIỂN KHAI GITHUB PAGES
1. Kiểm tra không lỗi console JS, mọi ảnh biểu đồ (`kt1`, `kt2`, `kt3`) và liên kết tải file trong `tai-lieu/` tải hợp lệ qua HTTP.
2. Kiểm tra responsive trên cả desktop (`1120px`) và di động (`< 760px`), chế độ `Chữ to`, và hoạt động của tất cả Simulator Canvas.
3. Đưa toàn bộ mã nguồn, `WEB_PROMPT.md`, `README.md`, biểu đồ và tài liệu lên nhánh `main` của kho lưu trữ GitHub `https://github.com/Minh05JQKA/khaiphadulieu.git`.
