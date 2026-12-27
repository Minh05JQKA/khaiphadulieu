# Đồ án & Trang học tương tác Khai phá dữ liệu (`HTTT4333`)

- **Sinh viên thực hiện:** Lương Quang Hoàng Minh — **MSV:** `23K4080038`
- **Giảng viên hướng dẫn:** TS. Hoàng Hữu Trung — Khoa Hệ thống Thông tin Kinh tế, Trường Đại học Kinh tế, Đại học Huế
- **Nguồn dữ liệu Kaggle:** [`meruvakodandasuraj/e-commerce-customer-behavior-and-sales-20202026`](https://www.kaggle.com/datasets/meruvakodandasuraj/e-commerce-customer-behavior-and-sales-20202026)
- **Website tham khảo phong cách:** [Khai phá dữ liệu — TS. Hoàng Hữu Trung](https://kivegun.github.io/khai-pha-du-lieu/)
- **Prompt thiết kế web:** Xem [`WEB_PROMPT.md`](./WEB_PROMPT.md)

## Cấu trúc kho lưu trữ

```text
├── index.html                    # Trang web tương tác tổng hợp KT1, KT2, KT3 & mô phỏng thuật toán
├── assets/
│   ├── style.css                 # Thiết kế theo phong cách phòng thí nghiệm học thuật (Be Vietnam Pro + JetBrains Mono)
│   ├── app.js                    # Canvas mô phỏng K-Means / DBSCAN từng bước, bộ dự đoán KT2 & Quiz ôn tập
│   └── charts/                   # 22 biểu đồ thực nghiệm xuất từ Google Colab (kt1/, kt2/, kt3/)
├── tai-lieu/                     # Toàn bộ Báo cáo PDF, Google Colab Notebooks (.ipynb), Excel & CSV đã tiền xử lý
├── WEB_PROMPT.md                 # Prompt chi tiết dùng để xây dựng trang web dự án
└── README.md                     # Tài liệu giới thiệu kho lưu trữ
```

## Tóm tắt kết quả 3 đồ án trong học phần

| Đồ án | Bộ dữ liệu | Nội dung & Kết quả nổi bật | Tài liệu |
| :--- | :--- | :--- | :--- |
| **Bài KT1 — Tiền xử lý dữ liệu** | `orders.csv` (`25.000 × 28` → `49` cột) | Cờ missing `has_rating`, giữ nguyên outlier hợp lệ, `StandardScaler` + One-Hot, PCA `9` thành phần giữ `90,21%` phương sai | [PDF](./tai-lieu/KT1_BaoCao_TienXuLyDuLieu.pdf) · [Notebook](./tai-lieu/KT1_Colab_TienXuLyDuLieu.ipynb) |
| **Bài KT2 — Học có giám sát** | `orders_preprocessed.csv` (Pipeline chống rò rỉ) | Linear Reg (`R² = 0,5522`, `RMSE = 99,82 USD`); Logistic (`Acc = 71,78%`, `AUC = 0,8002`); SVM RBF (`67,76%`) vượt KNN `k=121` (`64,32%`) | [PDF](./tai-lieu/KT2_BaoCao_HocCoGiamSat.pdf) · [Notebook](./tai-lieu/KT2_Colab_HocCoGiamSat.ipynb) |
| **Bài KT3 — Học không giám sát** | `customers.csv` (`8.000 × 20` → `19` cột) | Đối chứng OHE `66D` vs Label `19D`; K-Means `k=3` (`Sil = 0,1512`, `DBI = 2,3175`); DBSCAN `ε=3,0, ms=5` (`DBI_core = 1,7300`, Noise `-1` bắt `81,5%` outlier đơn hàng) | [PDF](./tai-lieu/KT3_BaoCao_HocKhongGiamSat.pdf) · [Notebook](./tai-lieu/KT3_Colab_HocKhongGiamSat.ipynb) · [Excel](./tai-lieu/KT3_DuLieuKetQua.xlsx) |

## Bật GitHub Pages để xem trực tuyến
Trong repository GitHub: **Settings → Pages → Source: `Deploy from a branch` → Branch `main` / `/ (root)` → Save**.
