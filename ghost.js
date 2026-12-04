/* ═══════════════════════════════════════════
   Ghost Cam — ghost.js
   Procedural ghost drawing: no external images.
   Exposes a single global:  drawGhost(ctx, w, h)

   Ghost types
     0 — floating sheet ghost
     1 — shadow figure
     2 — pale face

   Requirements: 5.2, 5.3
═══════════════════════════════════════════ */

/**
 * Draw a procedurally generated ghost onto ctx.
 *
 * @param {CanvasRenderingContext2D} ctx   Target 2-D context.
 * @param {number}                  w     Canvas width in px.
 * @param {number}                  h     Canvas height in px.
 */
function drawGhost(ctx, w, h) {
  // ── Randomise core parameters ─────────────
  var type    = Math.floor(Math.random() * 3);          // 0, 1 or 2
  var size    = h * (0.45 + Math.random() * 0.20);      // 45–65 % of height
  var opacity = 0.60 + Math.random() * 0.20;            // 0.60–0.80

  // Place the ghost in the left or right third, behind the subject,
  // so it doesn't cover the person's face.
  var leftSide = Math.random() < 0.5;
  var cx = leftSide ? w * (0.14 + Math.random() * 0.10) : w * (0.76 + Math.random() * 0.10);
  var cy = h * (0.38 + Math.random() * 0.14);

  // ── Ectoplasm mist around the ghost ────────
  ctx.save();
  var mist = ctx.createRadialGradient(cx, cy, size * 0.1, cx, cy, size * 0.9);
  mist.addColorStop(0, 'rgba(225, 235, 255, 0.28)');
  mist.addColorStop(1, 'rgba(225, 235, 255, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // ── Glow + light blur, then draw ───────────
  var prevFilter = ctx.filter;
  ctx.filter = 'blur(' + (0.8 + Math.random() * 1.2).toFixed(1) + 'px)';
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.shadowColor = type === 1 ? 'rgba(0, 0, 0, 0.8)' : 'rgba(210, 225, 255, 0.95)';
  ctx.shadowBlur  = size * 0.18;

  if (type === 0) {
    _drawSheetGhost(ctx, cx, cy, size);
  } else if (type === 1) {
    _drawShadowFigure(ctx, cx, cy, size);
  } else {
    _drawPaleFace(ctx, cx, cy, size);
  }

  ctx.restore();
  ctx.filter = prevFilter;
}

/* ── Type 0 — Floating sheet ghost ───────────
   Classic Halloween sheet: rounded oval body
   that narrows to wavy "hem", two dark eye ovals.
──────────────────────────────────────────── */
function _drawSheetGhost(ctx, cx, cy, size) {
  var hw = size * 0.42;   // half-width
  var ht = size * 0.55;   // top-half height (dome)
  var hb = size * 0.50;   // bottom-half height (skirt)

  ctx.beginPath();

  // Dome: arc across the top
  ctx.arc(cx, cy - ht * 0.1, hw, Math.PI, 0, false);

  // Right side down to hem
  ctx.lineTo(cx + hw, cy + hb * 0.6);

  // Wavy hem (3 bumps across the bottom)
  var bumps = 3;
  var bw = (hw * 2) / bumps;
  for (var i = bumps - 1; i >= 0; i--) {
    var bx = cx - hw + bw * i + bw * 0.5;
    var cp1x = cx - hw + bw * i + bw * 0.75;
    var cp2x = cx - hw + bw * i + bw * 0.25;
    ctx.bezierCurveTo(
      cp1x, cy + hb * 0.95,
      cp2x, cy + hb * 0.95,
      bx,   cy + hb * 0.7
    );
  }

  ctx.lineTo(cx - hw, cy - ht * 0.1);
  ctx.closePath();

  ctx.fillStyle = 'rgba(230, 230, 255, 0.9)';
  ctx.fill();

  // Eyes — two small dark ovals
  var eyeOffX = hw * 0.30;
  var eyeOffY = ht * 0.05;
  var eyeRx   = hw * 0.14;
  var eyeRy   = ht * 0.18;

  ctx.fillStyle = 'rgba(10, 5, 20, 0.85)';

  ctx.beginPath();
  ctx.ellipse(cx - eyeOffX, cy - eyeOffY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx + eyeOffX, cy - eyeOffY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* ── Type 1 — Shadow figure ───────────────────
   Dark humanoid silhouette: circle head +
   tapered trapezoid body. Drawn in deep shadow.
──────────────────────────────────────────── */
function _drawShadowFigure(ctx, cx, cy, size) {
  var headR  = size * 0.18;
  var bodyW  = size * 0.34;   // shoulder width
  var bodyWb = size * 0.22;   // hip width
  var bodyH  = size * 0.52;

  var headCy = cy - bodyH * 0.5 - headR * 0.6;
  var bodyTop = cy - bodyH * 0.5;
  var bodyBot = cy + bodyH * 0.5;

  ctx.fillStyle = 'rgba(5, 0, 15, 0.92)';

  // Head
  ctx.beginPath();
  ctx.arc(cx, headCy, headR, 0, Math.PI * 2);
  ctx.fill();

  // Body — trapezoid (wider at top / shoulders)
  ctx.beginPath();
  ctx.moveTo(cx - bodyW / 2, bodyTop);
  ctx.lineTo(cx + bodyW / 2, bodyTop);
  ctx.lineTo(cx + bodyWb / 2, bodyBot);
  ctx.lineTo(cx - bodyWb / 2, bodyBot);
  ctx.closePath();
  ctx.fill();

  // Neck connector so head and body don't float apart
  var neckW = headR * 0.65;
  ctx.fillRect(cx - neckW / 2, headCy + headR * 0.75, neckW, bodyTop - (headCy + headR * 0.75));
}

/* ── Type 2 — Pale face ───────────────────────
   Disembodied floating face: oval outline,
   hollow dark eye sockets, faint nose and
   slightly open mouth.
──────────────────────────────────────────── */
function _drawPaleFace(ctx, cx, cy, size) {
  var rx = size * 0.30;   // face horizontal radius
  var ry = size * 0.38;   // face vertical radius

  // Face oval — pale, nearly transparent fill + light stroke
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle   = 'rgba(220, 215, 230, 0.55)';
  ctx.strokeStyle = 'rgba(200, 195, 215, 0.60)';
  ctx.lineWidth   = size * 0.025;
  ctx.fill();
  ctx.stroke();

  var eyeOffX = rx * 0.38;
  var eyeOffY = ry * 0.12;
  var eyeRx   = rx * 0.22;
  var eyeRy   = ry * 0.17;

  // Eye sockets — dark hollow
  ctx.fillStyle = 'rgba(8, 4, 18, 0.80)';

  ctx.beginPath();
  ctx.ellipse(cx - eyeOffX, cy - eyeOffY, eyeRx, eyeRy, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx + eyeOffX, cy - eyeOffY, eyeRx, eyeRy, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Nose — two faint dots
  var noseSep = rx * 0.12;
  var noseY   = cy + ry * 0.18;
  var noseR   = rx * 0.055;

  ctx.fillStyle = 'rgba(30, 20, 50, 0.45)';

  ctx.beginPath();
  ctx.arc(cx - noseSep, noseY, noseR, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + noseSep, noseY, noseR, 0, Math.PI * 2);
  ctx.fill();

  // Mouth — slightly open oval, like a silent scream
  var mouthY  = cy + ry * 0.42;
  var mouthRx = rx * 0.28;
  var mouthRy = ry * 0.09;

  ctx.beginPath();
  ctx.ellipse(cx, mouthY, mouthRx, mouthRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 5, 20, 0.70)';
  ctx.fill();
}

// ── Expose globally (plain-JS, no bundler) ──
window.drawGhost = drawGhost;
