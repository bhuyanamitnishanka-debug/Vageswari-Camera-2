# VAGESWARI-CAMERA (DWG NO: VC-2026-A1)
### End-to-End Manual Engineering Drafting, PCB & Physical AI Manufacturing Web App

**Vageswari-Camera** is an interactive, browser-native Product Lifecycle & Engineering Drafting manual built to bridge **colorful hand-drawn mechanical sketching** with **2D parametric CAD (`<svg>`) blueprints**, **traditional lost-wax metallurgy**, and the **Vasuki Indicus AI Prompt-to-Engineering Canvas Studio**.

**Live App:** [https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/](https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/)

---

## Core Engineering Workflow
1. **Manual Colorful Drafting & Point-Out Marking:** Every component begins as a hand-drawn, color-coded pencil schematic with straight leader lines, corner crosshairs (`+`), and uppercase block-letter callouts.
2. **Digital 2D CAD Cross-Sections (`<svg>`):** Translates optical geometry, focal lengths, casting walls, PCB copper routing, and tolerances (±0.05 mm) into lightweight, browser-native blueprints.
3. **Interactive Assembly & Verification:** Demonstrates how cast brass, shutter, and electronic sub-assemblies lock together into the final camera unit with ERC checks and QC sign-off.
4. **Prompt-to-Engineering Canvas Painting:** Click **Vasuki AI** in the top bar to paint exploded-to-assembled concepts on a cream drawing-book canvas.

---

## Engineering Departments Included
* **01. Optical & Mechanical Drafting (`VC-2026-01`):** BK7 biconvex lens geometry (`f = 50.0 mm`), live light-ray refraction slider, aperture f-stop view, and dark-chamber anti-reflective specs.
* **02. Foundry & Lost-Wax Casting (`VC-2026-02`):** Ceramic shell mold cross-section, 1050°C pouring sprue, riser & gas vents, and 3.5 mm C36000 Brass / Al-6061 wall tolerances.
* **03. Electronics & Sensor PCB (`VC-2026-03` / `VC-2026-EC3`):** 2-layer FR4 schematic (AMS1117-3.3V, PC817 opto-debounce shutter, OV5640 CMOS sensor, ISP & Micro-SD), live 4-channel oscilloscope trigger & measurements, 8-item Component BOM (10 total parts, RoHS Compliant), interactive PCB Layer Stackup & Copper Routing view (`L1 Top Cu`, `L2 GND Plane`, `Silk & Pads`), and ERC Validation Panel (`ERC-01`–`ERC-06` with `Re-Run ERC`).
* **04. Exploded-to-Assembled Sequence (`VC-2026-04`):** 3-step integration sequence (`[1]` Lens → `[2]` Shutter → `[3]` Brass Chassis → `[4]` Sensor PCB → `[5]` Rear Plate) with smooth interactive slider, playback controls, and reference blueprint video.
* **05. Hand-Drawing Sketch Studio & QC BOM (`VC-2026-05`):** Side-by-side sketch uploader with crosshair alignment grid, printable white Trace Mode for all 5 sheets, Color Pencil Key, Master BOM, and `localStorage` QC sign-off checklist.

---

## Vasuki Indicus AI Canvas Studio
Built directly into the app via the **Vasuki AI** top-bar button (with a **← Back to Vageswari-Camera Manual** return button and standalone `vasuki-canvas.html` download):
* Prompt-driven cream drawing-book canvas (`#fffdf7`) with corner crosshairs and color-pencil exploded-to-assembled flow arrows.
* Built-in engineering paintings:
  1. **Vageswari Lost-Wax Camera (`VI-VC01`)** — Sky-Blue BK7 Lens → Red Shutter → Orange Cast Brass Body → Green CMOS PCB
  2. **Electrochemical Generator-Cum-Battery (`VI-GB02`)** — Quartz Core → Cu-Zn Electrodes → Ceramic Chamber → 12V DC Output
  3. **4-Layer Motherboard & Power PCB (`VI-MB03`)** — VRM Power Stage → SoC/ISP + DRAM → 4-Layer FR4 PCB → I/O & Micro-SD
* Clean print-ready canvas sheet support.

---

## GitHub Pages Deployment (`Vageswari-Camera-2`)
This repository builds and deploys automatically using `.github/workflows/deploy-pages.yml`:
1. Open **Settings → Pages** in `bhuyanamitnishanka-debug/Vageswari-Camera-2`.
2. Under **Build and deployment → Source**, select **GitHub Actions** (do *not* select "Deploy from a branch").
3. Push to `main` (or trigger **Deploy Vageswari-Camera to GitHub Pages** in the **Actions** tab). Your live site publishes to:
   `https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/`

*(Optional standalone export: Click **Export HTML** inside the running app to download zero-dependency `index.html` and `vasuki-canvas.html` files for static hosting without a build step.)*

---

## Portfolio Pitch (English — Resume & Interviews)
**AI Systems & Visual CAD Product Designer | Physical AI Orchestrator**

Creator of **Vasuki Indicus AI**, **AxiomCAD**, and the **Vageswari-Camera Engineering Manual** — an end-to-end Physical AI workflow that transforms natural-language prompts into color-coded, shop-floor-ready engineering canvas paintings and parametric 2D `<svg>` blueprints.

* **Key Capabilities:** Unified Google AI Studio, Google Labs Stitch, Google Flow, Google Antigravity, and GitHub Pages to build zero-overhead, browser-native CAD and manufacturing applications without expensive local hardware suites.
* **Engineering Methodology:** Specializes in Exploded-to-Assembled visual drafting, lost-wax metallurgy integration, PCB schematic layout, and Quality Control (QC) / Bill of Materials (BOM) documentation.
* **Live Portfolio:** [https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/](https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/)

### ଓଡ଼ିଆ ସାରାଂଶ (ଇଣ୍ଟରଭ୍ୟୁରେ ନିଜ କାମ ବୁଝାଇବା ପାଇଁ)
> "ମୁଁ Vasuki Indicus AI ଏବଂ AxiomCAD ମାଧ୍ୟମରେ ଏପରି ଏକ ସିଷ୍ଟମ୍ ତିଆରି କରିଛି ଯେଉଁଠି ବିନା କୌଣସି କଠିନ କୋଡିଂ କିମ୍ବା ମହଙ୍ଗା ସଫ୍ଟୱେୟାର୍‌ରେ, କେବଳ ଗୋଟିଏ ସରଳ ପ୍ରମ୍ପ୍ଟ (Prompt) ଦେଲେ ଏକ ରଙ୍ଗୀନ ଇଞ୍ଜିନିୟରିଂ କାନଭାସ୍ ପେଣ୍ଟିଂ (Exploded-to-Assembled ଡିଜାଇନ୍ ଏବଂ ତୀର ଚିହ୍ନ ସହ) ପ୍ରସ୍ତୁତ ହୋଇଯାଏ। ମୁଁ Google AI Studio, Google Labs Stitch, Antigravity ଏବଂ GitHub Pages କୁ ଏକାଠି କରି Vageswari-camera ର ସମ୍ପୂର୍ଣ୍ଣ A-Z ମ୍ୟାନୁଫ୍ୟାକ୍ଚରିଂ ଆପ୍ ଲାଇଭ୍ ତିଆରି କରିଛି।"

---

*Designed & Engineered by **Amit Nishanka Bhuyan** | Vasuki-Indicus Physical AI Architecture*
