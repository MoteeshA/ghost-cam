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
  // Spirit-photo "doppelganger": a glowing negative double of the
  // person, built from the captured photo itself (app.js capturedCanvas).
  var source = window.capturedCanvas;
  if (source) {
    _drawDoppelganger(ctx, w, h, source);
    return;
  }
  _drawProceduralGhost(ctx, w, h);
}

/* ── Doppelganger ghost ──────────────────────
   1. Draw the photo shifted sideways and slightly enlarged.
   2. Convert to a high-contrast, cold-tinted NEGATIVE:
      dark areas (hair, beard, eyes) become glowing white.
   3. Fade it out toward the far edge so it seems to emerge
      from the darkness beside the subject.
   4. Stamp it again with offsets for a motion-trail echo.
──────────────────────────────────────────── */
function _drawDoppelganger(ctx, w, h, source) {
  // 1. Read the photo and find the person: the centroid of the darkest
  //    pixels (hair, beard, eyes, clothing) is a good, cheap estimate.
  var t  = document.createElement('canvas');
  t.width = w; t.height = h;
  var tc = t.getContext('2d');
  tc.drawImage(source, 0, 0, w, h);
  var src = tc.getImageData(0, 0, w, h).data;
  var sx = 0, sy = 0, n = 0, step = 4;
  for (var y = 0; y < h; y += step) {
    for (var x = 0; x < w; x += step) {
      var i = (y * w + x) * 4;
      var l = 0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2];
      if (l < 70) { sx += x; sy += y; n++; }
    }
  }
  var px = n ? sx / n : w / 2;
  var py = n ? sy / n : h * 0.45;

  // 2. Put the double on the emptier side of the frame.
  var dir   = px < w / 2 ? 1 : -1;
  var shift = dir * Math.max(w * 0.30, Math.min(w * 0.42, Math.abs(w / 2 - px) + w * 0.22));
  var gx = px + shift;              // where the double's centre lands

  // 3. Pale, cold, translucent copy of the photo, shifted over.
  tc.clearRect(0, 0, w, h);
  tc.drawImage(source, shift, -h * 0.02, w, h);
  var img = tc.getImageData(0, 0, w, h);
  var d   = img.data;
  var rx = w * 0.30, ry = h * 0.62;
  for (var y2 = 0; y2 < h; y2++) {
    for (var x2 = 0; x2 < w; x2++) {
      var k = (y2 * w + x2) * 4;
      if (d[k + 3] === 0) continue;                 // outside the shifted copy
      var dx = (x2 - gx) / rx, dy = (y2 - (py + h * 0.08)) / ry;
      var m = 1 - (dx * dx + dy * dy);              // soft oval mask
      if (m <= 0) { d[k + 3] = 0; continue; }
      var lum = 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2];
      var v = lum * 0.55 + 115;                     // lifted, low-contrast
      d[k]     = v * 0.86;
      d[k + 1] = v * 0.95;
      d[k + 2] = Math.min(255, v * 1.12);           // cold blue-white
      d[k + 3] = Math.min(1, m * 1.6) * 150;        // translucent
    }
  }
  tc.putImageData(img, 0, 0);

  // 4. Echo trails, then the double itself.
  ctx.save();
  ctx.globalAlpha = 0.25; ctx.drawImage(t, dir * w * 0.05, 0);
  ctx.globalAlpha = 0.45; ctx.drawImage(t, dir * w * 0.025, 0);
  ctx.globalAlpha = 1.0;  ctx.drawImage(t, 0, 0);
  ctx.restore();

  // 5. Cold mist around it.
  ctx.save();
  var mist = ctx.createRadialGradient(gx, py, w * 0.04, gx, py, w * 0.36);
  mist.addColorStop(0, 'rgba(205, 225, 255, 0.30)');
  mist.addColorStop(1, 'rgba(205, 225, 255, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function _drawProceduralGhost(ctx, w, h) {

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
