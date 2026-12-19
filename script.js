let runtimeChartInstance = null;

// ============================================================================
// 1. IMPLEMENTASI ALGORITMA QUICK SORT (LOMUTO PARTITION)
// ============================================================================

function partition(arr, low, high, counter) {
  const pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    counter.comparisons++;
    if (arr[j] <= pivot) {
      i++;
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
  }

  const temp = arr[i + 1];
  arr[i + 1] = arr[high];
  arr[high] = temp;
  return i + 1;
}

// A. Quick Sort - Iteratif (menggunakan stack eksplisit)
function quickSortIterative(arr) {
  const counter = { comparisons: 0 };
  if (arr.length <= 1) return counter;

  const stack = [[0, arr.length - 1]];
  while (stack.length > 0) {
    const [low, high] = stack.pop();
    if (low < high) {
      const p = partition(arr, low, high, counter);
      if (p - 1 > low) stack.push([low, p - 1]);
      if (p + 1 < high) stack.push([p + 1, high]);
    }
  }
  return counter;
}

// B. Quick Sort - Rekursif (menggunakan call stack sistem)
function quickSortRecursive(arr, low, high, counter) {
  if (low < high) {
    const p = partition(arr, low, high, counter);
    quickSortRecursive(arr, low, p - 1, counter);
    quickSortRecursive(arr, p + 1, high, counter);
  }
}

// ============================================================================
// 2. PERSIAPAN DATA & PENGUKURAN RUNNING TIME
// ============================================================================

function buildDataset(n, metric, scenario) {
  const base = [];
  // Ambil dari WEATHER_DATA asli; jika n > jumlah baris sampel, ulangi dengan variasi kecil
  for (let i = 0; i < n; i++) {
    const rec = WEATHER_DATA[i % WEATHER_DATA.length];
    const jitter = i >= WEATHER_DATA.length ? ((i * 17) % 100) / 1000 : 0;
    base.push(+(rec[metric] + jitter).toFixed(3));
  }

  if (scenario === "random") {
    // Fisher-Yates shuffle agar benar-benar acak (average case)
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [base[i], base[j]] = [base[j], base[i]];
    }
  } else if (scenario === "sorted") {
    base.sort((a, b) => a - b);
  } else if (scenario === "reverse") {
    base.sort((a, b) => b - a);
  } else if (scenario === "nearly") {
    base.sort((a, b) => a - b);
    const swaps = Math.max(1, Math.floor(n * 0.05));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * n);
      const j = Math.floor(Math.random() * n);
      [base[i], base[j]] = [base[j], base[i]];
    }
  }

  return base;
}

function benchmarkSort(type, sourceArr, iterations = 10) {
  let totalMs = 0;
  let lastComparisons = 0;
  let lastSorted = null;

  for (let i = 0; i < iterations; i++) {
    const arr = sourceArr.slice();
    const start = performance.now();
    if (type === "iterative") {
      const counter = quickSortIterative(arr);
      lastComparisons = counter.comparisons;
    } else {
      const counter = { comparisons: 0 };
      quickSortRecursive(arr, 0, arr.length - 1, counter);
      lastComparisons = counter.comparisons;
    }
    totalMs += performance.now() - start;
    lastSorted = arr;
  }

  return {
    avgTimeMs: totalMs / iterations,
    comparisons: lastComparisons,
    sortedArr: lastSorted
  };
}

// ============================================================================
// 3. KONTROL ANTARMUKA (UI), TABEL & GRAFIK
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("metricSelect").addEventListener("change", updateDatasetInfo);
  document.getElementById("scenarioSelect").addEventListener("change", updateDatasetInfo);
  document.getElementById("runBenchmarkBtn").addEventListener("click", runAnalysis);

  updateDatasetInfo();
  runAnalysis();
});

function updateDatasetInfo() {
  const metric = document.getElementById("metricSelect").value;
  const scenario = document.getElementById("scenarioSelect").value;
  const infoBox = document.getElementById("datasetDetails");

  const metricLabel = {
    temperature_c: "Suhu Harian (°C)",
    humidity: "Kelembaban (0.0 – 1.0)",
    wind_speed_kmh: "Kecepatan Angin (km/h)"
  }[metric];

  const scenarioLabel = {
    random: "Acak — Average Case O(n log n)",
    sorted: "Sudah Terurut Naik — Worst Case O(n²)",
    reverse: "Sudah Terurut Turun — Worst Case O(n²)",
    nearly: "Hampir Terurut (5% diacak)"
  }[scenario];

  infoBox.innerHTML = `
    <strong>Informasi Dataset Cuaca:</strong><br/>
    • Sumber: <b>Kaggle Weather Dataset (weatherHistory.csv)</b><br/>
    • Jumlah Baris Tersedia di <code>data.js</code>: <b>${WEATHER_DATA.length.toLocaleString("id-ID")}</b> baris<br/>
    • Parameter Uji: <b>${metricLabel}</b><br/>
    • Skenario: <b>${scenarioLabel}</b>
  `;
}

function setPreset(type) {
  const input = document.getElementById("inputSizes");
  const scenario = document.getElementById("scenarioSelect");

  if (type === "standard") {
    input.value = "100, 500, 1000, 2000, 3000, 5000";
    scenario.value = "random";
  } else if (type === "large") {
    input.value = "500, 1000, 2500, 5000, 7500, 10000";
    scenario.value = "random";
  } else if (type === "worstcase") {
    input.value = "100, 500, 1000, 2000, 3000, 4000";
    scenario.value = "sorted";
  }
  updateDatasetInfo();
}

function runAnalysis() {
  const metric = document.getElementById("metricSelect").value;
  const scenario = document.getElementById("scenarioSelect").value;
  const useIter = document.getElementById("chkIter").checked;
  const useRec = document.getElementById("chkRec").checked;

  const nValues = document.getElementById("inputSizes").value
    .split(",")
    .map((val) => parseInt(val.trim(), 10))
    .filter((val) => !isNaN(val) && val > 0)
    .sort((a, b) => a - b);

  if (nValues.length === 0) {
    alert("Masukkan minimal satu angka ukuran input (n) yang valid.");
    return;
  }

  const tbody = document.querySelector("#resultTable tbody");
  tbody.innerHTML = "";

  const labels = [];
  const dataIter = [];
  const dataRec = [];

  nValues.forEach((n) => {
    labels.push(n.toString());
    const sourceArr = buildDataset(n, metric, scenario);
    const reps = n >= 5000 ? 3 : 8;

    let minVal = Math.min(...sourceArr);
    let maxVal = Math.max(...sourceArr);

    // 1. Quick Sort Iteratif
    let tIter = null;
    let iterCmpText = "-";
    if (useIter) {
      const res = benchmarkSort("iterative", sourceArr, reps);
      tIter = res.avgTimeMs;
      iterCmpText = res.comparisons.toLocaleString("id-ID");
      minVal = res.sortedArr[0];
      maxVal = res.sortedArr[res.sortedArr.length - 1];
    }
    dataIter.push(tIter);

    // 2. Quick Sort Rekursif (dilindungi try-catch agar tidak crash saat call stack penuh)
    let tRec = null;
    let recTimeText = "-";
    let recCmpText = "-";
    if (useRec) {
      try {
        const res = benchmarkSort("recursive", sourceArr, reps);
        tRec = res.avgTimeMs;
        recTimeText = tRec.toFixed(4);
        recCmpText = res.comparisons.toLocaleString("id-ID");
      } catch (e) {
        recTimeText = '<span class="text-warn">Overflow</span>';
        recCmpText = '<span class="text-warn">Stack Overflow</span>';
      }
    }
    dataRec.push(tRec);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${n.toLocaleString("id-ID")}</td>
      <td>${minVal.toFixed(2)} – ${maxVal.toFixed(2)}</td>
      <td>${tIter !== null ? tIter.toFixed(4) : "-"}</td>
      <td>${iterCmpText}</td>
      <td>${recTimeText}</td>
      <td>${recCmpText}</td>
    `;
    tbody.appendChild(tr);
  });

  renderChart(labels, { useIter, dataIter, useRec, dataRec });
}

function renderChart(labels, series) {
  const ctx = document.getElementById("runtimeChart").getContext("2d");

  if (runtimeChartInstance) {
    runtimeChartInstance.destroy();
  }

  const datasets = [];

  if (series.useIter) {
    datasets.push({
      label: "Quick Sort - Iteratif (Stack Eksplisit)",
      data: series.dataIter,
      borderColor: "#16a34a",
      backgroundColor: "#16a34a",
      borderWidth: 2.5,
      tension: 0.2
    });
  }

  if (series.useRec) {
    datasets.push({
      label: "Quick Sort - Rekursif (Call Stack)",
      data: series.dataRec,
      borderColor: "#2563eb",
      backgroundColor: "#2563eb",
      borderWidth: 2.5,
      borderDash: [5, 5],
      tension: 0.2
    });
  }

  runtimeChartInstance = new Chart(ctx, {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false
      },
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y !== null ? ctx.parsed.y.toFixed(4) + " ms" : "Stack Overflow / N/A"}`
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: "Ukuran Masukan (n)"
          }
        },
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "Rata-rata Running Time (milidetik)"
          }
        }
      }
    }
  });
}
