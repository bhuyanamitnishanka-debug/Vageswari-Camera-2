export type DepartmentId = 'optical' | 'foundry' | 'electronics' | 'assembly' | 'studio';

export type SheetId = 'VC-2026-01' | 'VC-2026-02' | 'VC-2026-03' | 'VC-2026-04' | 'VC-2026-05';

export interface DepartmentMeta {
  id: DepartmentId;
  navLabel: string;
  dwgNo: SheetId;
  title: string;
  subtitle: string;
  accentHex: string;
}

export const REFERENCE_VIDEO_PATH = `${import.meta.env.BASE_URL}assets/aistudio/Drawing_of_mechanical_camera_blu__1b49c5a9_9b095872.mp4`;

export const DEPARTMENTS: DepartmentMeta[] = [
  {
    id: 'optical',
    navLabel: 'Optical',
    dwgNo: 'VC-2026-01',
    title: 'Optical & Mechanical Drafting',
    subtitle: 'Biconvex BK7 lens geometry, light-ray refraction, and dark-chamber tolerances',
    accentHex: '#58a6ff',
  },
  {
    id: 'foundry',
    navLabel: 'Foundry',
    dwgNo: 'VC-2026-02',
    title: 'Foundry & Lost-Wax Casting',
    subtitle: 'Ceramic shell mold, 1050°C pouring sprue, gas vents, and 3.5 mm chassis walls',
    accentHex: '#f0883e',
  },
  {
    id: 'electronics',
    navLabel: 'Electronics',
    dwgNo: 'VC-2026-03',
    title: 'Electronics & Sensor PCB',
    subtitle: '2-layer FR4 schematic, AMS1117 3.3V rail, opto-debounce shutter, and 4-ch scope',
    accentHex: '#3fb950',
  },
  {
    id: 'assembly',
    navLabel: 'Assembly',
    dwgNo: 'VC-2026-04',
    title: 'Exploded-to-Assembled Sequence',
    subtitle: 'Three-step mechanical integration from individual callouts to locked camera body',
    accentHex: '#00ffcc',
  },
  {
    id: 'studio',
    navLabel: 'Sketch & QC',
    dwgNo: 'VC-2026-05',
    title: 'Hand-Drawing Sketch Studio & QC BOM',
    subtitle: 'Drawing-book alignment overlay, 5-sheet Trace Mode, Master BOM, and QC sign-off',
    accentHex: '#facc15',
  },
];

export interface BomItem {
  id: string;
  name: string;
  material: string;
  process: string;
  tolerance: string;
  colorName: string;
  colorHex: string;
}

export const BOM_ITEMS: BomItem[] = [
  {
    id: '[VC-01]',
    name: 'Biconvex Primary Lens',
    material: 'BK7 Optical Crown Glass (f=50mm)',
    process: 'Precision Grinding & AR Coating',
    tolerance: '± 0.02 mm',
    colorName: 'Sky Blue',
    colorHex: '#58a6ff',
  },
  {
    id: '[VC-02]',
    name: 'Iris Diaphragm & Shutter',
    material: 'Spring Steel Leaves (0.15 mm)',
    process: 'Laser Micro-Cutting & Pinning',
    tolerance: '± 0.01 mm',
    colorName: 'Bright Red',
    colorHex: '#ff4d4f',
  },
  {
    id: '[VC-03]',
    name: 'Main Dark-Chamber Chassis',
    material: 'C36000 Brass / Al-6061 Alloy',
    process: 'Lost-Wax Casting (1050°C) + CNC Face',
    tolerance: '± 0.05 mm',
    colorName: 'Orange',
    colorHex: '#f0883e',
  },
  {
    id: '[VC-04]',
    name: 'CMOS Sensor & ISP Board',
    material: '2-Layer FR4 PCB (3.3V Logic)',
    process: 'SMT Reflow & Ribbon Bonding',
    tolerance: '± 0.05 mm',
    colorName: 'Leaf Green',
    colorHex: '#3fb950',
  },
  {
    id: '[VC-05]',
    name: 'Rear Locking Plate & Fasteners',
    material: 'Anodized Aluminum + 4× M2 Screws',
    process: 'CNC Milling (Torque: 1.2 Nm)',
    tolerance: '± 0.05 mm',
    colorName: 'Orange',
    colorHex: '#f0883e',
  },
];

export interface QcCheckItem {
  id: string;
  code: string;
  department: string;
  criteria: string;
}

export const QC_ITEMS: QcCheckItem[] = [
  {
    id: 'qc01',
    code: 'QC-01',
    department: 'Metallurgy',
    criteria: 'Cast chassis verified free of porosity/air-vent voids; matte black interior anti-reflective coat applied.',
  },
  {
    id: 'qc02',
    code: 'QC-02',
    department: 'Optical Focus',
    criteria: 'Collimator test passed — biconvex lens focuses sharp infinity rays directly onto the CMOS sensor plane.',
  },
  {
    id: 'qc03',
    code: 'QC-03',
    department: 'Electronics',
    criteria: '3.3V power rail stable (< 15 mVpp ripple); shutter trigger latency verified under 2 ms with zero DVP bus noise.',
  },
  {
    id: 'qc04',
    code: 'QC-04',
    department: 'Light-Leak Test',
    criteria: 'Dark-chamber gasket sealed; zero stray light leakage under 10,000-lux external test lamp.',
  },
];

export interface ColorKeyItem {
  name: string;
  pencil: string;
  meaning: string;
  usage: string;
  hex: string;
}

export const COLOR_PENCIL_KEY: ColorKeyItem[] = [
  {
    name: 'Blue',
    pencil: 'Sky Blue / Dark Blue',
    meaning: 'Optical & Glass Elements',
    usage: 'Biconvex lens curves, prism angles, and outer alignment guides',
    hex: '#58a6ff',
  },
  {
    name: 'Yellow',
    pencil: 'Golden Yellow',
    meaning: 'Light Rays & Data Signals',
    usage: 'Straight dotted rays through lens to sensor, D0–D7 pixel bus',
    hex: '#facc15',
  },
  {
    name: 'Orange',
    pencil: 'Orange / Brown',
    meaning: 'Metallurgy & Lost-Wax Casting',
    usage: 'Main camera chassis, lens barrel walls, ceramic mold shells, sprue',
    hex: '#f0883e',
  },
  {
    name: 'Green',
    pencil: 'Leaf Green',
    meaning: 'Electronics & Sensor PCB',
    usage: 'CMOS sensor die, ISP block, opto-debounce, and PCB outlines',
    hex: '#3fb950',
  },
  {
    name: 'Red',
    pencil: 'Bright Red',
    meaning: 'Power, Heat & Warnings',
    usage: '3.3V/5V rails, 1050°C pouring zone, focal plane line, lock arrows',
    hex: '#ff4d4f',
  },
  {
    name: 'Black',
    pencil: 'Black Gel Pen / Marker',
    meaning: 'Borders, Callouts & Text',
    usage: 'Outer frame boxes, numbered circles [1]–[5], block-letter labels',
    hex: '#d8e6da',
  },
];

export interface AssemblyPartMeta {
  index: number;
  code: string;
  name: string;
  material: string;
  tolerance: string;
  instruction: string;
  colorHex: string;
}

export const ASSEMBLY_PARTS: AssemblyPartMeta[] = [
  {
    index: 1,
    code: '[1]',
    name: 'Biconvex Primary Lens',
    material: 'BK7 Crown Glass (f=50 mm)',
    tolerance: '± 0.02 mm',
    instruction: 'Seat AR-coated lens into front helical collar and tighten retaining ring until coaxial with optical axis.',
    colorHex: '#58a6ff',
  },
  {
    index: 2,
    code: '[2]',
    name: 'Iris Diaphragm & Shutter',
    material: 'Spring Steel Blades (0.15 mm)',
    tolerance: '± 0.01 mm',
    instruction: 'Align shutter indexing pin with chassis bore and connect tactile trigger actuator lever to opto switch SW1.',
    colorHex: '#ff4d4f',
  },
  {
    index: 3,
    code: '[3]',
    name: 'Lost-Wax Cast Chassis',
    material: 'C36000 Brass (3.5 mm wall)',
    tolerance: '± 0.05 mm',
    instruction: 'Confirm matte-black baffle coating inside dark chamber and verify CNC mating flanges are burr-free.',
    colorHex: '#f0883e',
  },
  {
    index: 4,
    code: '[4]',
    name: 'CMOS Sensor & ISP PCB',
    material: '2-Layer FR4 (OV5640 + ISP)',
    tolerance: '± 0.05 mm',
    instruction: 'Seat PCB onto brass standoffs so the active pixel die aligns at exactly 50.00 mm behind the lens nodal plane.',
    colorHex: '#3fb950',
  },
  {
    index: 5,
    code: '[5]',
    name: 'Rear Plate & 4× M2 Screws',
    material: 'Anodized Aluminum + Gasket',
    tolerance: 'Torque 1.2 Nm',
    instruction: 'Compress light-seal gasket evenly and torque four M2 fasteners in a cross pattern to lock the camera body.',
    colorHex: '#00ffcc',
  },
];

export interface TraceSheetMeta {
  id: SheetId;
  shortLabel: string;
  deptName: string;
  title: string;
  steps: [string, string, string];
}

export const TRACE_SHEETS: TraceSheetMeta[] = [
  {
    id: 'VC-2026-01',
    shortLabel: '01 Optical',
    deptName: 'OPTICAL & MECHANICAL',
    title: 'BICONVEX LENS CROSS-SECTION & LIGHT RAY PATH',
    steps: ['DRAW CENTER OPTICAL AXIS', 'MARK F = 50.0MM FOCAL PLANE', 'TRACE RAYS TO CMOS SENSOR'],
  },
  {
    id: 'VC-2026-02',
    shortLabel: '02 Foundry',
    deptName: 'FOUNDRY & CASTING',
    title: 'LOST-WAX CERAMIC SHELL MOLD & POURING SPRUE',
    steps: ['OUTLINE 3.5MM CHASSIS WALL', 'ADD 1050°C POURING SPRUE', 'ROUTE RISER & GAS VENTS'],
  },
  {
    id: 'VC-2026-03',
    shortLabel: '03 Electronics',
    deptName: 'ELECTRONICS & PCB',
    title: '2-LAYER CMOS SENSOR & SHUTTER TRIGGER SCHEMATIC',
    steps: ['WIRE AMS1117 3.3V RAIL', 'CONNECT SW1 + PC817 OPTO', 'ROUTE D0-D7 BUS TO ISP'],
  },
  {
    id: 'VC-2026-04',
    shortLabel: '04 Assembly',
    deptName: 'EXPLODED ASSEMBLY',
    title: 'EXPLODED-TO-ASSEMBLED SEQUENCE [1] TO [5]',
    steps: ['SEAT [1] LENS & [2] SHUTTER', 'ALIGN [3] BRASS CHASSIS', 'LOCK [4] PCB & [5] PLATE'],
  },
  {
    id: 'VC-2026-05',
    shortLabel: '05 Isometric QC',
    deptName: 'ISOMETRIC & QC',
    title: 'FINAL ASSEMBLED CAMERA & QC DIMENSIONS',
    steps: ['VERIFY EXTERNAL ENVELOPE', 'CALL OUT ±0.05MM FLANGES', 'SIGN OFF QC-01 TO QC-04'],
  },
];

export const README_MARKDOWN = `# VAGESWARI-CAMERA (DWG NO: VC-2026-A1)
### End-to-End Manual Engineering Drafting, PCB & Physical AI Manufacturing Web App

**Vageswari-Camera** is an interactive, browser-native Product Lifecycle & Engineering Drafting manual built to bridge **colorful hand-drawn mechanical sketching** with **2D parametric CAD (\`<svg>\`) blueprints**, **traditional lost-wax metallurgy**, and the **Vasuki Indicus AI Prompt-to-Engineering Canvas Studio**.

---

## Core Engineering Workflow
1. **Manual Colorful Drafting & Point-Out Marking:** Every component begins as a hand-drawn, color-coded pencil schematic with straight leader lines, corner crosshairs (\`+\`), and uppercase block-letter callouts.
2. **Digital 2D CAD Cross-Sections (\`<svg>\`):** Translates optical geometry, focal lengths, casting walls, PCB copper routing, and tolerances (±0.05 mm) into lightweight, zero-dependency browser blueprints.
3. **Interactive Assembly & Verification:** Demonstrates how cast brass, shutter, and electronic sub-assemblies lock together into the final camera unit with ERC checks and QC sign-off.
4. **Prompt-to-Engineering Canvas Painting:** Launches directly into **Vasuki Indicus AI Studio** (\`vasuki-canvas.html\`) to paint exploded-to-assembled concepts on a cream drawing-book canvas.

---

## Engineering Departments Included
* **01. Optical & Mechanical Drafting (\`VC-2026-01\`):** BK7 biconvex lens geometry (\`f = 50.0 mm\`), live light-ray refraction slider, aperture f-stop view, and dark-chamber anti-reflective specs.
* **02. Foundry & Lost-Wax Casting (\`VC-2026-02\`):** Ceramic shell mold cross-section, 1050°C pouring sprue, riser & gas vents, and 3.5 mm C36000 Brass / Al-6061 wall tolerances.
* **03. Electronics & Sensor PCB (\`VC-2026-03\` / \`VC-2026-EC3\`):** 2-layer FR4 schematic (AMS1117-3.3V, PC817 opto-debounce shutter, OV5640 CMOS sensor, ISP & Micro-SD), live 4-channel oscilloscope trigger & measurements, 8-item Component BOM (10 total parts, RoHS Compliant), interactive PCB Layer Stackup & Copper Routing view (\`L1 Top Cu\`, \`L2 GND Plane\`, \`Silk & Pads\`), and ERC Validation Panel (\`ERC-01\`–\`ERC-06\` with \`Re-Run ERC\`).
* **04. Exploded-to-Assembled Sequence (\`VC-2026-04\`):** 3-step integration sequence (\`[1]\` Lens → \`[2]\` Shutter → \`[3]\` Brass Chassis → \`[4]\` Sensor PCB → \`[5]\` Rear Plate) with smooth interactive slider, playback controls, and reference blueprint video.
* **05. Hand-Drawing Sketch Studio & QC BOM (\`VC-2026-05\`):** Side-by-side sketch uploader with crosshair alignment grid, printable white Trace Mode for all 5 sheets, Color Pencil Key, Master BOM, and \`localStorage\` QC sign-off checklist.

---

## Vasuki Indicus AI Canvas Studio (\`vasuki-canvas.html\`)
Connected bidirectionally with \`index.html\` (one-click **Vasuki AI Canvas Studio** button in the header and **← Back to Vageswari-Camera Manual** return link):
* Prompt-driven cream drawing-book canvas (\`#fffdf7\`) with corner crosshairs and color-pencil exploded-to-assembled flow arrows.
* Built-in engineering paintings:
  1. **Vageswari Lost-Wax Camera (\`VI-VC01\`)** — Sky-Blue BK7 Lens → Red Shutter → Orange Cast Brass Body → Green CMOS PCB
  2. **Electrochemical Generator-Cum-Battery (\`VI-GB02\`)** — Quartz Core → Cu-Zn Electrodes → Ceramic Chamber → 12V DC Output
  3. **4-Layer Motherboard & Power PCB (\`VI-MB03\`)** — VRM Power Stage → SoC/ISP + DRAM → 4-Layer FR4 PCB → I/O & Micro-SD
* Clean print-ready canvas sheet support.

---

## GitHub Pages Deployment (\`Vageswari-Camera-2\`)
This repository builds and deploys automatically using \`.github/workflows/deploy-pages.yml\`:
1. Open **Settings → Pages** in \`bhuyanamitnishanka-debug/Vageswari-Camera-2\`.
2. Under **Build and deployment → Source**, select **GitHub Actions** (do *not* select "Deploy from a branch").
3. Push to \`main\` (or trigger **Deploy Vageswari-Camera to GitHub Pages** in the **Actions** tab). Your live site publishes to:
   \`https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/\`

*(Optional standalone export: Click **Export HTML** inside the running app to download zero-dependency \`index.html\` and \`vasuki-canvas.html\` files for static hosting without a build step.)*

---

## Portfolio Pitch (English — Resume & Interviews)
**AI Systems & Visual CAD Product Designer | Physical AI Orchestrator**

Creator of **Vasuki Indicus AI**, **AxiomCAD**, and the **Vageswari-Camera Engineering Manual** — an end-to-end Physical AI workflow that transforms natural-language prompts into color-coded, shop-floor-ready engineering canvas paintings and parametric 2D \`<svg>\` blueprints.

* **Key Capabilities:** Unified Google AI Studio, Google Labs Stitch, Google Flow, Google Antigravity, and GitHub Pages to build zero-overhead, browser-native CAD and manufacturing applications without expensive local hardware suites.
* **Engineering Methodology:** Specializes in Exploded-to-Assembled visual drafting, lost-wax metallurgy integration, PCB schematic layout, and Quality Control (QC) / Bill of Materials (BOM) documentation.
* **Live Portfolio:** [https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/](https://bhuyanamitnishanka-debug.github.io/Vageswari-Camera-2/)

### ଓଡ଼ିଆ ସାରାଂଶ (ଇଣ୍ଟରଭ୍ୟୁରେ ନିଜ କାମ ବୁଝାଇବା ପାଇଁ)
> "ମୁଁ Vasuki Indicus AI ଏବଂ AxiomCAD ମାଧ୍ୟମରେ ଏପରି ଏକ ସିଷ୍ଟମ୍ ତିଆରି କରିଛି ଯେଉଁଠି ବିନା କୌଣସି କଠିନ କୋଡିଂ କିମ୍ବା ମହଙ୍ଗା ସଫ୍ଟୱେୟାର୍‌ରେ, କେବଳ ଗୋଟିଏ ସରଳ ପ୍ରମ୍ପ୍ଟ (Prompt) ଦେଲେ ଏକ ରଙ୍ଗୀନ ଇଞ୍ଜିନିୟରିଂ କାନଭାସ୍ ପେଣ୍ଟିଂ (Exploded-to-Assembled ଡିଜାଇନ୍ ଏବଂ ତୀର ଚିହ୍ନ ସହ) ପ୍ରସ୍ତୁତ ହୋଇଯାଏ। ମୁଁ Google AI Studio, Google Labs Stitch, Antigravity ଏବଂ GitHub Pages କୁ ଏକାଠି କରି Vageswari-camera ର ସମ୍ପୂର୍ଣ୍ଣ A-Z ମ୍ୟାନୁଫ୍ୟାକ୍ଚରିଂ ଆପ୍ ଲାଇଭ୍ ତିଆରି କରିଛି।"

---

*Designed & Engineered by **Amit Nishanka Bhuyan** | Vasuki-Indicus Physical AI Architecture*
`;

export const PORTFOLIO_PITCH_EN = `AI Systems & Visual CAD Product Designer | Physical AI Orchestrator
Creator of Vasuki Indicus AI, AxiomCAD, and the Vageswari-Camera Engineering Manual — an end-to-end Physical AI workflow that transforms natural-language prompts into color-coded, shop-floor-ready engineering canvas paintings and parametric 2D <svg> blueprints.
• Key Capabilities: Unified Google AI Studio, Google Labs Stitch, Google Flow, Google Antigravity, and GitHub Pages to build zero-overhead, browser-native CAD and manufacturing applications without expensive local hardware suites.
• Engineering Methodology: Specializes in Exploded-to-Assembled visual drafting, lost-wax metallurgy integration, PCB schematic layout, and Quality Control (QC) / Bill of Materials (BOM) documentation.`;

export const PORTFOLIO_PITCH_OR = `"ମୁଁ Vasuki Indicus AI ଏବଂ AxiomCAD ମାଧ୍ୟମରେ ଏପରି ଏକ ସିଷ୍ଟମ୍ ତିଆରି କରିଛି ଯେଉଁଠି ବିନା କୌଣସି କଠିନ କୋଡିଂ କିମ୍ବା ମହଙ୍ଗା ସଫ୍ଟୱେୟାର୍‌ରେ, କେବଳ ଗୋଟିଏ ସରଳ ପ୍ରମ୍ପ୍ଟ (Prompt) ଦେଲେ ଏକ ରଙ୍ଗୀନ ଇଞ୍ଜିନିୟରିଂ କାନଭାସ୍ ପେଣ୍ଟିଂ (Exploded-to-Assembled ଡିଜାଇନ୍ ଏବଂ ତୀର ଚିହ୍ନ ସହ) ପ୍ରସ୍ତୁତ ହୋଇଯାଏ। ମୁଁ Google AI Studio, Google Labs Stitch, Antigravity ଏବଂ GitHub Pages କୁ ଏକାଠି କରି Vageswari-camera ର ସମ୍ପୂର୍ଣ୍ଣ A-Z ମ୍ୟାନୁଫ୍ୟାକ୍ଚରିଂ ଆପ୍ ଲାଇଭ୍ ତିଆରି କରିଛି।"`;

