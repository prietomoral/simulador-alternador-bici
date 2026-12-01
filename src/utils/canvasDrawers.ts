export function drawRoadScene(
  canvas: HTMLCanvasElement | null,
  offset: number,
  lightsOn: boolean,
  voltage: number,
  soc: number,
  speedPct: number
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const horizonY = h * 0.44;

  // Cielo
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#0284c7');
  skyGrad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY);

  // Sol
  const sunX = w * 0.82;
  const sunY = h * 0.22;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 14, sunX, sunY, 48);
  sunGlow.addColorStop(0, '#fef08a');
  sunGlow.addColorStop(0.5, 'rgba(254, 240, 138, 0.5)');
  sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();

  // Nubes
  drawCloud(ctx, w * 0.28, h * 0.22, 1.25);
  drawCloud(ctx, w * 0.58, h * 0.30, 0.95);

  // Colinas
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.quadraticCurveTo(w * 0.25, horizonY - 34, w * 0.52, horizonY);
  ctx.quadraticCurveTo(w * 0.78, horizonY - 38, w, horizonY - 8);
  ctx.lineTo(w, horizonY + 12);
  ctx.lineTo(0, horizonY + 12);
  ctx.fill();

  // Pradera y Carretera
  ctx.fillStyle = '#65a30d';
  ctx.fillRect(0, horizonY, w, h - horizonY);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(w * 0.47, horizonY);
  ctx.lineTo(w * 0.53, horizonY);
  ctx.lineTo(w * 0.80, h);
  ctx.lineTo(w * 0.20, h);
  ctx.closePath();
  ctx.fill();

  // Arcenes y línea central
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.47, horizonY);
  ctx.lineTo(w * 0.21, h);
  ctx.moveTo(w * 0.53, horizonY);
  ctx.lineTo(w * 0.79, h);
  ctx.stroke();

  ctx.setLineDash([18, 22]);
  ctx.lineDashOffset = -(offset % 40);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, horizonY + 4);
  ctx.lineTo(w * 0.5, h);
  ctx.stroke();
  ctx.setLineDash([]);

  // Haz de luces
  if (lightsOn) {
    const beamAlpha = Math.max(0.18, Math.min(0.55, (voltage - 11.2) / 3.2));
    const beamGrad = ctx.createLinearGradient(w * 0.5, h * 0.78, w * 0.5, horizonY + 10);
    beamGrad.addColorStop(0, `rgba(254, 249, 195, ${beamAlpha})`);
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.30, h * 0.78);
    ctx.lineTo(w * 0.44, horizonY + 10);
    ctx.lineTo(w * 0.56, horizonY + 10);
    ctx.lineTo(w * 0.70, h * 0.78);
    ctx.closePath();
    ctx.fill();
  }

  // Árboles
  for (let i = 0; i < 5; i++) {
    const progress = ((i / 5) + (offset * 0.0025)) % 1;
    const scale = 0.3 + progress * 1.15;
    const y = horizonY + progress * (h * 0.44);
    drawTree(ctx, w * 0.44 - progress * (w * 0.34), y, scale);
    drawTree(ctx, w * 0.56 + progress * (w * 0.34), y, scale);
  }

  // Capó rojo, salpicadero y volante
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.92);
  ctx.lineTo(w * 0.35, h * 0.72);
  ctx.lineTo(w * 0.65, h * 0.72);
  ctx.lineTo(w * 0.76, h * 0.92);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.35, h * 0.72);
  ctx.lineTo(w * 0.65, h * 0.72);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.90);
  ctx.quadraticCurveTo(w * 0.5, h * 0.83, w, h * 0.90);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.98, 62, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.98, 22, 0, Math.PI * 2);
  ctx.fill();

  // HUD superior flotante
  const hudX = 18;
  const hudY = 14;
  const hudW = w - 36;
  const hudH = 38;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.beginPath();
  ctx.roundRect(hudX, hudY, hudW, hudH, 9);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🔋 Batería 12 V', hudX + 14, hudY + 17);
  ctx.fillText('Alternador (Bici) ⚙️', hudX + hudW - 140, hudY + 17);

  ctx.fillStyle = '#475569';
  ctx.fillRect(hudX + 14, hudY + 26, hudW - 28, 5);

  if (speedPct > 2) {
    ctx.fillStyle = '#22c55e';
    const flowWidth = ((hudW - 28) * speedPct) / 100;
    ctx.fillRect(hudX + hudW - 14 - flowWidth, hudY + 26, flowWidth, 5);
  } else if (soc > 0) {
    ctx.fillStyle = '#38bdf8';
    const batWidth = ((hudW - 28) * soc) / 100;
    ctx.fillRect(hudX + 14, hudY + 26, batWidth, 5);
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(x, y, 13 * s, 0, Math.PI * 2);
  ctx.arc(x + 12 * s, y - 4 * s, 15 * s, 0, Math.PI * 2);
  ctx.arc(x + 25 * s, y, 12 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6 * scale, 15 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 3 * scale, y - 14 * scale, 6 * scale, 20 * scale);

  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(x, y - 22 * scale, 19 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(x - 4 * scale, y - 25 * scale, 12 * scale, 0, Math.PI * 2);
  ctx.fill();
}

export function drawOscilloscope(
  canvas: HTMLCanvasElement | null,
  phase: number,
  rpm: number,
  volts: number
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const thresholdY = h * 0.44;
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(0, thresholdY);
  ctx.lineTo(w, thresholdY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('Umbral Batería (12 V)', 8, thresholdY - 4);

  ctx.strokeStyle = volts >= 12 ? '#22c55e' : '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  if (rpm <= 50) {
    const flatY = h - 10;
    ctx.moveTo(0, flatY);
    ctx.lineTo(w, flatY);
  } else {
    const centerY = h - ((volts / 16) * (h - 20)) - 6;
    const amp = Math.min(12, 4 + (rpm / 4500) * 8);
    const freqCycles = 4 + (rpm / 4500) * 10;

    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * freqCycles + phase;
      const y = centerY - Math.abs(Math.sin(t)) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}