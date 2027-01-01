# NHẬT KÝ SỬ DỤNG AI, PROMPT, KẾT QUẢ VÀ PHẢN BIỆN KỸ THUẬT
## ĐỀ THI HỌC PHẦN: KHAI PHÁ DỮ LIỆU

- **Sinh viên thực hiện:** Lương Quang Hoàng Minh — **MSV:** `23K4080038`
- **Giảng viên hướng dẫn:** TS. Hoàng Hữu Trung — Trường Đại học Kinh tế, Đại học Huế
- **Bộ dữ liệu duy nhất sử dụng:** Kaggle — *Ecommerce Customer Churn Analysis and Prediction* ([link Kaggle](https://www.kaggle.com/datasets/ankitverma2010/ecommerce-customer-churn-analysis-and-prediction))
- **Link Notebook Google Colab (mở & chạy trực tiếp):** https://colab.research.google.com/github/Minh05JQKA/khaiphadulieu/blob/main/bai-thi/BaiThi_CuoiKy_KPDL_23K4080038.ipynb
- **Link công khai tài liệu này trên GitHub:** https://github.com/Minh05JQKA/khaiphadulieu/blob/main/bai-thi/AI_PROMPTS_VA_PHAN_BIEN_BAI_THI.md

> **Nguyên tắc học thuật:** AI được sử dụng như công cụ hỗ trợ thiết kế khung mã nguồn Python, đối chiếu công thức và trực quan hóa. Mọi quyết định khoa học dữ liệu (khử trùng lặp chống rò rỉ, chọn biến mục tiêu, thiết lập `Pipeline`, chọn siêu tham số bằng Cross-Validation và giải thích kết quả) đều được sinh viên trực tiếp kiểm chứng thực nghiệm và phản biện dưới đây.

---

## 1. Prompt & Phản biện cho Câu 1 — Tiền xử lý dữ liệu

### Prompt 1 đã sử dụng
> *"Hãy viết mã Python đọc sheet `E Comm` trong bộ dữ liệu Kaggle `Ecommerce Customer Churn Analysis and Prediction` (`5.630 x 20`), kiểm tra missing values, kiểm tra nhãn không nhất quán ở các cột phân loại, phát hiện trùng lặp sau khi bỏ `CustomerID`, xử lý outlier bằng IQR Capping, mã hóa One-Hot Encoding và chuẩn hóa `StandardScaler`."*

### Kết quả AI hỗ trợ
- Cung cấp khung code kiểm tra `isnull().sum()` phát hiện **1.856 ô thiếu** rải đều trên 7 biến số (`Tenure`, `WarehouseToHome`, `HourSpendOnApp`, `OrderAmountHikeFromlastYear`, `CouponUsed`, `OrderCount`, `DaySinceLastOrder`).
- Gợi ý chuẩn hóa 3 cột nhãn bẩn (`Phone` → `Mobile Phone`, `CC` → `Credit Card`, `COD` → `Cash on Delivery`, `Mobile` → `Mobile Phone`) và điền giá trị thiếu bằng trung vị (`Median`).

### Lý giải & Phản biện kỹ thuật của sinh viên
1. **Phát hiện và chặn lỗi rò rỉ dữ liệu nghiêm trọng (`557` bản ghi trùng lặp):** Khi chỉ chạy `df.duplicated()` có kèm `CustomerID`, kết quả báo `0` dòng trùng. Tuy nhiên, sau khi bỏ `CustomerID` và chuẩn hóa nhãn, sinh viên kiểm tra lại phát hiện có tới **557 hồ sơ trùng lặp hoàn toàn** (`5.630 → 5.073` mẫu duy nhất). Nếu không xóa 557 bản ghi này trước `train_test_split`, cùng một hồ sơ khách hàng sẽ xuất hiện đồng thời ở Train và Test, làm điểm số bị thổi phồng giả tạo (ví dụ `KNN k=1` tăng ảo lên 93,7%).
2. **Vì sao dùng Median và IQR Capping (Winsorization) thay vì Mean và xóa dòng?** Các biến hành vi như `WarehouseToHome` (có giá trị vọt lên `127 km`), `Tenure` (`61 tháng`), `DaySinceLastOrder` (`46 ngày`) đều lệch phải mạnh; dùng `Mean` sẽ bị kéo lệch, còn xóa dòng outlier sẽ làm mất hơn 20% khách hàng thật. Do đó, giữ nguyên 100% `5.073` mẫu duy nhất và nén biên ngoài `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]` là phương án tối ưu.
3. **Chống chuẩn hóa kép (Double Scaling):** Tệp `ecommerce_churn_preprocessed.csv` (`5.073 × 26`) được chuẩn hóa `StandardScaler` để lưu trữ và phục vụ Câu 3 (Phân cụm); riêng ở Câu 2 (Học có giám sát), mọi mô hình đều dùng `Pipeline(ColumnTransformer(StandardScaler()))` fit **duy nhất 1 lần trên tập Train** để ngăn rò rỉ thông tin phân phối tập Test.

---

## 2. Prompt & Phản biện cho Câu 2 — Học có giám sát (Supervised Learning)

### Prompt 2A — LazyPredict (Hồi quy `CashbackAmount`) & Top 3 thuật toán
> *"Áp dụng `LazyRegressor` dự đoán `CashbackAmount` trên tập đã làm sạch (chia 80/20, chuẩn hóa trên Train), trích xuất Top 3 mô hình có R² cao nhất / RMSE thấp nhất, sau đó viết code `Pipeline` riêng để chạy lại từng thuật toán và giải thích sự khác nhau giữa Bagging, Random Forest và Extra-Trees."*

### Kết quả & Phản biện Câu 2A
- **Kết quả thực nghiệm:** `LazyRegressor` chạy trong ~2 giây xếp hạng Top 3 thuộc nhóm Ensemble dựa trên cây quyết định: **`BaggingRegressor`** (`R² = 0,9477`, `MAE = 5,90 USD`, `RMSE = 10,30 USD`), **`RandomForestRegressor`** (`R² = 0,9463`, `MAE = 5,92 USD`, `RMSE = 10,43 USD`), và **`ExtraTreesRegressor`** (`R² = 0,9398`, `MAE = 5,32 USD`, `RMSE = 11,05 USD`).
- **Phản biện:** Tại sao chọn bài toán **Hồi quy (`CashbackAmount`)** cho Phần A? Vì đề thi quy định 3 phần A–B–C phải có cả Hồi quy và Phân loại; hơn nữa `CashbackAmount` không phải phép nhân cơ học từ các cột khác mà chịu chi phối phi tuyến bởi ngành hàng (`PreferedOrderCat_Mobile Phone` chiếm 37,1% và `Laptop & Accessory` chiếm 35,4% Feature Importance) và thâm niên `Tenure`, giải thích vì sao nhóm cây Ensemble (`R² ~ 0,948`) vượt xa hồi quy tuyến tính đa biến (`R² ~ 0,86`).

### Prompt 2B — Tương quan, Hồi quy tuyến tính & Hồi quy Logistic
> *"Vẽ Heatmap tương quan Pearson 14 biến số/nhị phân, chọn cặp tương quan mạnh nhất để chạy Linear Regression có `TransformedTargetRegressor` suy luận đơn vị thực; sau đó chạy Logistic Regression dự đoán biến nhị phân `Churn` kèm Confusion Matrix, ROC/AUC và Odds Ratio."*

### Kết quả & Phản biện Câu 2B
- **Hồi quy tuyến tính (`CouponUsed → OrderCount`):** Cặp tương quan mạnh nhất là `r = +0,6544`; phương trình đơn vị thực `OrderCount = 1,0070 + 1,0563 × CouponUsed` đạt `R² = 0,4050`, `MAE = 0,9391` đơn, `RMSE = 1,3400` đơn. **Phản biện:** Dù `R² = 0,405` chỉ ở mức trung bình khá (vì nhiều đơn hàng không dùng coupon), đây là quan hệ nhân quả hành vi thực chất: khách dùng thêm 1 mã giảm giá đi kèm tăng trung bình ~1,06 đơn hàng.
- **Hồi quy Logistic (`Churn`):** Tỷ lệ rời bỏ thực tế là `16,56%` (`840/5.073` — mất cân bằng lớp). Mô hình mặc định đạt `Accuracy = 88,28%`, `Precision = 71,68%`, `ROC-AUC = 0,8738`, nhưng **`Recall` lớp rời bỏ chỉ đạt `48,21%`** (bỏ sót 87/168 khách rời bỏ!). Sinh viên chủ động phản biện và thử thêm `class_weight="balanced"` → đẩy `Recall` lên **`80,36%`** (giữ nguyên `AUC = 0,8719`), chứng minh trong bài toán giữ chân khách hàng cần ưu tiên Recall hoặc hạ ngưỡng xác suất thay vì chỉ nhìn Accuracy.

### Prompt 2C — Phân loại đa lớp `PreferedOrderCat` (5 lớp) bằng KNN & SVM
> *"Thiết kế Pipeline phân loại 5 danh mục sản phẩm `PreferedOrderCat` bằng KNN và SVM (RBF), loại bỏ cột mục tiêu chống rò rỉ, chọn siêu tham số k bằng 5-Fold Stratified CV trên Train, xuất Confusion Matrix 5x5, đường cong ROC đa lớp One-vs-Rest và ranh giới quyết định 2D trên `(CashbackAmount, OrderCount)`."*

### Kết quả & Phản biện Câu 2C
- **Phản biện chống Data Snooping:** Ban đầu nếu chọn `k` bằng cách thử trực tiếp trên tập Test sẽ vi phạm phương pháp đánh giá. Sinh viên sửa lại thành **5-Fold Stratified CV chỉ trên tập Train** (`k ∈ {3, 5, 7, 9, 11, 15, 21}`) chọn tối ưu `k = 3` (`CV Acc = 80,24%`).
- **Kết quả đối chiếu:** `SVM (RBF, C=3)` đạt **`Accuracy = 91,72%`, `F1-macro = 0,9019`, `ROC-AUC (OvR) = 0,9874`**, vượt trội `KNN (k=3)` (`Accuracy = 80,79%`, `F1-macro = 0,8079`, `ROC-AUC = 0,9528`) hơn **+10,93 điểm % Accuracy**. Nguyên nhân: trong không gian 22 chiều chứa nhiều cột One-Hot nhị phân, khoảng cách Euclidean của KNN bị pha loãng bởi các cột ít liên quan, trong khi SVM cực đại hóa biên phân tách phi tuyến với Kernel RBF.

---

## 3. Prompt & Phản biện cho Câu 3 — Phân cụm dữ liệu (Unsupervised Learning)

### Prompt 3 — K-Means, DBSCAN & Agglomerative (Ward) trên 2 trường hợp
> *"Thực hiện phân cụm trên cả 2 trường hợp: (1) 3 thuộc tính ý nghĩa cao `Tenure`, `DaySinceLastOrder`, `CashbackAmount` và (2) toàn bộ 26 thuộc tính đã tiền xử lý. Chạy 3 thuật toán: K-Means, DBSCAN (ước lượng epsilon bằng đồ thị k-distance) và Agglomerative Clustering (Ward linkage + Dendrogram). Trực quan hóa bằng PCA 2D và t-SNE 2D, đánh giá Silhouette, DBI, CH và rút ra hồ sơ cụm kèm tỷ lệ Churn ẩn."*

### Kết quả & Phản biện Câu 3
1. **Phản biện việc chọn 3 thuộc tính cho Trường hợp 1:** Ban đầu thử `OrderCount` (biến rời rạc 1–6) làm DBSCAN bị gãy thành 8–15 cụm nhỏ (`Sil ≈ 0,01`). Khi đổi sang bộ 3 trụ cột liên tục hơn là **`Tenure` (Thâm niên) – `DaySinceLastOrder` (Recency) – `CashbackAmount` (Giá trị)**, cả 3 thuật toán đều hội tụ sạch về 3 cụm ý nghĩa (`K-Means Sil = 0,3540`, `Agglomerative Sil = 0,3331`, `DBSCAN bỏ Noise Sil = 0,4094, DBI = 0,7109`).
2. **Phản biện hiện tượng "Lời nguyền số chiều" giữa Case 1 (3 biến) và Case 2 (26 biến):** Khi mở rộng từ 3 lên 26 chiều (nhiều biến nhị phân One-Hot phân bố đều), Silhouette của K-Means giảm từ `0,3540` xuống `0,0895` (`DBI` tăng `1,077 → 2,852`). Đáng chú ý, trên không gian 26 chiều, **Agglomerative (Ward)** (`Sil = 0,1139, DBI = 2,2863`) và **DBSCAN (`ε=4,5, ms=10`)** (`Sil = 0,1666`, bỏ Noise `0,1839`) đều vượt K-Means.
3. **Phản biện đánh giá DBSCAN gồm và bỏ Noise (`-1`):** Báo cáo công bố song song cả 2 chế độ kèm tỷ lệ Noise (`6,54%` ở Case 1 và `2,05%` ở Case 2) để không che giấu phần mẫu không được phân cụm.
4. **Kiểm chứng chéo bằng biến `Churn` ẩn (không đưa vào Case 1):** Cụm 1 (`53,64%` KH, thâm niên thấp `6,49` tháng, Cashback `$154,64`) có tỷ lệ Churn vọt lên **`23,0%`** — gấp **4,6 lần** Cụm 0 (`21,55%` KH VIP thâm niên `21,06` tháng, Cashback `$238,10`, Churn chỉ **`5,0%`**), khẳng định giá trị thực tiễn cao của phân cụm.

---

## 4. Bộ 10 câu hỏi ôn tập vấn đáp trọng tâm (Chuẩn bị Câu 4 — 1.5 điểm)

1. **Tại sao em phải xóa 557 dòng dù `CustomerID` đều khác nhau?** → Vì toàn bộ 19 cột đặc trưng giống hệt nhau; nếu giữ lại và chia ngẫu nhiên 80/20, bản sao trùng nhau sẽ rơi vào cả Train lẫn Test gây rò rỉ dữ liệu (Duplicate Leakage), thổi phồng giả tạo độ chính xác.
2. **Tại sao điền thiếu bằng Median và chặn ngoại lệ bằng IQR Capping mà không xóa dòng?** → Phân phối các biến hành vi TMĐT lệch phải mạnh nên Median không bị kéo lệch như Mean; IQR Capping nén các điểm cực đoan (`WarehouseToHome = 127 km`, `Tenure = 61`) về ngưỡng biên giúp giữ nguyên 100% `5.073` mẫu.
3. **Bagging, Random Forest và Extra-Trees khác nhau cốt lõi ở đâu?** → Cả 3 đều huấn luyện nhiều cây quyết định song song trên mẫu bootstrap để giảm phương sai (variance): *Bagging* xét toàn bộ đặc trưng tại mỗi nút chia; *Random Forest* chỉ chọn ngẫu nhiên một tập con đặc trưng tại mỗi nút để giảm tương quan giữa các cây; *Extra-Trees* tiến thêm một bước khi chọn ngẫu nhiên luôn cả ngưỡng cắt (split threshold), giúp giảm phương sai mạnh hơn và nhanh hơn.
4. **Tại sao `Linear Regression` (`CouponUsed → OrderCount`) có `R² = 0,4050` nhưng vẫn có giá trị?** → Vì mô hình đơn biến chỉ dùng 1 biến đầu vào (không có rò rỉ phép nhân), hệ số góc `+1,056` vẫn cho thấy quan hệ dương rất có ý nghĩa: mỗi mã giảm giá khách dùng gắn liền với hơn 1 đơn hàng tăng thêm; phần biến thiên còn lại (`59,5%`) đến từ các đơn mua không dùng coupon.
5. **Trong Logistic Regression dự đoán `Churn`, Accuracy 88,3% nhưng Recall chỉ 48,2% nói lên điều gì?** → Do mất cân bằng lớp (`Churn = 16,56%`), mô hình ngưỡng 0,5 thiên về đoán lớp đa số `Ở lại`, bỏ sót hơn nửa khách sắp rời bỏ. Khi dùng `class_weight="balanced"`, Recall tăng lên `80,36%` với cùng năng lực xếp hạng (`ROC-AUC ≈ 0,872`), phù hợp hơn cho chiến dịch giữ chân khách hàng.
6. **Odds Ratio `Complain = 6,34` và `Tenure = 0,19` có ý nghĩa gì?** → Giữ các yếu tố khác không đổi, khách hàng có phát sinh khiếu nại có tỷ lệ chênh (odds) rời bỏ cao gấp **6,34 lần** khách không khiếu nại; ngược lại, mỗi tăng 1 độ lệch chuẩn về thâm niên `Tenure` giúp giảm odds rời bỏ xuống còn **0,19 lần** (giảm ~81%).
7. **Vì sao trên 5 lớp `PreferedOrderCat`, SVM RBF (91,72%) vượt trội KNN (80,79%), nhưng trên 2D `(CashbackAmount, OrderCount)` KNN lại nhỉnh hơn nhẹ (80,49% vs 78,52%)?** → Ở 22 chiều nhiều biến nhị phân One-Hot, khoảng cách Euclidean của KNN bị nhiễu nặng còn SVM tối ưu hóa biên (margin) nên kháng chiều cao xuất sắc; ngược lại trên mặt phẳng 2D tinh gọn ít nhiễu, KNN cục bộ nắm bắt tốt các dải rời rạc theo từng mức `OrderCount = 1..6`.
8. **Ý tưởng của Agglomerative Clustering (Ward linkage) là gì?** → Là thuật toán phân cụm phân cấp tích tụ đi từ dưới lên: ban đầu mỗi mẫu là 1 cụm riêng, ở mỗi bước gộp 2 cụm sao cho mức tăng tổng bình phương sai số nội cụm $\Delta\text{SSE}$ (tiêu chuẩn Ward) là nhỏ nhất cho tới khi còn 1 cụm gốc (biểu diễn qua Dendrogram).
9. **Vì sao Silhouette trên Case 1 (3 biến: 0,354) cao gấp ~4 lần Case 2 (26 biến: 0,090)?** → Do lời nguyền số chiều (Curse of Dimensionality): khi thêm hàng chục biến One-Hot nhị phân phân bố đều giữa các khách hàng, khoảng cách cặp giữa mọi điểm trở nên xấp xỉ nhau, làm tỷ số $(b - a)/\max(a, b)$ co về gần 0.
10. **Những điểm bị DBSCAN gán `-1` (Noise) trong bài của em là ai?** → Ở Case 1 (`332` KH, `6,54%`), đó là nhóm khách hàng có tổ hợp hành vi nằm ngoài lõi mật độ cao (thâm niên cao TB `16,95` tháng, Cashback cao `$206,91`, nhưng chu kỳ mua giãn cách `8,08` ngày, chủ yếu nhóm `Fashion 37%`). Đây là các hồ sơ lai/ngoại lai hành vi cần chăm sóc riêng biệt.
