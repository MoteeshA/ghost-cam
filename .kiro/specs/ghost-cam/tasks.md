# Implementation Plan

- [ ] 1. Set up the page structure and theme
  - Create index.html with landing, camera and error screens, print area and gallery strip
  - Create style.css with the dark Halloween theme, Google Fonts (Special Elite, Caveat) and the retro camera frame
  - _Requirements: 1.1, 2.1_

- [ ] 2. Implement camera start and error handling
  - In app.js add startCamera() with getUserMedia, mirrored preview and screen switching
  - Show the error screen with a "Try again" button on NotAllowedError or NotFoundError
  - _Requirements: 1.2, 2.1, 2.2_

- [ ] 3. Implement the shutter
  - Add takePhoto() capturing the video frame to a canvas
  - Add the white flash animation and playShutterSound() using the Web Audio API
  - _Requirements: 3.1, 3.2_

- [ ] 4. Implement procedural ghosts
  - Create ghost.js with drawGhost(ctx, w, h) and three ghost types: sheet ghost, shadow figure, pale face
  - Randomise type, position, size and opacity; soft blur
  - _Requirements: 5.2, 5.3_

- [ ] 5. Implement the developing animation and vintage filter
  - Add the slide-out print with thick-bottom white border
  - Add developPhoto() fading from white to the photo over about 6 seconds with applyVintage() (warm tint, vignette, grain)
  - Fade in the ghost during the final seconds
  - _Requirements: 4.1, 4.2, 4.3, 5.1_

- [ ] 6. Add caption, download and retake
  - Write the date and a random creepy line in Caveat under the photo
  - Add buildPrint() and a "Download photo" button saving a PNG; add "Take another"
  - _Requirements: 6.1, 6.2, 6.3_

- [ ] 7. Add the gallery strip
  - Save the last 6 prints as thumbnails in localStorage and render them as a strip
  - _Requirements: 7.1, 7.2_

- [ ] 8. Polish and README
  - Mobile layout, title flicker, final visual polish
  - Write README.md with description, live link, how to run and how Kiro was used
  - _Requirements: 1.1, 4.3_
