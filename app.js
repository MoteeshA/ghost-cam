/* ═══════════════════════════════════════════
   Ghost Cam — app.js
   Foundation: screen routing, camera start,
   error handling, retry.
   Later tasks will extend takePhoto(),
   developPhoto(), buildPrint(), gallery, etc.
═══════════════════════════════════════════ */

// ── Screen helper ──────────────────────────
/**
 * Hide every .screen element, then reveal the
 * one whose id matches `id`.
 * @param {string} id  Element id of the target screen.
 */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(function (s) {
    s.classList.add('hidden');
  });
  var target = document.getElementById(id);
  if (target) {
    target.classList.remove('hidden');
  }
}

// ── Camera start ───────────────────────────
/**
 * Request webcam access.
 * - On success: stream the video to #video and show the camera screen.
 * - On any error (permission denied, no device, etc.): show error screen.
 *
 * Requirements: 1.2, 2.1, 2.2
 */
function startCamera() {
  navigator.mediaDevices
    .getUserMedia({ video: true, audio: false })
    .then(function (stream) {
      var video = document.getElementById('video');
      video.srcObject = stream;
      showScreen('screen-camera');
    })
    .catch(function (err) {
      // NotAllowedError  — user denied permission
      // NotFoundError    — no camera device found
      // Any other error  — treat the same way
      console.warn('Ghost Cam: camera error —', err.name, err.message);
      showScreen('screen-error');
    });
}

// ── Button wiring ──────────────────────────
document.getElementById('btn-start').addEventListener('click', startCamera);
document.getElementById('btn-retry').addEventListener('click', startCamera);

// ── Shutter sound ──────────────────────────
/**
 * Synthesise a short mechanical camera-click sound using the Web Audio API.
 * Two short bursts of white noise shaped with a quick exponential decay
 * replicate the feel of a shutter click.
 *
 * Requirements: 3.2
 */
function playShutterSound() {
  var ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    // Web Audio not supported — fail silently
    return;
  }

  var sampleRate = ctx.sampleRate;
  var duration = 0.08; // seconds
  var frameCount = Math.floor(sampleRate * duration);

  // Create white-noise buffer
  var buffer = ctx.createBuffer(1, frameCount, sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < frameCount; i++) {
    data[i] = (Math.random() * 2 - 1);
  }

  // Source node
  var source = ctx.createBufferSource();
  source.buffer = buffer;

  // Gain node for exponential decay (click envelope)
  var gain = ctx.createGain();
  gain.gain.setValueAtTime(0.9, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  // High-pass filter to sharpen the click (remove low rumble)
  var filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 800;

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(ctx.currentTime);
  // Close the context shortly after playback to free resources
  source.onended = function () {
    ctx.close();
  };
}

// ── Flash overlay ──────────────────────────
/**
 * Trigger the full-screen white flash animation.
 * Removes and re-adds the active class so the animation
 * restarts even if takePhoto() is called rapidly.
 *
 * Requirements: 3.2
 */
function triggerFlash() {
  var overlay = document.getElementById('flash-overlay');
  overlay.classList.remove('hidden');
  // Force reflow so removing + re-adding the class restarts the animation
  overlay.classList.remove('flash-active');
  void overlay.offsetWidth;
  overlay.classList.add('flash-active');

  overlay.addEventListener('animationend', function onEnd() {
    overlay.removeEventListener('animationend', onEnd);
    overlay.classList.remove('flash-active');
    overlay.classList.add('hidden');
  });
}

// ── Offscreen canvas ──────────────────────
// Holds the most-recently captured frame.
// Later tasks (developPhoto, buildPrint) read from this.
var capturedCanvas = null;

// ── Take photo ────────────────────────────
/**
 * Capture the current video frame to an offscreen canvas,
 * trigger the flash, and play the shutter click.
 *
 * Requirements: 3.1, 3.2
 */
function takePhoto() {
  var video = document.getElementById('video');

  // Use the video's intrinsic resolution; fall back to the displayed size
  var w = video.videoWidth  || video.clientWidth;
  var h = video.videoHeight || video.clientHeight;

  var offscreen = document.createElement('canvas');
  offscreen.width  = w;
  offscreen.height = h;
  var offCtx = offscreen.getContext('2d');

  // The live preview is CSS-mirrored (scaleX(-1)); replicate that on canvas
  // so the captured image matches what the user saw.
  offCtx.translate(w, 0);
  offCtx.scale(-1, 1);
  offCtx.drawImage(video, 0, 0, w, h);

  capturedCanvas = offscreen;

  // Visual + audio feedback
  triggerFlash();
  playShutterSound();
}

// Wire the shutter button
document.getElementById('btn-shutter').addEventListener('click', function () {
  takePhoto();
  // After capture, switch to the print area and start developing
  if (capturedCanvas) {
    developPhoto(capturedCanvas);
  }
});

// ── applyVintage ──────────────────────────
/**
 * Apply a warm vintage look to whatever is already drawn on ctx:
 *   1. Warm tint  — multiply-style orange overlay
 *   2. Vignette   — radial gradient darkening the edges
 *   3. Film grain — random noise pixels at low opacity
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w  Canvas width
 * @param {number} h  Canvas height
 *
 * Requirements: 4.3
 */
function applyVintage(ctx, w, h) {
  // 1. Warm tint — a semi-transparent amber wash
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgba(255, 200, 120, 0.22)';
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 2. Vignette — radial gradient, transparent centre → dark edge
  ctx.save();
  var vignette = ctx.createRadialGradient(
    w / 2, h / 2, h * 0.25,   // inner circle
    w / 2, h / 2, h * 0.85    // outer circle
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.60)');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 3. Film grain — scatter random noise pixels
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  var grainCount = Math.floor(w * h * 0.04); // ~4 % of pixels
  for (var i = 0; i < grainCount; i++) {
    var gx = Math.random() * w;
    var gy = Math.random() * h;
    var brightness = Math.random() > 0.5 ? 255 : 0;
    var ga = Math.random() * 0.08; // very faint
    ctx.fillStyle = 'rgba(' + brightness + ',' + brightness + ',' + brightness + ',' + ga + ')';
    ctx.fillRect(gx, gy, 1, 1);
  }
  ctx.restore();
}

// ── developPhoto ─────────────────────────
/**
 * Animate the print area:
 *   - Show the print area and trigger the slide-out CSS animation
 *   - Over ~6 seconds, blend from milky-white to the full vintage photo
 *   - In the final ~2 seconds, fade in a ghost on top
 *
 * @param {HTMLCanvasElement} sourceCanvas  The offscreen canvas from takePhoto()
 *
 * Requirements: 4.1, 4.2, 4.3, 5.1
 */
function developPhoto(sourceCanvas) {
  var DEVELOP_MS  = 6000;  // total develop time
  var GHOST_START = 0.68;  // ghost begins fading in at 68 % through (~2 s before end)
  var GHOST_MAX   = 0.90;  // composite alpha ceiling; ghost's own opacity keeps it subtle

  var canvas = document.getElementById('canvas-develop');
  var ctx    = canvas.getContext('2d');

  // Size the visible canvas to match the source
  var w = sourceCanvas.width;
  var h = sourceCanvas.height;
  canvas.width  = w;
  canvas.height = h;

  // ── Requirement 4.1: slide-out print ─────
  var printArea  = document.getElementById('print-area');
  var printFrame = document.getElementById('print-frame');

  printArea.classList.remove('hidden');
  // Restart animation by removing then re-adding the class
  printFrame.classList.remove('slide-out');
  void printFrame.offsetWidth;
  printFrame.classList.add('slide-out');

  // Hide the camera screen while showing the print
  showScreen(null); // hides all .screen elements
  printArea.classList.remove('hidden'); // keep print-area visible (it's not a .screen)

  // Pick a ghost for this develop cycle (consistent type/position throughout).
  // drawGhost() uses its own internal opacity (0.08–0.35) on ghostCanvas.
  // During compositing we scale that further by ghostAlpha so the ghost
  // materialises gradually — the two alpha values multiply together.
  // GHOST_MAX is set higher (0.90) so the ghost is clearly visible once
  // fully revealed; the internal ghost opacity keeps it semi-transparent.
  var ghostCanvas = document.createElement('canvas');
  ghostCanvas.width  = w;
  ghostCanvas.height = h;
  var ghostCtx = ghostCanvas.getContext('2d');
  window.drawGhost(ghostCtx, w, h);

  // Build the fully-processed vintage frame once so we don't recompute each tick
  var vintageCanvas = document.createElement('canvas');
  vintageCanvas.width  = w;
  vintageCanvas.height = h;
  var vCtx = vintageCanvas.getContext('2d');
  vCtx.drawImage(sourceCanvas, 0, 0);
  applyVintage(vCtx, w, h);

  var startTime = null;

  // ── Animation loop ────────────────────────
  function frame(ts) {
    if (!startTime) startTime = ts;
    var elapsed  = ts - startTime;
    var progress = Math.min(elapsed / DEVELOP_MS, 1); // 0 → 1

    // ── Requirement 4.2: fade from milky white → vintage photo
    // "Milky white" at progress=0, full vintage photo at progress=1.
    // We model the washed-out early stage with a white overlay whose
    // opacity falls from 1 to 0 as progress goes 0 → 1.
    // The curve uses a smooth ease-in so the image emerges slowly at
    // first then picks up speed — matching real instant-film chemistry.
    var revealAlpha = easeIn(progress);     // 0 → 1 (how much photo shows)
    var whiteAlpha  = 1 - revealAlpha;      // 1 → 0 (white wash)

    // Draw the vintage photo at the current reveal level
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = revealAlpha;
    ctx.drawImage(vintageCanvas, 0, 0);
    ctx.globalAlpha = 1;

    // Overlay milky white on top
    if (whiteAlpha > 0.001) {
      ctx.globalAlpha = whiteAlpha;
      ctx.fillStyle = '#f8f4ee'; // warm milky white, not pure white
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // ── Requirement 5.1: ghost fades in during final seconds
    if (progress >= GHOST_START) {
      var ghostProgress = (progress - GHOST_START) / (1 - GHOST_START); // 0 → 1
      var ghostAlpha    = ghostProgress * GHOST_MAX;
      ctx.globalAlpha   = ghostAlpha;
      ctx.drawImage(ghostCanvas, 0, 0);
      ctx.globalAlpha   = 1;
    }

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      // Developing finished — ensure we're at the final state
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(vintageCanvas, 0, 0);
      ctx.globalAlpha = GHOST_MAX;
      ctx.drawImage(ghostCanvas, 0, 0);
      ctx.globalAlpha = 1;

      // Notify subsequent tasks (caption, gallery) that the photo is ready.
      // Later tasks hook into this event.
      if (typeof onPhotoReady === 'function') {
        onPhotoReady(canvas);
      }
    }
  }

  requestAnimationFrame(frame);
}

// ── Easing helper ─────────────────────────
/**
 * Ease-in cubic: slow start → fast finish.
 * Mimics slow early chemical development accelerating to full reveal.
 * @param {number} t  0–1
 * @returns {number}  0–1
 */
function easeIn(t) {
  return t * t * t;
}

// ── Caption data ──────────────────────────
var CREEPY_LINES = [
  'it was right behind you',
  'she never blinked',
  'you weren\'t alone',
  'don\'t look at the corner',
  'it followed you home',
  'the cold spot was here',
  'something smiled back',
  'the door closed itself'
];

/**
 * Format today's date as "Oct 31, 2024".
 * @returns {string}
 */
function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
    year:  'numeric'
  });
}

/**
 * Pick a random element from an array.
 * @param {Array} arr
 * @returns {*}
 */
function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ── onPhotoReady ──────────────────────────
/**
 * Called by developPhoto() when the animation finishes.
 * Writes the caption DOM element and stores state for buildPrint().
 *
 * Requirements: 6.1
 *
 * @param {HTMLCanvasElement} developedCanvas  The fully-developed canvas.
 */
function onPhotoReady(developedCanvas) {
  // Remember the developed canvas so buildPrint() can read it.
  window._lastDevelopedCanvas = developedCanvas;

  // Pick caption text
  var dateStr   = formatDate();
  var creepyLine = randomItem(CREEPY_LINES);
  window._lastCaptionDate  = dateStr;
  window._lastCaptionLine  = creepyLine;

  // Render the caption into the DOM element (visible on screen below the photo)
  var captionEl = document.getElementById('print-caption');
  captionEl.textContent = dateStr + '  ·  ' + creepyLine;

  // Save a thumbnail of the finished print to the gallery.
  // buildPrint() needs the caption globals set above, so this call comes last.
  var printDataUrl = buildPrint();
  if (printDataUrl) {
    saveToGallery(printDataUrl);
  }
}

// ── buildPrint ────────────────────────────
/**
 * Compose the final downloadable print:
 *   [ photo (w × h) ]
 *   [ thick white border on all sides, extra-thick bottom ]
 *   [ caption in Caveat font, inside the bottom white area ]
 *
 * Returns a data URL (PNG).
 *
 * Requirements: 6.2
 *
 * @returns {string|null}  PNG data URL, or null if no photo is available.
 */
function buildPrint() {
  var src = window._lastDevelopedCanvas;
  if (!src) return null;

  var photoW = src.width;
  var photoH = src.height;

  // Border dimensions (match the CSS print-frame padding: 10px sides/top, 48px bottom)
  // Scale them relative to the photo width so the print looks right at any resolution.
  var scale      = photoW / 400;        // 400 px is the design reference width
  var sidePad    = Math.round(10 * scale);
  var topPad     = Math.round(10 * scale);
  var bottomPad  = Math.round(80 * scale);  // thick instant-film border
  var captionH   = Math.round(44 * scale);  // space allocated within bottomPad for text

  var printW = photoW + sidePad * 2;
  var printH = photoH + topPad + bottomPad;

  var canvas = document.createElement('canvas');
  canvas.width  = printW;
  canvas.height = printH;
  var ctx = canvas.getContext('2d');

  // Fill the entire print background with the warm off-white
  ctx.fillStyle = '#f4efe4';
  ctx.fillRect(0, 0, printW, printH);

  // Draw the photo
  ctx.drawImage(src, sidePad, topPad);

  // Caption — date and creepy line
  var dateStr    = window._lastCaptionDate  || formatDate();
  var creepyLine = window._lastCaptionLine  || randomItem(CREEPY_LINES);
  var captionText = dateStr + '  ·  ' + creepyLine;

  var fontSize = Math.round(16 * scale);
  ctx.font      = fontSize + 'px "Caveat", cursive';
  ctx.fillStyle = '#3a3020';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Centre the caption vertically in the bottom white area
  var captionY = photoH + topPad + (bottomPad / 2);
  ctx.fillText(captionText, printW / 2, captionY);

  return canvas.toDataURL('image/png');
}

// ── Download photo ────────────────────────
/**
 * Build the full print and trigger a PNG download.
 *
 * Requirements: 6.2
 */
function downloadPhoto() {
  var dataUrl = buildPrint();
  if (!dataUrl) return;

  var a = document.createElement('a');
  a.href     = dataUrl;
  a.download = 'ghost-cam-' + Date.now() + '.png';
  a.click();
}

// ── Gallery ───────────────────────────────
var GALLERY_KEY     = 'ghostcam.gallery';
var GALLERY_MAX     = 6;
var THUMB_SIZE      = 144; // px — reduced size to stay within localStorage limits

/**
 * Scale a print data URL down to a thumbnail and prepend it to the
 * stored gallery array, keeping only the most recent GALLERY_MAX entries.
 *
 * localStorage write failures are caught and silently ignored.
 *
 * @param {string} dataUrl  Full-size PNG data URL of the finished print.
 *
 * Requirements: 7.1
 */
function saveToGallery(dataUrl) {
  // Scale the full print down to a thumbnail
  var img = new Image();
  img.onload = function () {
    var scale = THUMB_SIZE / Math.max(img.width, img.height);
    var tw = Math.round(img.width  * scale);
    var th = Math.round(img.height * scale);

    var thumbCanvas = document.createElement('canvas');
    thumbCanvas.width  = tw;
    thumbCanvas.height = th;
    thumbCanvas.getContext('2d').drawImage(img, 0, 0, tw, th);
    var thumbUrl = thumbCanvas.toDataURL('image/png');

    // Read existing gallery, prepend new thumb, trim to max
    var existing = [];
    try {
      var raw = localStorage.getItem(GALLERY_KEY);
      if (raw) existing = JSON.parse(raw);
      if (!Array.isArray(existing)) existing = [];
    } catch (e) {
      existing = [];
    }

    existing.unshift(thumbUrl);
    existing = existing.slice(0, GALLERY_MAX);

    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(existing));
    } catch (e) {
      // localStorage full or unavailable — ignore
    }

    renderGallery();
  };
  img.src = dataUrl;
}

/**
 * Read the gallery from localStorage and render thumbnails into
 * #gallery-strip as instant-film-style prints.
 *
 * Requirements: 7.2
 */
function renderGallery() {
  var strip = document.getElementById('gallery-strip');
  if (!strip) return;

  var items = [];
  try {
    var raw = localStorage.getItem(GALLERY_KEY);
    if (raw) items = JSON.parse(raw);
    if (!Array.isArray(items)) items = [];
  } catch (e) {
    items = [];
  }

  // Clear existing thumbnails
  strip.innerHTML = '';

  items.forEach(function (thumbUrl, index) {
    var thumb = document.createElement('div');
    thumb.className = 'gallery-thumb';
    thumb.setAttribute('title', 'Ghost photo ' + (index + 1));

    var img = document.createElement('img');
    img.src = thumbUrl;
    img.alt = 'Ghost photo ' + (index + 1);

    thumb.appendChild(img);
    strip.appendChild(thumb);
  });
}

// ── Retake ────────────────────────────────
/**
 * Return to the live camera screen.
 * The video stream should still be live; just switch screens.
 * If the stream was somehow stopped, restart it.
 *
 * Requirements: 6.3
 */
function retake() {
  // Clear the last captured canvas so buildPrint() won't use a stale frame
  window._lastDevelopedCanvas = null;
  window._lastCaptionDate     = null;
  window._lastCaptionLine     = null;

  // Clear the caption DOM
  var captionEl = document.getElementById('print-caption');
  if (captionEl) captionEl.textContent = '';

  // Hide the print area
  var printArea = document.getElementById('print-area');
  if (printArea) printArea.classList.add('hidden');

  // Check whether the video stream is still alive
  var video = document.getElementById('video');
  if (video && video.srcObject && video.srcObject.active) {
    showScreen('screen-camera');
  } else {
    // Stream was lost — restart the camera
    startCamera();
  }
}

// ── Button wiring: download & retake ─────
document.getElementById('btn-download').addEventListener('click', downloadPhoto);
document.getElementById('btn-retake').addEventListener('click', retake);

// ── Init ──────────────────────────────────
// Render any previously saved gallery photos on page load.
renderGallery();
