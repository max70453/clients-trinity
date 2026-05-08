const Charts = {
  renderBarChart(canvasId, labels, values, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 20, bottom: 50, left: 55 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;
    const max = Math.max(...values, 1);
    const color = options.color || '#2563eb';

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter,sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(((max * i / 4)).toFixed(1), pad.left - 6, y + 4);
    }

    // Bars
    const barW = Math.max(4, chartW / labels.length - 4);
    labels.forEach((label, i) => {
      const x = pad.left + (i / labels.length) * chartW + (chartW / labels.length - barW) / 2;
      const barH = (values[i] / max) * chartH;
      const y = pad.top + chartH - barH;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barW, barH, [3, 3, 0, 0]) : ctx.rect(x, y, barW, barH);
      ctx.fill();

      // X labels (every N)
      const step = Math.ceil(labels.length / 10);
      if (i % step === 0) {
        ctx.fillStyle = '#64748b'; ctx.font = '10px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(label, x + barW / 2, pad.top + chartH + 16);
      }
    });

    if (options.title) {
      ctx.fillStyle = '#1e293b'; ctx.font = 'bold 13px Inter,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(options.title, W / 2, 14);
    }
  },

  renderDonutChart(canvasId, labels, values, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const r = Math.min(W, H) / 2 - 20;
    const inner = r * 0.55;
    const total = values.reduce((a, b) => a + b, 0) || 1;
    const colors = options.colors || ['#2563eb','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

    ctx.clearRect(0, 0, W, H);
    let angle = -Math.PI / 2;
    values.forEach((v, i) => {
      const slice = (v / total) * 2 * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      angle += slice;
    });

    // Inner circle (donut hole)
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff'; ctx.fill();

    // Center text
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 14px Inter,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(options.centerText || '', cx, cy + 5);
  }
};
