(function () {
  "use strict";

  const COLORS = ["#2563c9", "#d9701a", "#178a66", "#b23a8e", "#7a6200"];
  const CLR_INK = "#16233f";
  const CLR_LINE = "#d3dbe8";

  // Seeded PRNG so simulated customer distributions remain crisp & deterministic
  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function randNormal(rng) {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  // ---- 1. Chữ to Accessibility Toggle & Scroll Spy ----
  const bigBtn = document.getElementById("bigBtn");
  if (bigBtn) {
    bigBtn.addEventListener("click", () => {
      const active = document.documentElement.classList.toggle("big");
      bigBtn.setAttribute("aria-pressed", String(active));
    });
  }

  const navLinks = Array.from(document.querySelectorAll(".bar nav a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  function updateSpy() {
    const y = window.scrollY + 110;
    let cur = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= y) cur = sec;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("on", cur && a.getAttribute("href") === "#" + cur.id);
    });
  }
  window.addEventListener("scroll", updateSpy, { passive: true });
  updateSpy();

  // ---- 2. Canvas DPI Helper ----
  function setupCanvas(canvas, w, h) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  // ---- 3. Hero Animated K-Means Canvas ----
  function initHero() {
    const cv = document.getElementById("heroCanvas");
    if (!cv) return;
    const W = 480, H = 330;
    const rng = makeRng(2026);
    const pts = [];
    // Cluster 0: Phổ thông (x ~ 160..320, y ~ 160..280)
    for (let i = 0; i < 85; i++) {
      pts.push({
        x: 235 + randNormal(rng) * 48,
        y: 225 + randNormal(rng) * 34,
        c: 0,
      });
    }
    // Cluster 1: VIP (x ~ 330..440, y ~ 55..150)
    for (let i = 0; i < 42; i++) {
      pts.push({
        x: 375 + randNormal(rng) * 36,
        y: 105 + randNormal(rng) * 34,
        c: 1,
      });
    }
    // Cluster 2: Rời bỏ (x ~ 55..140, y ~ 95..220)
    for (let i = 0; i < 28; i++) {
      pts.push({
        x: 92 + randNormal(rng) * 24,
        y: 155 + randNormal(rng) * 32,
        c: 2,
      });
    }

    const heroPalette = ["#2563c9", "#d9701a", "#a8321f"];
    let centroids = [];
    let targetStep = 0;
    let timer = null;

    function resetHero() {
      centroids = [
        { x: 110, y: 75 },
        { x: 245, y: 120 },
        { x: 350, y: 270 },
      ];
      targetStep = 0;
      assign();
      draw();
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        targetStep++;
        const moved = updateCentroids();
        assign();
        draw();
        if (!moved || targetStep >= 8) clearInterval(timer);
      }, 650);
    }

    function assign() {
      for (const p of pts) {
        let best = 0, bestD = Infinity;
        centroids.forEach((ct, idx) => {
          const d = (p.x - ct.x) ** 2 + (p.y - ct.y) ** 2;
          if (d < bestD) { bestD = d; best = idx; }
        });
        p.assign = best;
      }
    }

    function updateCentroids() {
      let moved = false;
      centroids = centroids.map((ct, idx) => {
        const sub = pts.filter((p) => p.assign === idx);
        if (!sub.length) return ct;
        const nx = sub.reduce((a, b) => a + b.x, 0) / sub.length;
        const ny = sub.reduce((a, b) => a + b.y, 0) / sub.length;
        if (Math.hypot(nx - ct.x, ny - ct.y) > 1.2) moved = true;
        return { x: nx, y: ny };
      });
      return moved;
    }

    function draw() {
      const ctx = setupCanvas(cv, W, H);
      ctx.fillStyle = "#f5f8fc";
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = "#e3e9f3";
      ctx.lineWidth = 1;
      for (let x = 40; x < W; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, H - 24); ctx.stroke();
      }
      for (let y = 30; y < H - 20; y += 55) {
        ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(W - 14, y); ctx.stroke();
      }

      // Draw faint links to assigned centroid
      ctx.lineWidth = 0.7;
      for (const p of pts) {
        const ct = centroids[p.assign];
        ctx.strokeStyle = heroPalette[p.assign] + "28";
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ct.x, ct.y); ctx.stroke();
      }

      // Points
      for (const p of pts) {
        ctx.fillStyle = heroPalette[p.assign];
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Centroids
      centroids.forEach((ct, idx) => {
        ctx.fillStyle = "#ffdd33";
        ctx.strokeStyle = CLR_INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ct.x, ct.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = CLR_INK;
        ctx.font = "600 11px JetBrains Mono, monospace";
        ctx.fillText("C" + idx, ct.x + 11, ct.y + 4);
      });

      ctx.fillStyle = "#4a5875";
      ctx.font = "500 11px Be Vietnam Pro, sans-serif";
      ctx.fillText("Tần suất & Mức chi tiêu (mô phỏng KT3 · Bước " + targetStep + ")", 14, H - 8);
    }

    const replayBtn = document.getElementById("heroReplayBtn");
    if (replayBtn) replayBtn.addEventListener("click", resetHero);
    resetHero();
  }

  // ---- 4. Chart Galleries (KT1, KT2, KT3) + Lightbox ----
  const zoomDlg = document.getElementById("zoomDlg");
  const zoomImg = document.getElementById("zoomImg");
  const zoomCap = document.getElementById("zoomCap");
  const zoomCloseBtn = document.getElementById("zoomCloseBtn");

  function openZoom(src, cap) {
    if (!zoomDlg) return;
    zoomImg.src = src;
    zoomCap.textContent = cap;
    zoomDlg.showModal();
  }
  if (zoomCloseBtn) zoomCloseBtn.addEventListener("click", () => zoomDlg.close());
  if (zoomDlg) {
    zoomDlg.addEventListener("click", (e) => {
      if (e.target === zoomDlg) zoomDlg.close();
    });
  }

  function setupGallery(tabBoxId, imgId, capId, items) {
    const tabBox = document.getElementById(tabBoxId);
    const imgEl = document.getElementById(imgId);
    const capEl = document.getElementById(capId);
    if (!tabBox || !imgEl || !capEl) return;

    function select(idx) {
      const it = items[idx];
      imgEl.src = it.src;
      capEl.textContent = it.cap;
      Array.from(tabBox.children).forEach((b, bi) => {
        b.classList.toggle("active-tab", bi === idx);
        b.setAttribute("aria-pressed", String(bi === idx));
      });
    }

    items.forEach((it, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn sm";
      btn.textContent = it.label;
      btn.addEventListener("click", () => select(idx));
      tabBox.appendChild(btn);
    });

    imgEl.addEventListener("click", () => openZoom(imgEl.src, capEl.textContent));
    select(0);
  }

  setupGallery("kt1Tabs", "kt1Img", "kt1Cap", [
    { label: "1. Biến phân loại", src: "assets/charts/kt1/01_categorical_distribution.png", cap: "KT1 — Phân bố các thuộc tính phân loại chính trong bảng orders.csv (25.000 giao dịch)." },
    { label: "2. Giá trị thiếu", src: "assets/charts/kt1/02_missing_values.png", cap: "KT1 — Kiểm tra ma trận missing values: chỉ customer_rating khuyết thiếu -> bổ sung cờ has_rating và điền trung vị." },
    { label: "3. Ngoại lệ Boxplot", src: "assets/charts/kt1/03_outliers_boxplot.png", cap: "KT1 — Phát hiện ngoại lệ hợp lệ (1.315 điểm unit_price_usd, 1.928 điểm subtotal_usd) và quyết định giữ nguyên." },
    { label: "4. Tương quan gốc", src: "assets/charts/kt1/04_corr_before_multicollinearity.png", cap: "KT1 — Ma trận tương quan trước khi lọc đa cộng tuyến." },
    { label: "5. Sau lọc cộng tuyến", src: "assets/charts/kt1/05_corr_after_multicollinearity.png", cap: "KT1 — Ma trận tương quan sau khi chuẩn hóa bộ đặc trưng." },
    { label: "6. Trước/Sau Z-score", src: "assets/charts/kt1/06_zscore_comparison.png", cap: "KT1 — Đối chiếu phân bố trước và sau chuẩn hóa StandardScaler (μ=0, σ=1)." },
    { label: "7. PCA Scree Plot", src: "assets/charts/kt1/07_pca_scree_plot.png", cap: "KT1 — PCA Scree Plot: 9 thành phần chính giữ được 90,21% phương sai tích lũy." },
  ]);

  setupGallery("kt2Tabs", "kt2Img", "kt2Cap", [
    { label: "1. Tương quan (49 cột)", src: "assets/charts/kt2/01_correlation.png", cap: "KT2 — Tương quan giữa unit_price_usd và total_amount_usd đạt r = 0,7188." },
    { label: "2. Hồi quy tuyến tính", src: "assets/charts/kt2/02_linear_regression.png", cap: "KT2 — Đường hồi quy tuyến tính quy đổi về USD thật (R² = 0,5522, RMSE = 99,82 USD)." },
    { label: "3. LazyPredict Baseline", src: "assets/charts/kt2/03_lazypredict.png", cap: "KT2 — So sánh nhanh hàng chục mô hình qua LazyRegressor (Poisson R²=0,6004) & LazyClassifier (NearestCentroid 74,38%)." },
    { label: "4. Logistic & ROC", src: "assets/charts/kt2/04_logistic_evaluation.png", cap: "KT2 — Ma trận nhầm lẫn và đường cong ROC (Accuracy = 71,78%, AUC = 0,8002) trên 43 biến phi hóa đơn." },
    { label: "5. Confusion Matrix KNN/SVM", src: "assets/charts/kt2/05_knn_svm_cm.png", cap: "KT2 — Ma trận nhầm lẫn dự đoán 3 phân khúc sản phẩm của KNN (k=121) và SVM (RBF)." },
    { label: "6. So sánh chỉ số KNN/SVM", src: "assets/charts/kt2/06_knn_svm_metrics_bar.png", cap: "KT2 — SVM RBF (67,76%, F1 64,74%) vượt KNN (64,32%, F1 59,31%) nhưng tốn thời gian hơn (55,2s vs 0,31s)." },
    { label: "7. Vùng quyết định 2D", src: "assets/charts/kt2/07_decision_boundary_2d.png", cap: "KT2 — Trực quan ranh giới quyết định 2D theo thang đo thực (USD)." },
  ]);

  setupGallery("kt3Tabs", "kt3Img", "kt3Cap", [
    { label: "1. Phân phối 8 biến số", src: "assets/charts/kt3/fig1_numeric_dist.png", cap: "KT3 — Histogram & Boxplot 8 thuộc tính liên tục cho thấy phân phối lệch phải (max chi tiêu $61.282,48)." },
    { label: "2. Biến phân loại", src: "assets/charts/kt3/fig2_categorical_dist.png", cap: "KT3 — Cơ cấu hạng thẻ, thiết bị Mobile (54,4%), kênh Organic (27,4%) và 715 khách hàng rời bỏ (8,9%)." },
    { label: "3. Elbow & Silhouette", src: "assets/charts/kt3/fig3_kmeans_elbow_sil.png", cap: "KT3 — Quét k=2..10: k=3 đạt DBI thấp nhất (2,3175) và giữ Silhouette 0,1512 trước điểm sụt ở k=4 (0,0728)." },
    { label: "4. K-Means PCA & t-SNE", src: "assets/charts/kt3/fig4_kmeans_pca_tsne.png", cap: "KT3 — Phân cụm K-Means (k=3) trên PCA 2D (tâm 'X') và t-SNE 2D (tách rạch ròi ốc đảo rời bỏ, VIP và phổ thông)." },
    { label: "5. Đồ thị k-distance", src: "assets/charts/kt3/fig5_dbscan_kdist.png", cap: "KT3 — Đồ thị 5-NN distance chỉ ra vùng gập ε ∈ [3,0 ; 3,4] và đuôi phải tăng vọt lên 18,23." },
    { label: "6. DBSCAN PCA & t-SNE", src: "assets/charts/kt3/fig6_dbscan_pca_tsne.png", cap: "KT3 — DBSCAN (ε=3,0, ms=5) tách 4 cụm lõi và đánh dấu riêng 1.377 điểm Noise (-1, 17,2%) bằng dấu X xám." },
    { label: "7. So sánh & Độ nhạy", src: "assets/charts/kt3/fig7_sensitivity_comparison.png", cap: "KT3 — So sánh K-Means vs DBSCAN (có/bỏ -1) và đường cong độ nhạy tỷ lệ Noise theo ε và min_samples." },
    { label: "8. Hồ sơ cụm & Noise", src: "assets/charts/kt3/fig8_cluster_profiles.png", cap: "KT3 — Bản đồ nhiệt Z-score 3 cụm K-Means và mức chi tiêu vượt trội ($3.790) của nhóm Noise (-1) trong DBSCAN." },
  ]);

  // ---- 5. KT2 Live Order Predictor ----
  const simPrice = document.getElementById("simPrice");
  const simCat = document.getElementById("simCat");
  const simRating = document.getElementById("simRating");
  const catBetas = {
    Clothing: { beta: 0.0, seg: "Trung cấp (Gia dụng / Thời trang)" },
    Electronics: { beta: 1.9255, seg: "Cao cấp (Điện tử)" },
    Travel: { beta: 0.8235, seg: "Trung cấp / Cao cấp (Du lịch)" },
    Beauty: { beta: -1.4439, seg: "Phổ thông (Làm đẹp)" },
    Books: { beta: -2.0880, seg: "Phổ thông (Sách)" },
    Food: { beta: -2.4079, seg: "Phổ thông (Thực phẩm)" },
  };
  function updateKt2Sim() {
    if (!simPrice || !simCat || !simRating) return;
    const price = Number(simPrice.value);
    const rating = Number(simRating.value);
    const cat = catBetas[simCat.value] || catBetas.Clothing;

    document.getElementById("simPriceOut").textContent = "$" + price.toFixed(2).replace(".", ",");
    document.getElementById("simRatingOut").textContent = rating.toFixed(1).replace(".", ",") + "★";

    // Exact fitted KT2 Linear Regression slope & intercept: 1.85 + 1.8118 * price
    const lrUsd = 1.8513 + 1.8118 * price;
    document.getElementById("simLrUsd").textContent = "$" + lrUsd.toFixed(2).replace(".", ",");

    // Logistic Probability calibrated to KT2 odds ratios & test samples
    const z = -0.35 + 0.018 * (price - 68.12) + 0.42 * cat.beta + 0.12 * (rating - 4.06);
    const prob = 1 / (1 + Math.exp(-z));
    const pct = Math.min(99.2, Math.max(1.2, prob * 100));
    document.getElementById("simProbText").textContent = pct.toFixed(1).replace(".", ",") + "%";
    document.getElementById("simProbBar").style.width = pct.toFixed(1) + "%";
    document.getElementById("simProbBar").style.background = pct >= 50 ? "#178a66" : "#2563c9";

    const segHint = price >= 140 || simCat.value === "Electronics"
      ? "Cao cấp (SVM ưu tiên nhờ biên ranh giới phi tuyến)"
      : cat.seg;
    document.getElementById("simSegmentHint").textContent =
      "Nhãn nhị phân HighOrderValue (> $78,78): " + (pct >= 50 ? "1 (Giá trị cao)" : "0 (Thấp/TB)") + " · Phân khúc: " + segHint;
  }
  if (simPrice) {
    [simPrice, simCat, simRating].forEach((el) => el.addEventListener("input", updateKt2Sim));
    updateKt2Sim();
  }

  // ---- 6. Section 5 Lab Tabs (K-Means vs DBSCAN) ----
  const tabBtnKm = document.getElementById("tabBtnKm");
  const tabBtnDb = document.getElementById("tabBtnDb");
  const panelKm = document.getElementById("panelKm");
  const panelDb = document.getElementById("panelDb");
  if (tabBtnKm && tabBtnDb) {
    tabBtnKm.addEventListener("click", () => {
      panelKm.hidden = false;
      panelDb.hidden = true;
      tabBtnKm.classList.add("active-tab"); tabBtnKm.setAttribute("aria-pressed", "true");
      tabBtnDb.classList.remove("active-tab"); tabBtnDb.setAttribute("aria-pressed", "false");
    });
    tabBtnDb.addEventListener("click", () => {
      panelKm.hidden = true;
      panelDb.hidden = false;
      tabBtnDb.classList.add("active-tab"); tabBtnDb.setAttribute("aria-pressed", "true");
      tabBtnKm.classList.remove("active-tab"); tabBtnKm.setAttribute("aria-pressed", "false");
      runDbscan();
    });
  }

  // ---- 7. Interactive K-Means Step-by-Step Simulator ----
  function initKmeansLab() {
    const cv = document.getElementById("kmCanvas");
    if (!cv) return;
    const W = 600, H = 390;
    const rng = makeRng(42);
    const points = [];

    // Generate 3 realistic customer regions matching KT3 (Standard, VIP, Churn + few tails)
    for (let i = 0; i < 65; i++) {
      points.push({ x: 245 + randNormal(rng) * 58, y: 265 + randNormal(rng) * 38, cl: -1 });
    }
    for (let i = 0; i < 38; i++) {
      points.push({ x: 430 + randNormal(rng) * 52, y: 115 + randNormal(rng) * 46, cl: -1 });
    }
    for (let i = 0; i < 24; i++) {
      points.push({ x: 95 + randNormal(rng) * 28, y: 170 + randNormal(rng) * 40, cl: -1 });
    }
    // Slight high-spend outliers
    points.push({ x: 545, y: 42, cl: -1 }, { x: 525, y: 65, cl: -1 }, { x: 560, y: 78, cl: -1 });

    // Clamp cleanly inside padding
    points.forEach((p) => {
      p.x = Math.max(36, Math.min(W - 22, p.x));
      p.y = Math.max(22, Math.min(H - 34, p.y));
    });

    const kRange = document.getElementById("kmKRange");
    const kOut = document.getElementById("kmKOut");
    const stepBtn = document.getElementById("kmStepBtn");
    const autoBtn = document.getElementById("kmAutoBtn");
    const randBtn = document.getElementById("kmRandBtn");
    const clearBtn = document.getElementById("kmClearBtn");
    const iterEl = document.getElementById("kmIter");
    const sseEl = document.getElementById("kmSse");
    const silEl = document.getElementById("kmSil");
    const badgeEl = document.getElementById("kmStatusBadge");
    const sayEl = document.getElementById("kmSay");

    let k = Number(kRange.value);
    let centroids = [];
    let prevCentroids = [];
    let iter = 0;
    let autoTimer = null;

    function placeRandomCentroids() {
      if (autoTimer) clearInterval(autoTimer);
      centroids = [];
      prevCentroids = [];
      iter = 0;
      const used = new Set();
      while (centroids.length < k) {
        const idx = Math.floor(Math.random() * points.length);
        if (!used.has(idx)) {
          used.add(idx);
          centroids.push({ x: points[idx].x, y: points[idx].y });
        }
      }
      assignPoints();
      updateStats();
      draw();
      badgeEl.textContent = "Đã đặt " + k + " tâm · Sẵn sàng chạy từng bước";
    }

    function assignPoints() {
      if (centroids.length === 0) {
        points.forEach((p) => (p.cl = -1));
        return;
      }
      for (const p of points) {
        let best = 0, bestD = Infinity;
        centroids.forEach((c, idx) => {
          const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
          if (d < bestD) { bestD = d; best = idx; }
        });
        p.cl = best;
      }
    }

    function computeSilhouette2D() {
      if (centroids.length < 2) return null;
      const usedCl = new Set(points.map((p) => p.cl));
      if (usedCl.size < 2) return null;
      let total = 0;
      for (let i = 0; i < points.length; i++) {
        const pi = points[i];
        let aSum = 0, aCnt = 0;
        const bSums = {}, bCnts = {};
        for (let j = 0; j < points.length; j++) {
          if (i === j) continue;
          const pj = points[j];
          const d = Math.hypot(pi.x - pj.x, pi.y - pj.y);
          if (pj.cl === pi.cl) { aSum += d; aCnt++; }
          else {
            bSums[pj.cl] = (bSums[pj.cl] || 0) + d;
            bCnts[pj.cl] = (bCnts[pj.cl] || 0) + 1;
          }
        }
        const a = aCnt > 0 ? aSum / aCnt : 0;
        let b = Infinity;
        for (const cid of Object.keys(bSums)) {
          const avg = bSums[cid] / bCnts[cid];
          if (avg < b) b = avg;
        }
        total += (b - a) / Math.max(a, b);
      }
      return total / points.length;
    }

    function updateStats() {
      iterEl.textContent = String(iter);
      if (centroids.length === 0) {
        sseEl.textContent = "—";
        silEl.textContent = "—";
        return;
      }
      const sse = points.reduce((acc, p) => {
        const c = centroids[p.cl];
        return acc + ((p.x - c.x) ** 2 + (p.y - c.y) ** 2) / 100;
      }, 0);
      sseEl.textContent = sse.toFixed(1).replace(".", ",");
      const sil = computeSilhouette2D();
      silEl.textContent = sil === null ? "—" : sil.toFixed(3).replace(".", ",");
    }

    function stepOnce() {
      if (centroids.length < k) {
        sayEl.className = "say no";
        sayEl.innerHTML = "<p>Bạn mới đặt <strong>" + centroids.length + "/" + k + "</strong> tâm cụm! Hãy click thêm lên biểu đồ hoặc nhấn <em>Đặt tâm ngẫu nhiên</em>.</p>";
        return false;
      }
      prevCentroids = centroids.map((c) => ({ x: c.x, y: c.y }));
      let maxShift = 0;
      centroids = centroids.map((ct, idx) => {
        const grp = points.filter((p) => p.cl === idx);
        if (!grp.length) return ct;
        const nx = grp.reduce((s, p) => s + p.x, 0) / grp.length;
        const ny = grp.reduce((s, p) => s + p.y, 0) / grp.length;
        maxShift = Math.max(maxShift, Math.hypot(nx - ct.x, ny - ct.y));
        return { x: nx, y: ny };
      });
      iter++;
      assignPoints();
      updateStats();
      draw();

      if (maxShift < 0.8) {
        badgeEl.textContent = "Đã hội tụ ở vòng " + iter + "!";
        sayEl.className = "say ok";
        sayEl.innerHTML = "<p><strong>Hội tụ hoàn tất (vòng " + iter + "):</strong> Các tâm cụm đã ổn định (độ dịch chuyển &lt; 0,8 px). Bạn có thể thử thay đổi <code>k</code> hoặc đặt lại tâm ở góc khác để xem sự khác biệt của cực tiểu cục bộ!</p>";
        return false;
      }
      badgeEl.textContent = "Đang lặp · Vòng " + iter;
      sayEl.className = "say";
      sayEl.innerHTML = "<p>Vòng <strong>" + iter + "</strong>: Đã cập nhật tâm cụm về trung bình nhóm và gán lại nhãn điểm gần nhất (dịch chuyển tối đa " + maxShift.toFixed(1) + " px).</p>";
      return true;
    }

    function draw() {
      const ctx = setupCanvas(cv, W, H);
      ctx.fillStyle = "#f5f8fc";
      ctx.fillRect(0, 0, W, H);

      // Axes
      ctx.strokeStyle = CLR_LINE;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(32, 16); ctx.lineTo(32, H - 28); ctx.lineTo(W - 14, H - 28);
      ctx.stroke();

      ctx.fillStyle = "#4a5875";
      ctx.font = "500 11px Be Vietnam Pro, sans-serif";
      ctx.fillText("Tần suất đơn hàng →", W - 125, H - 10);
      ctx.fillText("Chi tiêu (USD) ↑", 38, 26);

      // Centroid shift lines
      if (prevCentroids.length === centroids.length) {
        centroids.forEach((c, idx) => {
          const prev = prevCentroids[idx];
          ctx.strokeStyle = COLORS[idx % COLORS.length];
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(c.x, c.y); ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // Data points
      for (const p of points) {
        ctx.fillStyle = p.cl >= 0 ? COLORS[p.cl % COLORS.length] : "#8d9ab3";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Centroids as bold yellow-filled circles with label X
      centroids.forEach((c, idx) => {
        ctx.fillStyle = "#ffe042";
        ctx.strokeStyle = CLR_INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = COLORS[idx % COLORS.length];
        ctx.font = "700 11px JetBrains Mono, monospace";
        ctx.fillText("X" + idx, c.x - 6, c.y + 4);
      });
    }

    cv.addEventListener("click", (e) => {
      if (autoTimer) clearInterval(autoTimer);
      if (centroids.length >= k) {
        sayEl.className = "say";
        sayEl.innerHTML = "<p>Đã đủ <strong>" + k + "</strong> tâm cụm. Nhấn <strong>1 bước</strong> để chạy hoặc nhấn <em>Xóa để tự click đặt tâm</em> nếu muốn chọn lại.</p>";
        return;
      }
      const rect = cv.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      const y = ((e.clientY - rect.top) / rect.height) * H;
      centroids.push({ x, y });
      assignPoints();
      updateStats();
      draw();
      badgeEl.textContent = "Đã đặt " + centroids.length + "/" + k + " tâm";
    });

    kRange.addEventListener("input", () => {
      k = Number(kRange.value);
      kOut.textContent = String(k);
      placeRandomCentroids();
    });
    stepBtn.addEventListener("click", stepOnce);
    autoBtn.addEventListener("click", () => {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(() => {
        if (!stepOnce()) clearInterval(autoTimer);
      }, 420);
    });
    randBtn.addEventListener("click", placeRandomCentroids);
    clearBtn.addEventListener("click", () => {
      if (autoTimer) clearInterval(autoTimer);
      centroids = []; prevCentroids = []; iter = 0;
      assignPoints(); updateStats(); draw();
      badgeEl.textContent = "Click " + k + " vị trí bất kỳ trên đồ thị để đặt tâm";
      sayEl.className = "say";
      sayEl.innerHTML = "<p>Hãy click chọn <strong>" + k + "</strong> điểm tâm khởi tạo tùy ý trên vùng dữ liệu!</p>";
    });

    placeRandomCentroids();
  }

  // ---- 8. Interactive DBSCAN Simulator ----
  let runDbscan = function () {};
  function initDbscanLab() {
    const cv = document.getElementById("dbCanvas");
    if (!cv) return;
    const W = 600, H = 390;
    const rng = makeRng(99);
    const pts = [];

    // Dense main cluster (Standard)
    for (let i = 0; i < 68; i++) pts.push({ x: 215 + randNormal(rng) * 42, y: 245 + randNormal(rng) * 32 });
    // Second dense core (Low-spend Churn left)
    for (let i = 0; i < 30; i++) pts.push({ x: 92 + randNormal(rng) * 18, y: 120 + randNormal(rng) * 20 });
    // Medium pocket
    for (let i = 0; i < 20; i++) pts.push({ x: 350 + randNormal(rng) * 22, y: 170 + randNormal(rng) * 18 });
    // Sparse high-spend VIP "Whales" & extreme outliers (mimicking KT3 Noise -1)
    const outliers = [
      [485, 58], [520, 40], [548, 88], [462, 102], [510, 145],
      [558, 175], [435, 45], [55, 295], [72, 330], [160, 52],
      [390, 325], [470, 290], [528, 255], [275, 70], [412, 80]
    ];
    for (const [ox, oy] of outliers) pts.push({ x: ox, y: oy });

    pts.forEach((p) => {
      p.x = Math.max(36, Math.min(W - 22, p.x));
      p.y = Math.max(22, Math.min(H - 34, p.y));
    });

    const epsIn = document.getElementById("dbEps");
    const msIn = document.getElementById("dbMs");
    const epsOut = document.getElementById("dbEpsOut");
    const msOut = document.getElementById("dbMsOut");
    const clOut = document.getElementById("dbClusters");
    const coreOut = document.getElementById("dbCoreCount");
    const noiseOut = document.getElementById("dbNoiseCount");
    const sayEl = document.getElementById("dbSay");
    const badgeEl = document.getElementById("dbBadge");

    function computeDbscan() {
      const eps = Number(epsIn.value);
      const ms = Number(msIn.value);
      epsOut.textContent = eps + " px";
      msOut.textContent = String(ms);

      const n = pts.length;
      const labels = new Array(n).fill(-1);
      const visited = new Array(n).fill(false);
      const isCore = new Array(n).fill(false);

      function regionQuery(idx) {
        const res = [];
        for (let j = 0; j < n; j++) {
          if (Math.hypot(pts[idx].x - pts[j].x, pts[idx].y - pts[j].y) <= eps) res.push(j);
        }
        return res;
      }

      let cid = 0;
      for (let i = 0; i < n; i++) {
        if (visited[i]) continue;
        visited[i] = true;
        const nbrs = regionQuery(i);
        if (nbrs.length < ms) {
          labels[i] = -1;
        } else {
          isCore[i] = true;
          labels[i] = cid;
          const queue = [...nbrs];
          while (queue.length) {
            const q = queue.shift();
            if (!visited[q]) {
              visited[q] = true;
              const qNbrs = regionQuery(q);
              if (qNbrs.length >= ms) {
                isCore[q] = true;
                for (const nn of qNbrs) if (!queue.includes(nn)) queue.push(nn);
              }
            }
            if (labels[q] === -1) labels[q] = cid;
          }
          cid++;
        }
      }

      const noiseCnt = labels.filter((l) => l === -1).length;
      const noisePct = ((100 * noiseCnt) / n).toFixed(1).replace(".", ",");
      clOut.textContent = String(cid);
      coreOut.textContent = String(n - noiseCnt);
      noiseOut.textContent = noiseCnt + " (" + noisePct + "%)";
      badgeEl.textContent = cid + " cụm lõi · " + noisePct + "% Noise";

      if (cid === 1 && noiseCnt < 10) {
        sayEl.className = "say no";
        sayEl.innerHTML = "<p><strong>Cảnh báo sáp nhập:</strong> Với <code>ε = " + eps + " px</code> quá lớn, các cụm bị gộp thành <strong>1 cụm duy nhất</strong> — giống hiện tượng tăng ε lên 3,6 trong Bảng 7 của Bài KT3!</p>";
      } else if (noiseCnt > n * 0.35) {
        sayEl.className = "say no";
        sayEl.innerHTML = "<p><strong>Mật độ quá chặt:</strong> Tỷ lệ Noise vọt lên <strong>" + noisePct + "%</strong> do <code>ε</code> nhỏ hoặc <code>min_samples</code> cao, đẩy nhiều điểm phổ thông ra thành nhiễu.</p>";
      } else {
        sayEl.className = "say ok";
        sayEl.innerHTML = "<p><strong>Phân tách mật độ tốt:</strong> Tìm thấy <strong>" + cid + " cụm mật độ</strong> rõ nét và cô lập chính xác <strong>" + noiseCnt + " điểm thưa ngoại lai</strong> (khách 'cá voi' góc trên phải &amp; rìa ngoài) thành nhãn <code>-1</code>.</p>";
      }

      // Draw
      const ctx = setupCanvas(cv, W, H);
      ctx.fillStyle = "#f5f8fc";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = CLR_LINE;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(32, 16); ctx.lineTo(32, H - 28); ctx.lineTo(W - 14, H - 28);
      ctx.stroke();

      ctx.fillStyle = "#4a5875";
      ctx.font = "500 11px Be Vietnam Pro, sans-serif";
      ctx.fillText("Tần suất đơn hàng →", W - 125, H - 10);
      ctx.fillText("Chi tiêu (USD) ↑", 38, 26);

      // Draw epsilon radius around a few sample core points so user visually sees ε scale
      let shownHalo = 0;
      for (let i = 0; i < n && shownHalo < 6; i += 19) {
        if (isCore[i]) {
          ctx.strokeStyle = COLORS[labels[i] % COLORS.length] + "35";
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, eps, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          shownHalo++;
        }
      }

      // Core / Border points
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        const l = labels[i];
        if (l === -1) {
          ctx.strokeStyle = "#5c667a";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x - 4, p.y - 4); ctx.lineTo(p.x + 4, p.y + 4);
          ctx.moveTo(p.x + 4, p.y - 4); ctx.lineTo(p.x - 4, p.y + 4);
          ctx.stroke();
        } else {
          ctx.fillStyle = COLORS[l % COLORS.length];
          ctx.beginPath();
          ctx.arc(p.x, p.y, isCore[i] ? 5.0 : 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    runDbscan = computeDbscan;
    epsIn.addEventListener("input", computeDbscan);
    msIn.addEventListener("input", computeDbscan);
    document.getElementById("dbPresetOpt").addEventListener("click", () => {
      epsIn.value = 28; msIn.value = 5; computeDbscan();
    });
    document.getElementById("dbPresetStrict").addEventListener("click", () => {
      epsIn.value = 18; msIn.value = 6; computeDbscan();
    });
    document.getElementById("dbPresetMerge").addEventListener("click", () => {
      epsIn.value = 56; msIn.value = 4; computeDbscan();
    });
    computeDbscan();
  }

  // ---- 9. Interactive 8-Question Quiz ----
  function initQuiz() {
    const questions = [
      {
        q: "Trong Bài KT1, vì sao ta tạo thêm cột nhị phân has_rating rồi mới điền trung vị cho customer_rating thay vì xóa bỏ các dòng thiếu?",
        opts: [
          "Giữ lại tín hiệu các đơn hàng bị trả/chưa đánh giá và không làm mất dữ liệu mẫu quan trọng.",
          "Vì thuật toán K-Means yêu cầu số cột phải là số lẻ.",
          "Để tăng phương sai của toàn bộ ma trận lên trên 100%.",
          "Vì scikit-learn không hỗ trợ điền giá trị trung vị nếu không có cột nhị phân."
        ],
        ans: 0,
        why: "Chính xác! Cờ has_rating lưu giữ thông tin ẩn rằng khách chưa đánh giá (thường liên quan tới đơn hoàn/chưa giao) mà vẫn đảm bảo 0 giá trị NaN."
      },
      {
        q: "Trong Bài KT2, vì sao phải loại bỏ subtotal_usd, discount_amount_usd, tax_amount_usd khi dự đoán HighOrderValue (> $78,78 USD)?",
        opts: [
          "Để giảm thời gian chạy từ 5 giây xuống 4 giây.",
          "Vì giữ lại các biến thành phần hóa đơn khiến mô hình chỉ học lại phép nhân kế toán (data leakage), không phản ánh hành vi mua hàng.",
          "Do StandardScaler bị lỗi nếu có cột giá tiền USD.",
          "Để ép độ chính xác (Accuracy) giảm xuống thấp hơn."
        ],
        ans: 1,
        why: "Chuẩn xác! Loại bỏ biến cấu thành công thức hóa đơn giúp Logistic Regression học đúng quy luật ngành hàng (Electronics OR=6,86x), đạt AUC = 0,8002 thực chất."
      },
      {
        q: "Trong Bài KT2, việc chọn siêu tham số k = 121 cho thuật toán KNN phải được thực hiện trên tập nào để tránh rò rỉ dữ liệu đánh giá?",
        opts: [
          "Chạy vòng lặp và chọn k có Accuracy cao nhất trực tiếp trên tập Test (5.000 mẫu).",
          "Dùng 5-Fold Cross-Validation chỉ trên tập Train (20.000 mẫu), sau đó mới chấm 1 lần trên tập Test.",
          "Chọn ngẫu nhiên k bằng số lượng biến đầu vào.",
          "Chọn k = 1 để tập Train đạt Accuracy 100%."
        ],
        ans: 1,
        why: "Đúng! Theo chuẩn thực hành học máy (sách Géron), mọi bước chọn siêu tham số đều phải dùng Cross-Validation trên tập Train để tập Test hoàn toàn độc lập."
      },
      {
        q: "Trong Bài KT3, thực nghiệm đối chứng trên K-Means (k=3) cho thấy One-Hot Encoding 6 biến danh nghĩa tạo ra 66 chiều với Silhouette = 0,0290. Vì sao lại thấp như vậy?",
        opts: [
          "Do 'lời nguyền số chiều': quá nhiều cột nhị phân thưa (0/1) làm khoảng cách Euclidean giữa các điểm bị đồng nhất hóa.",
          "Do One-Hot Encoding chỉ chạy được cho Hồi quy tuyến tính.",
          "Do tập customers.csv bị thiếu 50% dữ liệu.",
          "Do k=3 không chia hết cho 66."
        ],
        ans: 0,
        why: "Chính xác! Chuyển sang Ordinal + Label Encoding (19 chiều) giúp giữ toàn bộ 19 trường dữ liệu mà Silhouette tăng 5,2 lần lên 0,1512 (DBI cải thiện từ 4,97 xuống 2,32)."
      },
      {
        q: "Vì sao Bài KT3 chọn số cụm k = 3 cho K-Means dù k = 2 có Silhouette cao hơn một chút (0,1604 vs 0,1512)?",
        opts: [
          "Vì k = 3 cho Davies–Bouldin Index thấp nhất toàn dải (2,3175), nằm tại điểm gập Elbow và tách rõ 3 nhóm nghiệp vụ (Phổ thông, VIP, Rời bỏ).",
          "Vì thuật toán K-Means không cho phép chạy với k = 2.",
          "Vì k = 3 có SSE lớn hơn k = 2.",
          "Do t-SNE chỉ vẽ được tối đa 3 màu."
        ],
        ans: 0,
        why: "Chuẩn xác! Tại k = 3 DBI đạt cực tiểu 2,3175 và tách được nhóm rời bỏ (churn = 100%), ngay trước ngưỡng sụt gãy Silhouette xuống 0,0728 ở k = 4."
      },
      {
        q: "Khi tính Silhouette Score và DBI cho DBSCAN (ε=3,0, ms=5), vì sao không nên chỉ báo cáo kết quả sau khi loại bỏ các điểm Noise (-1)?",
        opts: [
          "Vì điểm bỏ -1 lúc nào cũng xấu hơn điểm giữ -1.",
          "Vì nếu chỉ báo cáo trên cụm lõi mà bỏ qua tỷ lệ 17,2% mẫu bị gạt làm Noise sẽ gây thiên vị (che giấu độ phủ dữ liệu).",
          "Vì scikit-learn báo lỗi nếu truyền nhãn không có -1.",
          "Vì nhãn -1 thực chất là cụm VIP chuẩn xác."
        ],
        ans: 1,
        why: "Rất tốt! Phải công bố song song cả hai chế độ (Full 0,0890 / Core-only DBI 1,7300) kèm tỷ lệ 17,2% Noise để đánh giá công bằng."
      },
      {
        q: "Trong Bài KT3, 1.377 điểm bị DBSCAN gắn nhãn Noise (-1) có bản chất là gì?",
        opts: [
          "Các bản ghi bị lỗi font Unicode.",
          "Khách hàng có hành vi ngoại lai thực sự (chi tiêu TB $3.790, bắt trúng 81,5% outlier số đơn và 71,7% outlier tổng chi tiêu) nằm ở vùng mật độ thưa.",
          "Toàn bộ các khách hàng mới đăng ký năm 2026.",
          "Các điểm bị K-Means gán sai ở bước trước."
        ],
        ans: 1,
        why: "Chính xác! Phân phối chi tiêu TMĐT lệch phải dài tới $61.282 nên các khách 'cá voi' không đủ 5 láng giềng trong bán kính ε=3,0 và bị DBSCAN nhận diện thành ngoại lệ."
      },
      {
        q: "Theo công thức trong Slide Chương V, chỉ số Davies–Bouldin Index (DBI) tốt hơn khi nào?",
        opts: [
          "Càng thấp càng tốt (gần 0), vì tử số là độ phân tán nội cụm còn mẫu số là khoảng cách giữa hai tâm cụm.",
          "Càng cao càng tốt (tiến tới vô cùng).",
          "Bắt buộc phải âm mới hợp lệ.",
          "Luôn cố định bằng đúng giá trị Silhouette Score."
        ],
        ans: 0,
        why: "Tuyệt vời! DBI nhỏ phản ánh các cụm vừa gom chặt (σ nhỏ) vừa tách xa nhau (d lớn)."
      }
    ];

    const track = document.getElementById("quizTrack");
    const qEl = document.getElementById("quizQ");
    const optsEl = document.getElementById("quizOpts");
    const fbEl = document.getElementById("quizFeedback");
    const nextBtn = document.getElementById("quizNextBtn");
    const resetBtn = document.getElementById("quizResetBtn");
    const scoreBadge = document.getElementById("quizScoreBadge");
    if (!track || !qEl) return;

    let cur = 0, score = 0;
    const states = new Array(questions.length).fill(null);

    function renderTrack() {
      track.innerHTML = "";
      questions.forEach((_, idx) => {
        const iEl = document.createElement("i");
        if (states[idx] === true) iEl.className = "r";
        else if (states[idx] === false) iEl.className = "w";
        else if (idx === cur) iEl.className = "c";
        track.appendChild(iEl);
      });
    }

    function showQ() {
      const item = questions[cur];
      renderTrack();
      qEl.textContent = "Câu " + (cur + 1) + "/" + questions.length + ": " + item.q;
      optsEl.innerHTML = "";
      fbEl.className = "say";
      fbEl.innerHTML = "<p>Chọn một phương án để kiểm tra đáp án và xem giải thích chi tiết.</p>";
      nextBtn.disabled = true;

      item.opts.forEach((opt, oi) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = String.fromCharCode(65 + oi) + ". " + opt;
        btn.addEventListener("click", () => {
          const allBtns = Array.from(optsEl.children);
          allBtns.forEach((b) => (b.disabled = true));
          if (oi === item.ans) {
            btn.classList.add("right");
            states[cur] = true;
            score++;
            fbEl.className = "say ok";
            fbEl.innerHTML = "<p>" + item.why + "</p>";
          } else {
            btn.classList.add("wrong");
            allBtns[item.ans].classList.add("right");
            states[cur] = false;
            fbEl.className = "say no";
            fbEl.innerHTML = "<p><strong>Chưa đúng.</strong> Đáp án đúng là <strong>" + String.fromCharCode(65 + item.ans) + "</strong>. " + item.why + "</p>";
          }
          scoreBadge.textContent = "Điểm: " + score + " / " + questions.length;
          renderTrack();
          nextBtn.disabled = false;
          nextBtn.textContent = cur === questions.length - 1 ? "Xem tổng kết" : "Câu tiếp theo";
        });
        optsEl.appendChild(btn);
      });
    }

    nextBtn.addEventListener("click", () => {
      if (cur < questions.length - 1) {
        cur++;
        showQ();
      } else {
        qEl.textContent = "Hoàn thành bài ôn tập!";
        optsEl.innerHTML = "";
        fbEl.className = score >= 6 ? "say ok" : "say";
        fbEl.innerHTML = "<p>Bạn đạt <strong>" + score + " / " + questions.length + "</strong> câu đúng. Bạn đã nắm rất chắc quy trình kỹ thuật của KT1, KT2 và KT3 để sẵn sàng trình bày bảo vệ đồ án!</p>";
        nextBtn.disabled = true;
      }
    });

    resetBtn.addEventListener("click", () => {
      cur = 0; score = 0;
      states.fill(null);
      scoreBadge.textContent = "Điểm: 0 / " + questions.length;
      showQ();
    });

    showQ();
  }

  initHero();
  initKmeansLab();
  initDbscanLab();
  initQuiz();
})();
