# Design Document

## Overview
A single-page static web app with no build step. All image work is done on HTML canvas. Runs on GitHub Pages over HTTPS so the webcam works.

## Architecture
- `index.html`: layout with three screens (landing, camera, error) plus the print area and gallery strip.
- `style.css`: dark Halloween theme, retro camera body, instant-film print, animations (flash, slide-out, flicker).
- `app.js`: screen switching, webcam setup, shutter, developing animation, caption, download, retake, gallery.
- `ghost.js`: `drawGhost(ctx, width, height)` picks a random ghost type and draws it procedurally.
- `README.md`: what it is, how to run, how it was built with Kiro.

## Components and Interfaces
- `startCamera()`: calls getUserMedia, shows the camera screen or the error screen.
- `takePhoto()`: draws the video frame to an offscreen canvas, triggers flash and `playShutterSound()`.
- `developPhoto(sourceCanvas)`: animates a visible canvas over ~6 s using requestAnimationFrame, blending from white to the vintage-filtered photo; calls `drawGhost` with rising opacity near the end.
- `applyVintage(ctx, w, h)`: warm tint, vignette (radial gradient), grain (random noise pixels).
- `buildPrint()`: composes photo + white border + caption into one canvas for download.
- `saveToGallery(dataUrl)` / `renderGallery()`: localStorage key `ghostcam.gallery`, max 6.

## Data Models
Gallery: array of PNG data URLs (thumbnails at reduced size to stay within localStorage limits).

## Error Handling
NotAllowedError and NotFoundError from getUserMedia show the error screen with a retry button. localStorage write failures are caught and ignored.

## Visual Design
Near-black background (#0b0a0f), warm off-white print (#f4efe4), accent pumpkin orange (#ff7a1a), fonts: "Special Elite" for headings, "Caveat" for captions. Subtle CRT-style flicker on the title.

## Testing Strategy
Manual testing in Chrome and Safari on desktop and mobile: permission granted, permission denied, multiple photos, download, gallery persistence after reload.
