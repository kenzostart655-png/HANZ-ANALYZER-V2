let hanzDailyData = [];
let hanzChartView = { start: 0, count: 80 };
let hanzChartGeometry = null;
let hanzSelectedCandleIndex = null;
let hanzCurrentTimeframe = "D1";
let hanzTimeframeRequest = 0;

async function hanzSelectTimeframe(tf) {
  const allowed = ["M1","M5","M15","M30","H1","H4","D1","W1","MN"];
  if (!allowed.includes(tf)) return;

  const token = ++hanzTimeframeRequest;
  hanzCurrentTimeframe = tf;
  hanzDailyData = [];
  hanzChartGeometry = null;
  hanzSelectedCandleIndex = null;
  hanzChartView.start = 0;

  const tooltip = document.getElementById("hanzChartTooltip");
  const status = document.getElementById("chartStatus");
  const meta = document.getElementById("chartMeta");
  if (tooltip) tooltip.hidden = true;

  document.querySelectorAll("#hanzTimeframes .hanz-timeframe").forEach(button => {
    button.classList.toggle("active", button.dataset.timeframe === tf);
  });

  if (status) status.textContent = "Memuat arsip " + tf + "...";
  if (meta) meta.textContent = "Membaca data historis lokal.";

  try {
    const response = await fetch("./data/timeframes/historical_" + tf + ".json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const loaded = await response.json();
    if (token !== hanzTimeframeRequest) return;
    if (!Array.isArray(loaded) || !loaded.length) throw new Error("Data kosong");

    hanzDailyData = loaded;
    hanzChartView.start = Math.max(0, hanzDailyData.length - hanzChartView.count);
    drawHistoricalChart();
  } catch (error) {
    if (token !== hanzTimeframeRequest) return;
    if (status) status.textContent = "Arsip " + tf + " gagal dimuat: " + error.message;
    if (meta) meta.textContent = "Periksa file timeframe lokal.";
  }
}

async function drawHistoricalChart() {
  const canvas = document.getElementById("hanzHistoricalChart");
  if (!canvas) return;

  const status = document.getElementById("chartStatus");
  const meta = document.getElementById("chartMeta");
  const tooltip = document.getElementById("hanzChartTooltip");

  try {
    if (!hanzDailyData.length) throw new Error("Data timeframe belum dimuat");

    if (!hanzDailyData.length) throw new Error("Data kosong");

    const count = Math.min(hanzChartView.count, hanzDailyData.length);
    const start = Math.max(0, Math.min(hanzChartView.start, hanzDailyData.length - count));
    hanzChartView.start = start;
    const data = hanzDailyData.slice(start, start + count);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 16, right: 58, bottom: 25, left: 8 };
    const values = data.flatMap(d => [d.high, d.low]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 0.0001;
    const plotHeight = height - pad.top - pad.bottom;
    const plotWidth = width - pad.left - pad.right;
    const y = v => pad.top + (max - v) / range * plotHeight;

    ctx.font = "10px sans-serif";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {
      const gy = pad.top + i * plotHeight / 4;
      const price = max - i * range / 4;
      ctx.strokeStyle = "rgba(120,170,210,.20)";
      ctx.beginPath();
      ctx.moveTo(pad.left, gy);
      ctx.lineTo(width - pad.right, gy);
      ctx.stroke();

      ctx.fillStyle = "#8db9d9";
      ctx.textAlign = "right";
      ctx.fillText(price.toFixed(5), width - 5, gy + 3);
    }

    const step = plotWidth / data.length;
    const candleWidth = Math.max(2, Math.min(9, step * .58));

    data.forEach((d, i) => {
      const x = pad.left + step * (i + .5);
      const up = d.close >= d.open;
      const color = up ? "#24e6a3" : "#ff5578";

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y(d.high));
      ctx.lineTo(x, y(d.low));
      ctx.stroke();

      const top = Math.min(y(d.open), y(d.close));
      const bodyHeight = Math.max(1.5, Math.abs(y(d.open) - y(d.close)));
      ctx.fillRect(x - candleWidth / 2, top, candleWidth, bodyHeight);
    });

    ctx.fillStyle = "#8db9d9";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(data[0].time, pad.left, height - 6);
    ctx.textAlign = "right";
    ctx.fillText(data[data.length - 1].time, width - pad.right, height - 6);

    hanzChartGeometry = { data, pad, step, width, height, y };

    hanzRenderSelectedCandle();
    meta.textContent = data.length + " candle " + hanzCurrentTimeframe +
      " · " + data[0].time + " — " + data[data.length - 1].time;
    status.textContent = "Data historis lokal berhasil dimuat · " +
      hanzDailyData.length + " candle tersedia.";
  } catch (error) {
    status.textContent = "Chart belum dapat dimuat: " + error.message;
  }
}

function hanzRenderSelectedCandle() {
  const canvas = document.getElementById("hanzHistoricalChart");
  const tooltip = document.getElementById("hanzChartTooltip");
  const ohlc = document.getElementById("hanzChartOhlc");
  const g = hanzChartGeometry;

  if (!canvas || !tooltip || !ohlc || !g) return;

  const localIndex = hanzSelectedCandleIndex === null
    ? -1
    : hanzSelectedCandleIndex - hanzChartView.start;

  if (localIndex < 0 || localIndex >= g.data.length) {
    tooltip.hidden = true;
    return;
  }

  const d = g.data[localIndex];
  const px = g.pad.left + g.step * (localIndex + .5);
  const py = g.y(d.close);
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.strokeStyle = "rgba(220,235,255,.75)";
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, g.pad.top);
  ctx.lineTo(px, g.height - g.pad.bottom);
  ctx.moveTo(g.pad.left, py);
  ctx.lineTo(g.width - g.pad.right, py);
  ctx.stroke();
  ctx.setLineDash([]);

  ohlc.innerHTML =
    "<div style='grid-column:1/-1;color:#a9bfd3;font-size:11px;margin-bottom:2px'>" + d.time + "</div>" +
    "<div style='padding:8px;background:#172b40;border-radius:7px'><small style='color:#9bb0c5'>OPEN</small><div style='color:#eaf4ff;font-weight:bold'>" + d.open.toFixed(5) + "</div></div>" +
    "<div style='padding:8px;background:#172b40;border-radius:7px'><small style='color:#9bb0c5'>HIGH</small><div style='color:#38d996;font-weight:bold'>" + d.high.toFixed(5) + "</div></div>" +
    "<div style='padding:8px;background:#172b40;border-radius:7px'><small style='color:#9bb0c5'>LOW</small><div style='color:#ff7185;font-weight:bold'>" + d.low.toFixed(5) + "</div></div>" +
    "<div style='padding:8px;background:#172b40;border-radius:7px'><small style='color:#9bb0c5'>CLOSE</small><div style='color:#eaf4ff;font-weight:bold'>" + d.close.toFixed(5) + "</div></div>";

  tooltip.hidden = false;
  const left = Math.max(4, Math.min(px + 12, g.width - tooltip.offsetWidth - 4));
  tooltip.style.left = left + "px";
  tooltip.style.top = "8px";
}

function hanzShowChartCrosshair(event) {
  const canvas = document.getElementById("hanzHistoricalChart");
  const status = document.getElementById("chartStatus");
  const g = hanzChartGeometry;

  if (!canvas || !g || !g.data) return;

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const index = Math.floor((x - g.pad.left) / g.step);

  if (index < 0 || index >= g.data.length) return;

  const absoluteIndex = hanzChartView.start + index;

  if (hanzSelectedCandleIndex === absoluteIndex) {
    hanzHideChartCrosshair();
    if (status) status.textContent = "Tooltip ditutup.";
    return;
  }

  hanzSelectedCandleIndex = absoluteIndex;
  hanzRenderSelectedCandle();

  const d = g.data[index];
  if (status) status.textContent = "Candle dipilih: " + d.time + " · OHLC tampil.";
}

function hanzHideChartCrosshair() {
  const tooltip = document.getElementById("hanzChartTooltip");
  hanzSelectedCandleIndex = null;
  if (tooltip) tooltip.hidden = true;
  if (hanzDailyData.length) drawHistoricalChart();
}

let hanzChartPointer = null;

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("hanzHistoricalChart");
  const closeButton = document.getElementById("hanzChartClose");

  if (closeButton) {
    closeButton.addEventListener("click", event => {
      event.stopPropagation();
      hanzHideChartCrosshair();
      const status = document.getElementById("chartStatus");
      if (status) status.textContent = "Tooltip OHLC ditutup.";
    });
  }

  if (!canvas) return;

  canvas.addEventListener("pointerdown", event => {
    if (!hanzChartGeometry) return;

    hanzChartPointer = {
      id: event.pointerId,
      startX: event.clientX,
      startView: hanzChartView.start,
      moved: false
    };

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (_) {}
  });

  canvas.addEventListener("pointermove", event => {
    const drag = hanzChartPointer;
    if (!drag || event.pointerId !== drag.id) return;

    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 8) drag.moved = true;
    if (!drag.moved || !hanzChartGeometry) return;

    const step = hanzChartGeometry.step;
    const count = Math.min(hanzChartView.count, hanzDailyData.length);
    const maxStart = Math.max(0, hanzDailyData.length - count);
    const nextStart = Math.max(
      0,
      Math.min(maxStart, drag.startView - Math.round(delta / step))
    );

    if (nextStart !== hanzChartView.start) {
      hanzChartView.start = nextStart;
      drawHistoricalChart();
      const status = document.getElementById("chartStatus");
      if (status) status.textContent = "Menggeser arsip historis...";
    }
  });

  canvas.addEventListener("pointerup", event => {
    const drag = hanzChartPointer;
    if (!drag || event.pointerId !== drag.id) return;

    hanzChartPointer = null;

    if (drag.moved) {
      drawHistoricalChart();
      const status = document.getElementById("chartStatus");
      if (status) status.textContent = "Rentang historis diperbarui.";
    } else {
      hanzShowChartCrosshair(event);
    }

    try {
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    } catch (_) {}
  });

  canvas.addEventListener("pointercancel", () => {
    hanzChartPointer = null;
  });

  const timeframeBar = document.getElementById("hanzTimeframes");
  if (timeframeBar) {
    timeframeBar.addEventListener("click", event => {
      const button = event.target.closest("[data-timeframe]");
      if (button) hanzSelectTimeframe(button.dataset.timeframe);
    });
  }

  hanzSelectTimeframe("D1");
});

window.addEventListener("resize", () => {
  if (hanzDailyData.length) drawHistoricalChart();
});
