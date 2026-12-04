# 👻 Ghost Cam

> *Some photos develop more than you expect.*

Ghost Cam is a haunted instant-film camera that runs entirely in the browser. Point your webcam, press the shutter, and watch your photo slowly develop — like real instant film — while a ghost fades into the background.

No server, no sign-in, no install. Pure HTML, CSS, and JavaScript.

---

## Features

- **Live webcam preview** inside a retro instant-camera frame
- **Shutter click** synthesised with the Web Audio API
- **6-second develop animation** fading from milky white to a warm vintage photo
- **Procedural ghosts** drawn on canvas — floating sheet ghost, shadow figure, or pale face — with randomised position, size, and opacity each time
- **Instant-film print** with a creepy handwritten caption and today's date
- **One-tap PNG download** of the full bordered print
- **Photo gallery strip** persisted in localStorage, showing your last 6 haunted shots
- Fully responsive — works on phones, tablets, and desktop

---

## Live demo

**[https://moteesha.github.io/ghost-cam/](https://moteesha.github.io/ghost-cam/)**


---

## Running locally

The app is a static site with no build step.

**Simplest way — open directly:**

```
open index.html
```

This works for everything *except* the webcam, because browsers block `getUserMedia` on `file://` URLs. For the camera to work, serve it over HTTPS or localhost:

**Option A — Python (built-in):**

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

**Option B — Node `serve`:**

```bash
npx serve .
```

**Option C — VS Code Live Server extension:** right-click `index.html` → *Open with Live Server*.

The webcam permission prompt appears the first time you click **Turn on camera**. If you accidentally deny it, reset the permission in your browser's site settings and reload.

---

## Project structure

```
ghost-cam/
├── index.html   — three screens (landing, camera, error), print area, gallery strip
├── style.css    — dark Halloween theme, retro camera frame, all animations
├── app.js       — camera, shutter, develop animation, vintage filter, download, gallery
└── ghost.js     — procedural ghost drawing (three ghost types, no external images)
```

---

## How Kiro built this

Ghost Cam was built spec-first using [Kiro](https://kiro.dev), an AI-powered IDE with an agentic workflow:

1. **Requirements** (`requirements.md`) — seven user stories covering the landing screen, live camera, shutter, developing animation, ghosts, captions/download, and gallery. Each story has numbered acceptance criteria tied directly to the code.

2. **Design** (`design.md`) — architecture decisions (single-page static site, canvas-based image work, Web Audio API for the shutter sound, localStorage for the gallery), the visual palette, and the component interface signatures before any code was written.

3. **Tasks** (`tasks.md`) — eight implementation tasks, each referencing the requirements they satisfy. Kiro executed each task in sequence: set up the HTML skeleton, implemented camera access, the shutter, procedural ghosts, the develop animation, captions and download, the gallery, and finally this polish pass.

Kiro translated the spec into working code, caught edge cases (stream loss on retake, localStorage quota failures, rapid shutter presses restarting the flash animation), and handled the entire canvas compositing pipeline for the vintage filter and ghost fade-in. The developer's role was writing requirements and reviewing outputs — not wrestling with canvas maths.

---

## Browser support

Chrome 80+, Safari 14.1+, Firefox 90+, Edge 80+. Requires HTTPS or `localhost` for webcam access.

---

## License

MIT — see [LICENSE](LICENSE).
