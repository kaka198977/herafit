/* ============================================================
   HeraFit — Charts (canvas puro, sem dependências)
   ============================================================ */

const Charts = (function () {
  const AXIS = "#6c8098";
  const GRID = "rgba(255,255,255,.07)";
  const FONT = "11px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

  function prep(canvas) {
    const wrap = canvas.parentElement;
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function empty(canvas, text) {
    const { ctx, w, h } = prep(canvas);
    ctx.font = FONT;
    ctx.fillStyle = AXIS;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text || "Sem dados para exibir", w / 2, h / 2);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fmtVal(v, unit) {
    const n = Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("pt-BR") : (Math.round(v * 10) / 10).toLocaleString("pt-BR");
    return unit ? `${n} ${unit}` : n;
  }

  function line(canvas, opts) {
    const o = opts || {};
    const data = (o.data || []).filter((d) => Number.isFinite(Number(d.value)));
    if (!data.length) return empty(canvas, o.emptyText);
    const { ctx, w, h } = prep(canvas);
    const pad = { l: 46, r: 16, t: 16, b: 26 };
    const cw = w - pad.l - pad.r;
    const ch = h - pad.t - pad.b;
    const values = data.map((d) => Number(d.value));
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (Number.isFinite(Number(o.goal))) {
      min = Math.min(min, Number(o.goal));
      max = Math.max(max, Number(o.goal));
    }
    if (max - min < 1) {
      const c = (max + min) / 2;
      min = c - 1;
      max = c + 1;
    } else {
      const p = (max - min) * 0.18;
      min -= p;
      max += p;
    }

    ctx.font = FONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ch * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = AXIS;
      ctx.fillText(fmtVal(max - ((max - min) * i) / 4), pad.l - 8, y);
    }

    const n = data.length;
    const xAt = (i) => (n === 1 ? pad.l + cw / 2 : pad.l + (cw * i) / (n - 1));
    const yAt = (v) => pad.t + ch * (1 - (v - min) / (max - min));

    if (Number.isFinite(Number(o.goal))) {
      const gy = yAt(Number(o.goal));
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(w - pad.r, gy);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(`meta ${fmtVal(Number(o.goal), o.unit)}`, pad.l + 4, gy - 3);
    }

    const color = o.color || "#c9f538";
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
    grad.addColorStop(0, o.fill || "rgba(201,245,56,.28)");
    grad.addColorStop(1, "rgba(201,245,56,0)");
    ctx.beginPath();
    ctx.moveTo(xAt(0), yAt(values[0]));
    values.forEach((v, i) => ctx.lineTo(xAt(i), yAt(v)));
    ctx.lineTo(xAt(n - 1), pad.t + ch);
    ctx.lineTo(xAt(0), pad.t + ch);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    values.forEach((v, i) => {
      const x = xAt(i);
      const y = yAt(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    values.forEach((v, i) => {
      ctx.beginPath();
      ctx.arc(xAt(i), yAt(v), 3.4, 0, Math.PI * 2);
      ctx.fillStyle = "#0b1118";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = AXIS;
    const step = Math.max(1, Math.ceil(n / 6));
    data.forEach((d, i) => {
      if ((n - 1 - i) % step !== 0) return;
      ctx.fillText(d.label || "", xAt(i), pad.t + ch + 8);
    });
  }

  function bars(canvas, opts) {
    const o = opts || {};
    const data = o.data || [];
    if (!data.length) return empty(canvas, o.emptyText);
    const { ctx, w, h } = prep(canvas);
    const pad = { l: 42, r: 14, t: 24, b: 26 };
    const cw = w - pad.l - pad.r;
    const maxLabels = Math.max(2, Math.floor(cw / 46));
    const labelStep = Math.max(1, Math.ceil(data.length / maxLabels));
    const ch = h - pad.t - pad.b;
    const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0), Number(o.goal) || 0);
    const max = maxVal * 1.15;

    ctx.font = FONT;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    for (let i = 0; i <= 3; i++) {
      const y = pad.t + (ch * i) / 3;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.strokeStyle = GRID;
      ctx.stroke();
      ctx.fillStyle = AXIS;
      ctx.fillText(fmtVal(max - (max * i) / 3), pad.l - 8, y);
    }

    const n = data.length;
    const slot = cw / n;
    const barW = Math.max(8, Math.min(36, slot * 0.58));

    if (Number.isFinite(Number(o.goal)) && Number(o.goal) > 0) {
      const gy = pad.t + ch * (1 - Number(o.goal) / max);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(w - pad.r, gy);
      ctx.stroke();
      ctx.restore();
    }

    data.forEach((d, i) => {
      const v = Number(d.value) || 0;
      const bh = v > 0 ? Math.max(3, (v / max) * ch) : 0;
      const x = pad.l + slot * i + (slot - barW) / 2;
      const y = pad.t + ch - bh;
      if (bh > 0) {
        roundRect(ctx, x, y, barW, bh, Math.min(7, barW / 2));
        ctx.fillStyle = d.color || o.color || "#c9f538";
        ctx.fill();
      }
      if (o.showValues && v > 0) {
        ctx.fillStyle = "#a8b8c9";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.font = "10px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText(fmtVal(v), x + barW / 2, y - 3);
        ctx.font = FONT;
      }
      if ((data.length - 1 - i) % labelStep === 0) {
        ctx.fillStyle = AXIS;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(d.label || "", x + barW / 2, pad.t + ch + 8);
      }
    });
  }

  return { line, bars };
})();
