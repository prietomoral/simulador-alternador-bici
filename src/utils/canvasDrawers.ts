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
  const horizonY = h * 0.42;

  // Punto de fuga a la izquierda para circular por el CARRIL DERECHO (España)
  const vanishX = w * 0.38;

  ctx.clearRect(0, 0, w, h);

  // 1. CIELO TROPICAL REALISTA
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#0369a1');
  skyGrad.addColorStop(0.5, '#38bdf8');
  skyGrad.addColorStop(0.85, '#e0f2fe');
  skyGrad.addColorStop(1, '#fef9c3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, horizonY);

  // Sol
  const sunX = w * 0.78;
  const sunY = h * 0.19;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 95);
  sunHalo.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  sunHalo.addColorStop(0.3, 'rgba(254, 240, 138, 0.55)');
  sunHalo.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 95, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();

  drawTropicalCloud(ctx, w * 0.24, h * 0.19, 1.25);
  drawTropicalCloud(ctx, w * 0.52, h * 0.25, 0.92);

  drawCoastalSkyline(ctx, w, horizonY);

  // 2. TERRENO NATURAL Y BERMA EN PERSPECTIVA
  const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  groundGrad.addColorStop(0, '#84cc16');
  groundGrad.addColorStop(0.35, '#65a30d');
  groundGrad.addColorStop(1, '#3f6212');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // Berma de arena/grava
  ctx.fillStyle = '#d6c79c';
  ctx.beginPath();
  ctx.moveTo(vanishX - w * 0.045, horizonY);
  ctx.lineTo(vanishX + w * 0.045, horizonY);
  ctx.lineTo(w * 0.98, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // 3. AUTOPISTA DE ASFALTO REALISTA (CONDUCCIÓN POR EL CARRIL DERECHO)
  const roadLeftTop = vanishX - w * 0.032;
  const roadRightTop = vanishX + w * 0.032;
  const roadLeftBottom = -w * 0.12;
  const roadRightBottom = w * 0.92;

  const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  roadGrad.addColorStop(0, '#94a3b8');
  roadGrad.addColorStop(0.18, '#64748b');
  roadGrad.addColorStop(0.55, '#475569');
  roadGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = roadGrad;
  ctx.beginPath();
  ctx.moveTo(roadLeftTop, horizonY);
  ctx.lineTo(roadRightTop, horizonY);
  ctx.lineTo(roadRightBottom, h);
  ctx.lineTo(roadLeftBottom, h);
  ctx.closePath();
  ctx.fill();

  // Huellas de rodadura centradas en el CARRIL DERECHO
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.moveTo(vanishX + w * 0.005, horizonY);
  ctx.lineTo(vanishX + w * 0.025, horizonY);
  ctx.lineTo(w * 0.80, h);
  ctx.lineTo(w * 0.36, h);
  ctx.closePath();
  ctx.fill();

  // Línea continua del arcén derecho
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(roadRightTop - 3, horizonY);
  ctx.lineTo(roadRightBottom - 16, h);
  ctx.stroke();

  // Línea blanca discontinua central (a la izquierda del volante)
  drawSpanishCenterLine(ctx, vanishX, w * 0.24, horizonY, h, offset);

  // Guardarraíles metálicos laterales
  drawGuardrails(ctx, vanishX, w, h, horizonY, offset);

  // 4. HAZ DE FAROS LED PROYECTADO SOBRE EL CARRIL DERECHO
  if (lightsOn) {
    const beamAlpha = Math.max(0.18, Math.min(0.55, (voltage - 11.2) / 3.2));
    const beamGrad = ctx.createLinearGradient(w * 0.52, h * 0.82, vanishX + 14, horizonY + 12);
    beamGrad.addColorStop(0, `rgba(255, 255, 235, ${beamAlpha})`);
    beamGrad.addColorStop(0.55, `rgba(254, 249, 195, ${beamAlpha * 0.45})`);
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');

    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.82);
    ctx.lineTo(vanishX + 2, horizonY + 12);
    ctx.lineTo(vanishX + 28, horizonY + 12);
    ctx.lineTo(w * 0.86, h * 0.82);
    ctx.closePath();
    ctx.fill();
  }

  // 5. PALMERAS TROPICALES EN PERSPECTIVA
  const numItems = 6;
  for (let i = 0; i < numItems; i++) {
    const progress = ((i / numItems) + (offset * 0.0026)) % 1;
    const eased = Math.pow(progress, 1.45);
    const scale = 0.22 + eased * 1.3;
    const y = horizonY + eased * (h * 0.48);
    const leftX = (vanishX - w * 0.055) - eased * (w * 0.36);
    const rightX = (vanishX + w * 0.055) + eased * (w * 0.54);

    drawBrightPalmTree(ctx, leftX, y, scale, -1);
    drawBrightPalmTree(ctx, rightX, y, scale, 1);
  }

  // 6. METAS VOLANTES LENTAS (Solo muestran los metros que faltan: 750 m, 500 m, 250 m)
  const flyingSprints = [
    { targetPct: 25, remainingMeters: 750, accentColor: '#38bdf8' },
    { targetPct: 50, remainingMeters: 500, accentColor: '#facc15' },
    { targetPct: 75, remainingMeters: 250, accentColor: '#fb923c' },
  ];

  for (const sprint of flyingSprints) {
    // Rango amplio de 12 % para que se acerque despacio y se lea perfectamente
    const startSoc = sprint.targetPct - 8;
    const endSoc = sprint.targetPct + 4;
    if (soc >= startSoc && soc <= endSoc) {
      const sprintProgress = (soc - startSoc) / (endSoc - startSoc);
      drawFlyingSprintArch(
        ctx,
        vanishX,
        w,
        h,
        horizonY,
        sprintProgress,
        sprint.remainingMeters,
        sprint.accentColor
      );
    }
  }

  // 7. ARCO DE META FINAL AL LLEGAR AL 95% - 100%
  if (soc >= 95) {
    const finishProgress = soc >= 100 ? 0.52 : ((soc - 95) / 5) * 0.52;
    drawFinishLineArch(ctx, vanishX, w, h, horizonY, finishProgress, soc >= 100);
  }

  // 8. SALPICADERO COMPLETO CON MARCADOR DESPEJADO Y VOLANTE DEPORTIVO
  drawRealisticDashboardAndWheel(ctx, w, h, speedPct, voltage, soc, offset);

  // 9. BARRA HUD SUPERIOR FLOTANTE
  const hudX = 18;
  const hudY = 12;
  const hudW = w - 36;
  const hudH = 38;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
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

/* --- ARCO DE META VOLANTE (SOLO METROS RESTANTES, AVANCE LENTO) --- */
function drawFlyingSprintArch(
  ctx: CanvasRenderingContext2D,
  vanishX: number,
  w: number,
  h: number,
  horizonY: number,
  progress: number,
  metersLeft: number,
  accentColor: string
) {
  // Avance lineal suave para que permanezca más tiempo en la zona media y legible
  const p = 0.08 + progress * 0.84;
  const y = horizonY + p * (h - horizonY);
  const centerX = vanishX + (w * 0.40 - vanishX) * p;
  const roadHalfWidth = w * (0.032 + p * 0.44);
  const leftPostX = centerX - roadHalfWidth;
  const rightPostX = centerX + roadHalfWidth;
  const archHeight = 34 + p * 120;

  // Línea discontinua transversal en el asfalto
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(2, p * 6);
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(leftPostX, y);
  ctx.lineTo(rightPostX, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Postes laterales
  const postW = Math.max(3, p * 11);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(leftPostX - postW / 2, y - archHeight, postW, archHeight);
  ctx.fillRect(rightPostX - postW / 2, y - archHeight, postW, archHeight);

  ctx.fillStyle = accentColor;
  ctx.fillRect(leftPostX - 1.5, y - archHeight, 3, archHeight);
  ctx.fillRect(rightPostX - 1.5, y - archHeight, 3, archHeight);

  // Pancarta superior limpia solo con los metros que faltan
  const bannerH = Math.max(18, p * 40);
  const bannerY = y - archHeight;

  ctx.fillStyle = 'rgba(9, 13, 22, 0.94)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(1.5, p * 3);
  ctx.beginPath();
  ctx.roundRect(leftPostX - postW, bannerY, roadHalfWidth * 2 + postW * 2, bannerH, 6);
  ctx.fill();
  ctx.stroke();

  const fontSize = Math.max(10, Math.round(p * 23));
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `🚩 FALTAN ${metersLeft} m`,
    centerX,
    bannerY + bannerH * 0.68
  );
  ctx.textAlign = 'left';
}

/* --- LÍNEA BLANCA DISCONTINUA CENTRAL (NORMATIVA ESPAÑOLA) --- */
function drawSpanishCenterLine(
  ctx: CanvasRenderingContext2D,
  topX: number,
  bottomX: number,
  horizonY: number,
  h: number,
  offset: number
) {
  const segments = 9;
  const cycle = (offset * 0.008) % 1;

  for (let i = 0; i < segments; i++) {
    const t1 = (i + cycle) / segments;
    const t2 = (i + cycle + 0.45) / segments;
    if (t1 >= 1) continue;

    const p1 = Math.pow(t1, 1.55);
    const p2 = Math.pow(Math.min(1, t2), 1.55);

    const y1 = horizonY + p1 * (h - horizonY);
    const y2 = horizonY + p2 * (h - horizonY);

    const x1 = topX + (bottomX - topX) * p1;
    const x2 = topX + (bottomX - topX) * p2;

    const lineW = Math.max(1.5, p1 * 6.5);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

/* --- GUARDARRAÍLES METÁLICOS LATERALES --- */
function drawGuardrails(
  ctx: CanvasRenderingContext2D,
  vanishX: number,
  w: number,
  h: number,
  horizonY: number,
  offset: number
) {
  const posts = 9;
  const cycle = (offset * 0.004) % 1;

  const leftTop = vanishX - w * 0.036;
  const rightTop = vanishX + w * 0.036;
  const leftBottom = -w * 0.05;
  const rightBottom = w * 0.94;

  for (let i = 0; i < posts; i++) {
    const t = (i + cycle) / posts;
    const p = Math.pow(t, 1.45);
    const y = horizonY + p * (h - horizonY);
    const postH = 4 + p * 18;
    const postW = Math.max(1.5, p * 4);

    const lx = leftTop + (leftBottom - leftTop) * p;
    const rx = rightTop + (rightBottom - rightTop) * p;

    ctx.fillStyle = '#475569';
    ctx.fillRect(lx - postW / 2, y - postH, postW, postH);
    ctx.fillRect(rx - postW / 2, y - postH, postW, postH);

    ctx.fillStyle = '#fb923c';
    ctx.fillRect(lx - postW / 2, y - postH * 0.75, postW, Math.max(1.5, p * 3));
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(rx - postW / 2, y - postH * 0.75, postW, Math.max(1.5, p * 3));
  }

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(leftTop, horizonY - 3);
  ctx.lineTo(leftBottom, h - 14);
  ctx.moveTo(rightTop, horizonY - 3);
  ctx.lineTo(rightBottom, h - 14);
  ctx.stroke();
}

/* --- SALPICADERO COMPLETO CON VELOCÍMETRO TOTALMENTE VISIBLE Y VOLANTE --- */
function drawRealisticDashboardAndWheel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  speedPct: number,
  voltage: number,
  soc: number,
  offset: number
) {
  const cx = w * 0.37;
  const cy = h * 0.915;
  const radius = 56;
  const displaySpeedKmh = Math.round((speedPct / 100) * 120);
  const roundedSoc = Math.round(soc);
  const remainingMeters = Math.max(0, Math.round((100 - soc) * 10));

  // 1. CUERPO PRINCIPAL DEL SALPICADERO
  const dashGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
  dashGrad.addColorStop(0, '#334155');
  dashGrad.addColorStop(0.22, '#1e293b');
  dashGrad.addColorStop(0.65, '#0f172a');
  dashGrad.addColorStop(1, '#090d16');

  ctx.fillStyle = dashGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.80);
  ctx.quadraticCurveTo(cx, h * 0.65, w * 0.54, h * 0.78);
  ctx.lineTo(w, h * 0.81);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.80);
  ctx.quadraticCurveTo(cx, h * 0.65, w * 0.54, h * 0.78);
  ctx.lineTo(w, h * 0.81);
  ctx.stroke();

  // Tira LED ambiental
  ctx.strokeStyle = speedPct > 5 ? '#38bdf8' : '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.855);
  ctx.lineTo(cx - radius - 22, h * 0.835);
  ctx.moveTo(cx + radius + 22, h * 0.835);
  ctx.lineTo(w, h * 0.865);
  ctx.stroke();

  // 2. REJILLAS DE AIREACIÓN
  drawAirVent(ctx, w * 0.07, h * 0.87, 56, 24);
  drawAirVent(ctx, w * 0.59, h * 0.875, 48, 20);
  drawAirVent(ctx, w * 0.66, h * 0.88, 48, 20);
  drawAirVent(ctx, w * 0.91, h * 0.885, 56, 24);

  // 3. PANTALLA MULTIMEDIA CENTRAL (GPS, batería y metros restantes hasta meta)
  const screenX = w * 0.565;
  const screenY = h * 0.725;
  const screenW = 158;
  const screenH = 56;

  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(screenX, screenY, screenW, screenH, 7);
  ctx.fill();
  ctx.stroke();

  // Mini mapa GPS
  ctx.fillStyle = '#132a3a';
  ctx.fillRect(screenX + 5, screenY + 5, 52, screenH - 10);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(screenX + 12, screenY + screenH - 8);
  ctx.lineTo(screenX + 26, screenY + 26);
  ctx.lineTo(screenX + 44, screenY + 12);
  ctx.stroke();

  // Telemetría y distancia a meta
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 9.5px sans-serif';
  ctx.fillText(`BAT: ${roundedSoc}%  |  ${voltage.toFixed(1)} V`, screenX + 62, screenY + 18);
  ctx.fillStyle = '#facc15';
  ctx.font = '900 10.5px sans-serif';
  ctx.fillText(`META: ${remainingMeters} m`, screenX + 62, screenY + 33);
  ctx.fillStyle = speedPct > 0 ? '#22c55e' : '#94a3b8';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText(
    roundedSoc >= 100 ? '🏁 META ALCANZADA' : speedPct > 0 ? '● CARGANDO' : '● EN ESPERA',
    screenX + 62,
    screenY + 47
  );

  // 4. CUADRO DE INSTRUMENTOS DIGITAL (Velocidad en la parte superior despejada)
  const clusterW = 152;
  const clusterH = 60;
  const clusterX = cx - clusterW / 2;
  const clusterY = h * 0.625;

  ctx.fillStyle = '#060a12';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(clusterX, clusterY, clusterW, clusterH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px sans-serif';
  ctx.fillText(`${displaySpeedKmh}`, cx - 14, clusterY + 28);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('km/h', cx + 26, clusterY + 27);

  const barX = clusterX + 14;
  const barY = clusterY + 36;
  const barW = clusterW - 28;
  const barH = 6;

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 3);
  ctx.fill();

  if (speedPct > 0) {
    ctx.fillStyle = speedPct > 80 ? '#ef4444' : speedPct > 50 ? '#facc15' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(barX, barY, (barW * speedPct) / 100, barH, 3);
    ctx.fill();
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('0', clusterX + 16, clusterY + 52);
  ctx.fillText('60', cx, clusterY + 52);
  ctx.fillText('120', clusterX + clusterW - 18, clusterY + 52);
  ctx.textAlign = 'left';

  // 5. VOLANTE DEPORTIVO DE 3 RADIOS
  const steerAngle = speedPct > 1 ? Math.sin(offset * 0.015) * 0.045 : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(steerAngle);

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.roundRect(-radius - 2, -22, 13, 26, 4);
  ctx.roundRect(radius - 11, -22, 13, 26, 4);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('−', -radius + 2, -6);
  ctx.fillText('+', radius - 8, -6);

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(0, 3, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI * 0.84, Math.PI * 1.16);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius, -Math.PI * 0.16, Math.PI * 0.16);
  ctx.stroke();
  ctx.lineCap = 'butt';

  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = 1.3;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, radius - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI * 1.475, Math.PI * 1.525);
  ctx.stroke();

  const spokeGrad = ctx.createLinearGradient(-radius, -10, radius, 20);
  spokeGrad.addColorStop(0, '#94a3b8');
  spokeGrad.addColorStop(0.5, '#cbd5e1');
  spokeGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = spokeGrad;

  ctx.beginPath();
  ctx.moveTo(-18, -5);
  ctx.lineTo(-radius + 5, -8);
  ctx.lineTo(-radius + 5, 5);
  ctx.lineTo(-16, 8);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(18, -5);
  ctx.lineTo(radius - 5, -8);
  ctx.lineTo(radius - 5, 5);
  ctx.lineTo(16, 8);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-10, 16);
  ctx.lineTo(-7, radius - 5);
  ctx.lineTo(7, radius - 5);
  ctx.lineTo(10, 16);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-43, -4.5, 16, 9, 2.5);
  ctx.roundRect(27, -4.5, 16, 9, 2.5);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(-38, 0, 1.5, 0, Math.PI * 2);
  ctx.arc(-32, 0, 1.5, 0, Math.PI * 2);
  ctx.arc(32, 0, 1.5, 0, Math.PI * 2);
  ctx.arc(38, 0, 1.5, 0, Math.PI * 2);
  ctx.fill();

  const hubGrad = ctx.createRadialGradient(-4, -5, 3, 0, 0, 22);
  hubGrad.addColorStop(0, '#334155');
  hubGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.arc(0, 1, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(6, 1);
  ctx.lineTo(0, 7);
  ctx.lineTo(-6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.restore();
}

function drawAirVent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y, w, h, 4);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  for (let ly = y + 5; ly < y + h - 3; ly += 4.5) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, ly);
    ctx.lineTo(x + w / 2 - 4, ly);
    ctx.stroke();
  }
}

function drawFinishLineArch(
  ctx: CanvasRenderingContext2D,
  vanishX: number,
  w: number,
  h: number,
  horizonY: number,
  progress: number,
  isCompleted: boolean
) {
  const y = horizonY + progress * (h - horizonY);
  const centerX = vanishX + (w * 0.40 - vanishX) * progress;
  const roadHalfWidth = w * (0.032 + progress * 0.44);
  const leftPostX = centerX - roadHalfWidth;
  const rightPostX = centerX + roadHalfWidth;
  const archHeight = 36 + progress * 115;

  const squares = 12;
  const sqW = (roadHalfWidth * 2) / squares;
  const sqH = Math.max(4, progress * 12);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < squares; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#0f172a';
      ctx.fillRect(leftPostX + col * sqW, y - sqH + row * sqH, sqW, sqH);
    }
  }

  const postW = Math.max(4, progress * 14);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(leftPostX - postW / 2, y - archHeight, postW, archHeight);
  ctx.fillRect(rightPostX - postW / 2, y - archHeight, postW, archHeight);

  ctx.fillStyle = isCompleted ? '#22c55e' : '#38bdf8';
  ctx.fillRect(leftPostX - 1.5, y - archHeight, 3, archHeight);
  ctx.fillRect(rightPostX - 1.5, y - archHeight, 3, archHeight);

  const bannerH = Math.max(14, progress * 38);
  const bannerY = y - archHeight;

  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = isCompleted ? '#facc15' : '#f43f5e';
  ctx.lineWidth = Math.max(1.5, progress * 3.5);
  ctx.beginPath();
  ctx.roundRect(leftPostX - postW, bannerY, roadHalfWidth * 2 + postW * 2, bannerH, 6);
  ctx.fill();
  ctx.stroke();

  const fontSize = Math.max(8, Math.round(progress * 22));
  ctx.fillStyle = isCompleted ? '#facc15' : '#ffffff';
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isCompleted ? '🏁 ¡META! BATERÍA 100% 🏁' : '🏁 META 100% 🏁',
    centerX,
    bannerY + bannerH * 0.68
  );
  ctx.textAlign = 'left';
}

function drawTropicalCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(x, y, 15 * s, 0, Math.PI * 2);
  ctx.arc(x + 14 * s, y - 5 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 30 * s, y, 14 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoastalSkyline(ctx: CanvasRenderingContext2D, w: number, horizonY: number) {
  const buildings = [
    { x: 0.05, bw: 0.04, bh: 26, color: '#7dd3fc' },
    { x: 0.10, bw: 0.05, bh: 40, color: '#fbcfe8' },
    { x: 0.16, bw: 0.035, bh: 22, color: '#bae6fd' },
    { x: 0.21, bw: 0.045, bh: 32, color: '#fde68a' },
    { x: 0.67, bw: 0.04, bh: 24, color: '#fbcfe8' },
    { x: 0.72, bw: 0.05, bh: 42, color: '#7dd3fc' },
    { x: 0.78, bw: 0.04, bh: 30, color: '#fde68a' },
    { x: 0.83, bw: 0.05, bh: 46, color: '#bae6fd' },
    { x: 0.90, bw: 0.045, bh: 28, color: '#fbcfe8' },
  ];

  for (const b of buildings) {
    const bx = w * b.x;
    const bw = w * b.bw;
    const by = horizonY - b.bh;

    ctx.fillStyle = b.color;
    ctx.fillRect(bx, by, bw, b.bh);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(bx, by, bw * 0.35, b.bh);
  }
}

function drawBrightPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dir: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(dir * 6, -24, dir * 2, -48);
  ctx.stroke();

  const topX = dir * 2;
  const topY = -48;
  const fronds = [-2.5, -1.8, -1.0, -0.2, 0.45];

  for (const angle of fronds) {
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    const endX = topX + Math.cos(angle) * 24;
    const endY = topY + Math.sin(angle) * 16 + 8;
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * 14,
      topY + Math.sin(angle) * 14 - 4,
      endX,
      endY
    );
    ctx.stroke();
  }

  ctx.restore();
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