# NHẬT KÝ SỬ DỤNG AI, PROMPT, KẾT QUẢ VÀ PHẢN BIỆN KỸ THUẬT
## ĐỀ THI HỌC PHẦN: KHAI PHÁ DỮ LIỆU

- **Sinh viên thực hiện:** Lương Quang Hoàng Minh — **MSV:** `23K4080038`
- **Giảng viên hướng dẫn:** TS. Hoàng Hữu Trung — Trường Đại học Kinh tế, Đại học Huế
- **Bộ dữ liệu duy nhất sử dụng:** Kaggle — *Ecommerce Customer Churn Analysis and Prediction* ([link Kaggle](https://www.kaggle.com/datasets/ankitverma2010/ecommerce-customer-churn-analysis-and-prediction))
- **Link Notebook Google Colab (mở & chạy trực tiếp):** https://colab.research.google.com/github/Minh05JQKA/khaiphadulieu/blob/main/bai-thi/BaiThi_CuoiKy_KPDL_23K4080038.ipynb
- **Link công khai tài liệu này trên GitHub:** https://github.com/Minh05JQKA/khaiphadulieu/blob/main/bai-thi/AI_PROMPTS_VA_PHAN_BIEN_BAI_THI.md

> **Nguyên tắc học thuật:** AI được sử dụng như công cụ hỗ trợ thiết kế khung mã nguồn Python, đối chiếu công thức và trực quan hóa. Mọi quyết định khoa học dữ liệu (khử 557 trùng lặp chống rò rỉ, viết `IQRClipper` cùng `SimpleImputer` trong `Pipeline` chỉ fit trên Train, chọn siêu tham số `k` và `C` bằng 5-Fold Stratified CV, kiểm thử độ nhạy DBSCAN và kiểm chứng chéo phân cụm bằng tỷ lệ Churn ẩn) đều được sinh viên trực tiếp kiểm chứng thực nghiệm và phản biện dưới đây.

---

## 1. Prompt & Phản biện cho Câu 1 — Tiền xử lý dữ liệu

### Prompt 1 đã sử dụng
> *"Hãy viết mã Python đọc sheet `E Comm` trong bộ dữ liệu Kaggle `Ecommerce Customer Churn Analysis and Prediction` (`5.630 x 20`), kiểm tra missing values, chuẩn hóa nhãn không nhất quán ở các cột phân loại, phát hiện trùng lặp sau khi bỏ `CustomerID`, xử lý outlier bằng IQR Capping, mã hóa One-Hot Encoding và chuẩn hóa `StandardScaler`, đồng thời thiết kế `IQRClipper` chuẩn Scikit-Learn để đưa vào `Pipeline` chống rò rỉ ở Câu 2."*

### Kết quả AI hỗ trợ
- Cung cấp khung code kiểm tra `isnull().sum()` phát hiện **1.856 ô thiếu** rải đều trên 7 biến số (`Tenure`, `WarehouseToHome`, `HourSpendOnApp`, `OrderAmountHikeFromlastYear`, `CouponUsed`, `OrderCount`, `DaySinceLastOrder`).
- Chuẩn hóa 3 cột nhãn bẩn (`Phone` → `Mobile Phone`, `CC` → `Credit Card`, `COD` → `Cash on Delivery`, `Mobile` → `Mobile Phone`), xuất bảng mô tả 20 thuộc tính chuẩn 5 cột và tệp `ecommerce_churn_preprocessed.csv` (`5.073 × 26`, 0 NaN).

### Lý giải & Phản biện kỹ thuật của sinh viên
1. **Phát hiện và chặn lỗi rò rỉ dữ liệu nghiêm trọng (`557` bản ghi trùng lặp):** Khi chỉ chạy `df.duplicated()` có kèm `CustomerID`, kết quả báo `0` dòng trùng. Sau khi bỏ `CustomerID` và chuẩn hóa nhãn, sinh viên kiểm tra lại phát hiện có tới **557 hồ sơ trùng lặp hoàn toàn** (`5.630 → 5.073` mẫu duy nhất; trong đó `Churn = 1` là `841/5.073 = 16,58%`). Nếu không xóa 557 bản ghi này trước `train_test_split`, cùng một hồ sơ sẽ nằm ở cả Train và Test, thổi phồng giả tạo độ chính xác.
2. **Vì sao dùng Median và IQR Capping (Winsorization) thay vì Mean và xóa dòng?** Các biến hành vi như `WarehouseToHome` (`127 km`), `Tenure` (`61 tháng`), `DaySinceLastOrder` (`46 ngày`) đều lệch phải mạnh; `Mean` dễ bị kéo lệch, còn xóa dòng outlier làm mất lượng lớn khách hàng thật. Nén biên ngoài `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]` bảo toàn 100% `5.073` mẫu duy nhất.
3. **Chống rò rỉ tiền xử lý tuyệt đối (Zero Preprocessing Leakage):** Thay vì dùng trực tiếp dữ liệu đã điền Median và IQR toàn tập cho Học có giám sát, sinh viên lưu bản `df_dedup` (`5.073` mẫu duy nhất trước khi điền thiếu/IQR) và đóng gói trọn bộ `SimpleImputer(strategy="median") → IQRClipper() → StandardScaler()` bên trong `Pipeline` ở Câu 2 để mọi tham số thống kê (trung vị, biên Q1/Q3, trung bình, độ lệch chuẩn) chỉ được học trên tập Train. Tệp `ecommerce_churn_preprocessed.csv` (`5.073 × 26`) dùng cho lưu trữ và Câu 3 (Phân cụm không giám sát).

---

## 2. Prompt & Phản biện cho Câu 2 — Học có giám sát (Supervised Learning)

### Prompt 2A — LazyPredict (Hồi quy `CashbackAmount`) & Top 3 thuật toán
> *"Áp dụng `LazyRegressor` dự đoán `CashbackAmount` trên tập `df_dedup` (chia 80/20, bọc `SimpleImputer + IQRClipper + StandardScaler` fit chỉ trên Train), trích xuất Top 3 mô hình có R² cao nhất / RMSE thấp nhất, sau đó viết code `Pipeline` riêng để chạy lại từng thuật toán và giải thích sự khác nhau giữa Bagging, Random Forest và Extra-Trees."*

### Kết quả & Phản biện Câu 2A
- **Kết quả thực nghiệm:** `LazyRegressor` hoàn tất trên `4.058` Train / `1.015` Test trong **`13,83 giây`**, xếp hạng Top 3 thuộc nhóm Ensemble cây quyết định (`BaggingRegressor R²=0,9448`, `RandomForestRegressor R²=0,9416`, `ExtraTreesRegressor R²=0,9364`). Khi chạy lại bằng `Pipeline` riêng có `n_estimators` chuẩn hóa: **`BaggingRegressor`** (`R² = 0,9399`, `MAE = 6,28 USD`, `RMSE = 12,13 USD`), **`RandomForestRegressor`** (`R² = 0,9387`, `MAE = 6,33 USD`, `RMSE = 12,26 USD`) và **`ExtraTreesRegressor`** (`R² = 0,9376`, `MAE = 5,67 USD`, `RMSE = 12,37 USD`).
- **Phản biện:** `CashbackAmount` không phải phép nhân cơ học từ các cột khác mà chịu chi phối phi tuyến bởi chính sách hoàn tiền theo 4 nhóm ngành hàng (`PreferedOrderCat_Mobile Phone` 24,3%, `Laptop & Accessory` 21,9%, `Others` 21,3%, `Grocery` 16,4%) cùng `OrderCount` (3,5%), giải thích vì sao nhóm Ensemble cây vượt xa các mô hình tuyến tính.

### Prompt 2B — Tương quan, Hồi quy tuyến tính & Hồi quy Logistic
> *"Vẽ Heatmap tương quan Pearson 14 biến số/nhị phân, chọn cặp tương quan mạnh nhất để chạy Linear Regression trên các cặp không thiếu giá trị kèm `TransformedTargetRegressor` suy luận đơn vị thực; sau đó chạy Logistic Regression với `Pipeline` chống rò rỉ dự đoán biến nhị phân `Churn` kèm Confusion Matrix, ROC/AUC và Odds Ratio."*

### Kết quả & Phản biện Câu 2B
- **Hồi quy tuyến tính (`CouponUsed → OrderCount`):** Cặp tương quan mạnh nhất là `r = +0,6544`. Khi lọc `4.620` mẫu có đủ giá trị thực (`924` Test, không cắt biến mục tiêu `y_test`), phương trình đơn vị thực `OrderCount = 1,0227 + 1,1274 × CouponUsed` đạt **`R² = 0,5961`, `MAE = 1,1076` đơn, `RMSE = 1,7644` đơn**. **Phản biện:** Không chặn ngưỡng `y_test` giúp phản ánh đúng mối quan hệ thực tế trên cả các khách đặt nhiều đơn (`1–16` đơn) và tăng đáng kể độ giải thích `R²` so với khi nén `y` ở 6 đơn.
- **Hồi quy Logistic (`Churn`):** Tỷ lệ rời bỏ thực tế là **`16,58%` (`841/5.073` — mất cân bằng lớp)**. Mô hình mặc định đạt `Accuracy = 88,28%`, `Precision = 71,68%`, `ROC-AUC = 0,8737`, nhưng **`Recall` lớp rời bỏ chỉ đạt `48,21%`** (bỏ sót `87/168` khách rời bỏ). Sinh viên phản biện và bổ sung `class_weight="balanced"` → đẩy `Recall` lên **`80,36%`** (giữ nguyên `ROC-AUC = 0,8719`), giúp bài toán sát thực tế giữ chân khách hàng CRM.

### Prompt 2C — Phân loại đa lớp `PreferedOrderCat` (5 lớp) bằng KNN & SVM
> *"Thiết kế `Pipeline` chống rò rỉ phân loại 5 danh mục `PreferedOrderCat` bằng KNN và SVM (RBF), loại bỏ cột mục tiêu chống rò rỉ, chọn đồng thời `k` (KNN) và `C` (SVM) bằng 5-Fold Stratified CV trên tập Train, xuất Confusion Matrix 5x5, đường cong ROC đa lớp One-vs-Rest cho CẢ SVM và KNN, và vẽ ranh giới quyết định 2D bằng đúng `(best_k, best_c)`."*

### Kết quả & Phản biện Câu 2C
- **Phản biện chống Data Snooping & Đồng bộ siêu tham số:** Áp dụng **5-Fold Stratified CV chỉ trên tập Train** cho **cả hai thuật toán**: KNN chọn tối ưu `k = 3` (`CV Acc = 78,63%`), SVM RBF quét `C ∈ {0,5; 1,0; 3,0; 5,0}` chọn tối ưu **`C = 5,0` (`CV Acc = 91,01%`)**. Sang Cell 8 trực quan 2D cũng dùng đồng nhất đúng `k = 3` và `C = 5,0`.
- **Kết quả đối chiếu:** Trên không gian 22 đặc trưng, **`SVM (RBF, C=5)` đạt `Accuracy = 92,51%`, `F1-macro = 0,9084`, `ROC-AUC (OvR) = 0,9898`**, vượt trội **`KNN (k=3)`** (`Accuracy = 80,49%`, `F1-macro = 0,8003`, `ROC-AUC = 0,9527`) hơn **+12,02 điểm % Accuracy**. Trên mặt phẳng 2D `(CashbackAmount, OrderCount)`, `SVM (C=5)` (`78,13%`) vẫn ổn định và mượt biên hơn `KNN (k=3)` (`77,83%`).

---

## 3. Prompt & Phản biện cho Câu 3 — Phân cụm dữ liệu (Unsupervised Learning)

### Prompt 3 — K-Means, DBSCAN & Agglomerative (Ward) trên 2 trường hợp
> *"Thực hiện phân cụm trên cả 2 trường hợp: (1) 3 thuộc tính ý nghĩa cao `Tenure`, `DaySinceLastOrder`, `CashbackAmount` và (2) toàn bộ 26 thuộc tính đã tiền xử lý. Chạy 3 thuật toán: K-Means, DBSCAN (ước lượng epsilon bằng đồ thị k-distance + bảng thử nghiệm độ nhạy tham số) và Agglomerative Clustering (Ward linkage + Dendrogram). Trực quan hóa bằng PCA 2D và t-SNE 2D, đánh giá Silhouette, DBI, CH và lập bảng hồ sơ Mean/Mode cho cả 3 thuật toán kèm tỷ lệ Churn ẩn."*

### Kết quả & Phản biện Câu 3
1. **Phản biện việc chọn 3 thuộc tính cho Trường hợp 1:** Bộ 3 trụ cột liên tục **`Tenure` (Thâm niên) – `DaySinceLastOrder` (Recency) – `CashbackAmount` (Giá trị)** tránh được sự rời rạc của `OrderCount`, giúp cả 3 thuật toán hội tụ sạch về 3 phân khúc CRM rõ nét (`K-Means Sil = 0,3540`, `Agglomerative Sil = 0,3331`, `DBSCAN bỏ Noise Sil = 0,4094, DBI = 0,7109`).
2. **Phân tích độ nhạy tham số DBSCAN:** Kiểm thử 4 cặp `(ε, min_samples)` mỗi trường hợp chứng minh tại Case 1, `ε = 0,35` tăng Noise lên `11,22%`, `ε = 0,55` làm gộp mất cụm xuống còn 2, nên **`(0,45, 20)`** cân bằng tối ưu (`3` cụm, `6,54%` Noise, `Sil_core = 0,4094`). Tương tự ở Case 2, `ε = 5,0` gộp toàn bộ thành 1 cụm duy nhất (`Sil = NaN`), còn **`(4,5, 10)`** giữ được `3` cụm ổn định với chỉ `2,05%` Noise (`Sil_core = 0,1839`).
3. **Phản biện "Lời nguyền số chiều" giữa Case 1 (3 biến) và Case 2 (26 biến):** Silhouette của K-Means giảm từ `0,3540` xuống `0,0895` (`DBI: 1,077 → 2,852`) khi mở rộng lên 26 chiều. Trên 26 chiều, **DBSCAN (`Sil = 0,1666`, bỏ Noise `0,1839`)** và **Agglomerative Ward (`Sil = 0,1139, DBI = 2,2863`)** đều vượt trội K-Means.
4. **Kiểm chứng chéo độc lập bằng biến `Churn` ẩn (không đưa vào Case 1):** Cả **K-Means** lẫn **Agglomerative Ward** đều tự phát hiện 3 nhóm khách hàng có tỷ lệ `Churn` ẩn phân tầng cực mạnh: K-Means tách Cụm VIP (`5,0%`) – Cụm Giãn cách (`13,0%`) – Cụm Mới/Rủi ro (`23,0%`, gấp **4,6×**); Agglomerative tách tương đồng (`9,0%` – `12,0%` – `22,0%`), xác nhận giá trị kinh doanh thực tiễn của phân cụm.

---

## 4. Bộ 10 câu hỏi ôn tập vấn đáp trọng tâm (Chuẩn bị Câu 4 — 1.5 điểm)

1. **Tại sao em phải xóa 557 dòng dù `CustomerID` đều khác nhau?** → Vì toàn bộ 19 cột đặc trưng giống hệt nhau sau khi chuẩn hóa nhãn; nếu giữ lại trước `train_test_split`, bản sao trùng nhau sẽ xuất hiện ở cả Train lẫn Test gây rò rỉ dữ liệu (Duplicate Leakage), thổi phồng giả tạo độ chính xác.
2. **Tại sao ở Câu 2 em không nạp thẳng file `ecommerce_churn_preprocessed.csv` đã chuẩn hóa mà lại viết `SimpleImputer + IQRClipper + StandardScaler` trong `Pipeline`?** → Vì file `ecommerce_churn_preprocessed.csv` đã tính Median, Q1/Q3 và Mean/Std trên toàn bộ `5.073` mẫu (dùng cho lưu trữ và Câu 3 không giám sát). Ở Câu 2 (có giám sát), bọc trọn 3 bước đó trong `Pipeline` chỉ fit trên `X_train` giúp loại bỏ **100% rò rỉ tiền xử lý (Zero Preprocessing Leakage)** và cho phép suy luận trực tiếp trên dữ liệu thô đầu vào.
3. **Bagging, Random Forest và Extra-Trees khác nhau cốt lõi ở đâu?** → Cả 3 đều huấn luyện nhiều cây quyết định song song trên mẫu bootstrap để giảm phương sai: *Bagging* xét toàn bộ đặc trưng tại mỗi nút; *Random Forest* lấy ngẫu nhiên tập con đặc trưng tại mỗi nút để giảm tương quan cây; *Extra-Trees* chọn ngẫu nhiên thêm cả ngưỡng cắt (split threshold), giúp giảm phương sai mạnh hơn và đạt `MAE` thấp nhất (`5,67 USD`).
4. **Tại sao `Linear Regression` (`CouponUsed → OrderCount`) đạt `R² = 0,5961` sau khi không nén biên `y_test`?** → Vì giữ nguyên thang đo thực `OrderCount (1–16)` trên `4.620` cặp đầy đủ (không làm méo nhãn kiểm thử), mô hình đơn biến bắt trọn xu hướng tuyến tính thực: mỗi mã giảm giá dùng thêm gắn liền mức tăng trung bình `+1,13` đơn hàng (`y = 1,02 + 1,13x`).
5. **Trong Logistic Regression dự đoán `Churn`, Accuracy 88,28% nhưng Recall chỉ 48,21% nói lên điều gì?** → Do mất cân bằng lớp (`Churn = 841/5.073 = 16,58%`), ngưỡng 0,5 thiên về đoán lớp đa số `Ở lại`, bỏ sót hơn nửa khách sắp rời bỏ. Khi bật `class_weight="balanced"`, Recall tăng lên `80,36%` với cùng `ROC-AUC ≈ 0,872`, tối ưu cho bài toán giữ chân khách hàng.
6. **Odds Ratio `Complain = 6,34` và `Tenure = 0,19` có ý nghĩa gì?** → Giữ các yếu tố khác không đổi, khách hàng có khiếu nại có tỷ lệ chênh (odds) rời bỏ cao gấp **6,34 lần** khách không khiếu nại; ngược lại mỗi tăng 1 độ lệch chuẩn về thâm niên `Tenure` giúp giảm odds rời bỏ xuống còn **0,19 lần** (giảm ~81%).
7. **Em chọn siêu tham số cho KNN và SVM ở Câu 2C bằng cách nào để tránh Data Snooping?** → Dùng **5-Fold Stratified Cross-Validation chỉ trên tập Train** cho cả hai: KNN chọn `k = 3` (`CV Acc = 78,63%`), SVM RBF quét `C ∈ {0,5; 1,0; 3,0; 5,0}` chọn `C = 5,0` (`CV Acc = 91,01%`), sau đó mới đánh giá 1 lần duy nhất trên tập Test (`KNN 80,49%` vs `SVM 92,51%`).
8. **Ý tưởng của Agglomerative Clustering (Ward linkage) là gì?** → Thuật toán phân cụm phân cấp tích tụ từ dưới lên: ban đầu mỗi mẫu là 1 cụm riêng, ở mỗi bước gộp 2 cụm có mức tăng tổng bình phương sai số nội cụm $\Delta\text{SSE}$ (tiêu chuẩn Ward) nhỏ nhất cho tới khi còn 1 cụm gốc (biểu diễn qua Dendrogram).
9. **Vì sao Silhouette trên Case 1 (3 biến: 0,354) cao gấp ~4 lần Case 2 (26 biến: 0,090)?** → Do lời nguyền số chiều (Curse of Dimensionality): khi thêm các biến One-Hot nhị phân phân bố đều, khoảng cách cặp giữa mọi khách hàng xấp xỉ nhau, khiến tỷ số $(b - a)/\max(a, b)$ co về gần 0.
10. **Tại sao chọn `(ε = 0,45, ms = 20)` cho DBSCAN Case 1 và nhóm Noise `-1` gồm những ai?** → Kiểm thử độ nhạy cho thấy `ε = 0,35` đẩy Noise lên `11,22%` còn `ε = 0,55` làm gộp mất 1 cụm; `(0,45, 20)` giữ trọn 3 cụm lõi chặt (`Sil_core = 0,4094`, `DBI_core = 0,7109`) và chỉ gắn nhãn Noise cho `332` khách hàng (`6,54%`) nằm ở vùng biên mật độ thưa (thâm niên cao `16,95` tháng, Cashback `$206,91`, chu kỳ mua xa `8,08` ngày, chủ yếu ngành `Fashion 37%`).
