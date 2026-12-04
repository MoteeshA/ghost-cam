# Ghost Cam: Project Steering

## Product
Ghost Cam resurrects the instant film camera as a haunted web app for Kiroween 2026 (Resurrection category).
The user takes a webcam photo. It slowly develops like instant film, and a ghost appears in the background.

## Tech rules
Use plain HTML, CSS and vanilla JavaScript only. No frameworks, no build step, no backend.
Files: index.html, style.css, app.js, ghost.js (ghost drawing), README.md.
It must run as a static site on GitHub Pages (HTTPS, so the webcam works).
Use getUserMedia for the webcam and canvas for capture, effects and download.
Draw all ghost images in code on canvas. No external or copyrighted images. Fonts only from Google Fonts.
No third-party trademarks or brand names. Say instant film, never a camera brand.

## Design
Dark, moody Halloween look: near-black background, warm off-white photo frame, subtle film grain.
The photo has the classic thick-bottom white instant-film border with a handwritten caption (Google Font Caveat) showing the date.
Smooth, slow animations. Mobile friendly.

## Code quality
Small, well-named functions with short comments.
Handle errors gracefully: camera permission denied, no camera found.
