import { BOM_ITEMS, QC_ITEMS, TRACE_SHEETS } from '../data/engineeringData';

/**
 * Generates a 100% standalone, zero-dependency single-file index.html
 * ready to paste or commit directly into the Vageswari-camera GitHub Pages repo.
 */
export function buildStandaloneIndexHtml(): string {
  const bomRows = BOM_ITEMS.map(
    (item) => `
      <tr>
        <td><strong>${item.id}</strong></td>
        <td>${item.name}</td>
        <td>${item.material}</td>
        <td>${item.process}</td>
        <td class="mono">${item.tolerance}</td>
        <td class="mono" style="color:${item.colorHex}">■ ${item.colorName}</td>
      </tr>`
  ).join('');

  const qcBoxes = QC_ITEMS.map(
    (item) => `
      <label class="qc-item">
        <input type="checkbox" class="qc-check" data-qc="${item.id}" onchange="updateQC()" />
        <span><strong>${item.code} (${item.department}):</strong> ${item.criteria}</span>
      </label>`
  ).join('');

  const traceButtons = TRACE_SHEETS.map(
    (s, idx) =>
      `<button type="button" class="trace-tab${idx === 3 ? ' active' : ''}" onclick="setTraceSheet('${s.id}', this)">${s.shortLabel}</button>`
  ).join('');

  const traceSheetsJson = JSON.stringify(TRACE_SHEETS);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VAGESWARI-CAMERA (DWG NO: VC-2026-A1) — Engineering Drafting &amp; Manufacturing Manual</title>
  <style>
    :root {
      --bg: #050d08;
      --low: #0b1610;
      --surface: #101d15;
      --high: #18281e;
      --border: #3d5444;
      --subtle: #1c2e22;
      --ink: #d8e6da;
      --muted: #9eb3a2;
      --blue: #58a6ff;
      --yellow: #facc15;
      --orange: #f0883e;
      --green: #3fb950;
      --cyan: #00ffcc;
      --red: #ff4d4f;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: "IBM Plex Sans", system-ui, -apple-system, sans-serif;
      min-height: 100vh;
    }
    .grid-bg {
      background-color: var(--bg);
      background-image:
        linear-gradient(to right, rgba(61,84,68,0.22) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(61,84,68,0.22) 1px, transparent 1px),
        linear-gradient(to right, rgba(63,185,80,0.08) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(63,185,80,0.08) 1px, transparent 1px);
      background-size: 16px 16px, 16px 16px, 80px 80px, 80px 80px;
    }
    .mono { font-family: "Space Mono", ui-monospace, Menlo, monospace; font-variant-numeric: tabular-nums; }
    header {
      position: sticky;
      top: 0;
      z-index: 30;
      background: #040a06;
      border-bottom: 1px solid var(--border);
      padding: 12px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand { font-size: 16px; font-weight: 700; color: var(--ink); white-space: nowrap; }
    nav { display: flex; flex-wrap: wrap; gap: 6px; }
    nav button {
      background: transparent;
      border: 1px solid transparent;
      color: var(--muted);
      padding: 7px 12px;
      font-size: 13px;
      border-radius: 3px;
      cursor: pointer;
      white-space: nowrap;
    }
    nav button:hover { color: var(--ink); border-color: var(--subtle); }
    nav button.active { background: var(--high); color: var(--cyan); border-color: var(--cyan); font-weight: 600; }
    .btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 14px; font-size: 12px; font-weight: 600;
      border-radius: 3px; border: 1px solid var(--border);
      background: var(--surface); color: var(--ink); cursor: pointer;
      white-space: nowrap;
    }
    .btn-cyan { border-color: var(--cyan); color: var(--cyan); background: var(--high); }
    .btn-green { border-color: var(--green); color: #040a06; background: var(--green); }
    .btn-blue { border-color: var(--blue); color: var(--blue); }
    main { max-width: 1400px; margin: 0 auto; padding: 20px; }
    .panel { background: var(--low); border: 1px solid var(--border); border-radius: 3px; overflow: hidden; margin-bottom: 18px; }
    .panel-head {
      background: #040a06; border-bottom: 1px solid var(--subtle);
      padding: 10px 16px; display: flex; flex-wrap: wrap;
      align-items: center; justify-content: space-between; gap: 10px;
      font-size: 12px;
    }
    .panel-body { padding: 16px; }
    .tab-view { display: none; }
    .tab-view.active { display: block; }
    svg.cad { width: 100%; height: auto; display: block; }
    .controls {
      border-top: 1px solid var(--subtle);
      padding: 12px 16px;
      display: flex; flex-wrap: wrap; align-items: center; gap: 14px;
      background: var(--low);
    }
    input[type="range"] { flex: 1; min-width: 180px; accent-color: var(--cyan); }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 10px 12px; border: 1px solid var(--subtle); text-align: left; }
    th { background: #040a06; color: var(--muted); font-family: monospace; font-weight: 400; }
    .qc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; margin-bottom: 14px; }
    .qc-item {
      display: flex; gap: 10px; align-items: flex-start;
      padding: 12px; background: var(--surface); border: 1px solid var(--subtle);
      border-radius: 3px; cursor: pointer; font-size: 12px; color: var(--muted);
    }
    .qc-item strong { color: var(--ink); }
    .status-banner {
      padding: 12px 16px; border-radius: 3px; border: 1px solid var(--orange);
      background: #1c160b; color: var(--orange); font-family: monospace; font-size: 12px; font-weight: 700;
    }
    .status-banner.ok { border-color: var(--green); background: #102416; color: var(--green); }
    .sketch-box {
      position: relative; min-height: 320px; border: 1px dashed var(--border);
      background: #040a06; display: flex; align-items: center; justify-content: center;
      overflow: hidden; border-radius: 3px;
    }
    .sketch-box img { max-width: 100%; max-height: 440px; object-fit: contain; display: none; }
    .trace-pulse { stroke-dasharray: 8 4; animation: flow 0.35s linear infinite; }
    @keyframes flow { to { stroke-dashoffset: -12; } }
    .layer-btn { padding: 4px 10px; font-size: 11px; font-family: monospace; border-radius: 2px; border: 1px solid var(--border); background: var(--low); color: var(--muted); cursor: pointer; opacity: 0.55; white-space: nowrap; }
    .layer-btn.on { background: var(--high); opacity: 1; }
    .layer-btn.l1.on { border-color: var(--red); color: var(--red); }
    .layer-btn.l2.on { border-color: var(--cyan); color: var(--cyan); }
    .layer-btn.silk.on { border-color: var(--green); color: var(--green); }
    .stat-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); border-top: 1px solid var(--subtle); background: var(--low); font-family: monospace; font-size: 11px; }
    .stat-cell { padding: 10px 14px; border-right: 1px solid var(--subtle); display: flex; flex-direction: column; gap: 2px; }
    .stat-cell:last-child { border-right: none; }
    .stackup-box { display: flex; flex-direction: column; gap: 6px; font-family: monospace; font-size: 11px; }
    .stack-layer { display: flex; justify-content: space-between; gap: 8px; padding: 8px 12px; border-radius: 2px; border: 1px solid var(--subtle); background: var(--surface); }
    tr.erc-scan { background: var(--high); }
    .pcb-layout-grid { display: grid; grid-template-columns: minmax(260px, 5fr) minmax(320px, 7fr); gap: 16px; align-items: stretch; }
    @media (max-width: 820px) { .pcb-layout-grid { grid-template-columns: 1fr; } }
    #traceModal {
      display: none; position: fixed; inset: 0; z-index: 9999;
      background: #fff; color: #000; padding: 14px; flex-direction: column;
    }
    #traceModal.open { display: flex; }
    .trace-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 10px; border-bottom: 1px solid #ccc; margin-bottom: 10px; }
    .trace-tab { padding: 6px 10px; border: 1px solid #ccc; background: #f3f4f6; cursor: pointer; font-family: monospace; font-size: 12px; border-radius: 2px; }
    .trace-tab.active { background: #000; color: #fff; border-color: #000; }
    footer { border-top: 1px solid var(--subtle); padding: 16px 20px; text-align: center; font-size: 12px; color: var(--muted); }
    @media print {
      body * { visibility: hidden !important; }
      #traceModal, #traceModal * { visibility: visible !important; }
      #traceModal { position: fixed !important; inset: 0 !important; display: flex !important; }
      .trace-toolbar { display: none !important; }
    }
  </style>
</head>
<body class="grid-bg">
  <header>
    <div class="brand">Vageswari-Camera <span class="mono" style="color:var(--muted);font-weight:400;font-size:12px;">VC-2026-A1</span></div>
    <nav>
      <button type="button" class="active" onclick="showTab('optical', this)">01 Optical</button>
      <button type="button" onclick="showTab('foundry', this)">02 Foundry</button>
      <button type="button" onclick="showTab('electronics', this)">03 Electronics</button>
      <button type="button" onclick="showTab('assembly', this)">04 Assembly</button>
      <button type="button" onclick="showTab('studio', this)">05 Sketch &amp; QC</button>
    </nav>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn btn-green" onclick="window.location.href='vasuki-canvas.html'">Vasuki AI Canvas Studio</button>
      <button type="button" class="btn btn-cyan" onclick="openTrace('VC-2026-04')">Trace Mode</button>
    </div>
  </header>

  <main>
    <!-- TAB 1: OPTICAL -->
    <section id="tab-optical" class="tab-view active">
      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>VC-2026-01</strong> / Optical &amp; Mechanical Cross-Section (f = 50.0 mm BK7)</span>
          <span id="opt-status" class="mono" style="color:var(--green)">Sharp Focus Lock (Infinity)</span>
        </div>
        <div class="panel-body grid-bg">
          <svg id="svg-optical" viewBox="0 0 920 420" class="cad">
            <rect x="8" y="8" width="904" height="404" fill="none" stroke="#1c2e22" />
            <line x1="40" y1="210" x2="860" y2="210" stroke="#3d5444" stroke-dasharray="10 5 2 5" />
            <rect x="330" y="82" width="434" height="20" fill="#2d1b0d" stroke="#f0883e" stroke-width="1.5" />
            <rect x="330" y="318" width="434" height="20" fill="#2d1b0d" stroke="#f0883e" stroke-width="1.5" />
            <rect x="764" y="82" width="18" height="256" fill="#18281e" stroke="#f0883e" stroke-width="1.5" />
            <g id="opt-rays"></g>
            <g id="opt-lens" transform="translate(440,210)">
              <rect x="-16" y="-106" width="32" height="20" fill="#2d1b0d" stroke="#f0883e" />
              <rect x="-16" y="86" width="32" height="20" fill="#2d1b0d" stroke="#f0883e" />
              <path d="M 0 -86 Q 28 0 0 86 Q -28 0 0 -86 Z" fill="#58a6ff" fill-opacity="0.28" stroke="#58a6ff" stroke-width="2" />
              <text x="0" y="-114" text-anchor="middle" fill="#58a6ff" font-family="monospace" font-size="11">[1] BK7 LENS</text>
            </g>
            <g transform="translate(720,210)">
              <rect x="0" y="-76" width="12" height="152" fill="#0b2412" stroke="#3fb950" stroke-width="2" />
              <text x="6" y="-90" text-anchor="middle" fill="#3fb950" font-family="monospace" font-size="11">[4] CMOS</text>
            </g>
            <text id="opt-dim" x="580" y="380" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="12">d = 50.00 mm</text>
          </svg>
        </div>
        <div class="controls">
          <label for="lensRange" class="mono" style="font-size:12px;">Lens Offset: <strong id="lensVal" style="color:var(--blue)">0.0 mm</strong></label>
          <input id="lensRange" type="range" min="-12" max="12" step="0.5" value="0" oninput="updateOptics(this.value)" />
          <button type="button" class="btn btn-cyan" onclick="document.getElementById('lensRange').value=0;updateOptics(0)">Focus Lock</button>
        </div>
      </div>
    </section>

    <!-- TAB 2: FOUNDRY -->
    <section id="tab-foundry" class="tab-view">
      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>VC-2026-02</strong> / Lost-Wax Ceramic Shell Mold (1050°C Pour · 3.5 mm Wall)</span>
          <span class="mono" style="color:var(--orange)">C36000 Brass / Al-6061</span>
        </div>
        <div class="panel-body grid-bg">
          <svg viewBox="0 0 920 440" class="cad">
            <rect x="8" y="8" width="904" height="424" fill="none" stroke="#1c2e22" />
            <rect x="130" y="130" width="660" height="270" fill="#0b1610" stroke="#3d5444" stroke-dasharray="6 4" />
            <path d="M 380 50 L 540 50 L 505 110 L 495 160 L 685 160 L 685 360 L 235 360 L 235 160 L 425 160 L 415 110 Z" fill="none" stroke="#58a6ff" stroke-width="2" />
            <path d="M 402 50 L 518 50 L 482 110 L 480 190 L 440 190 L 438 110 Z" fill="#ff4d4f" fill-opacity="0.72" stroke="#ff4d4f" stroke-width="1.8" />
            <text x="460" y="34" text-anchor="middle" fill="#ff4d4f" font-family="monospace" font-size="12" font-weight="700">POURING SPRUE (1050°C)</text>
            <rect x="266" y="190" width="388" height="142" fill="#4a230b" stroke="#f0883e" stroke-width="2" />
            <rect x="202" y="220" width="64" height="82" fill="#4a230b" stroke="#f0883e" stroke-width="2" />
            <rect x="294" y="218" width="332" height="86" fill="#050d08" stroke="#3d5444" />
            <rect x="202" y="238" width="92" height="46" fill="#050d08" stroke="#3d5444" />
            <line x1="278" y1="190" x2="240" y2="75" stroke="#00ffcc" stroke-width="3" stroke-dasharray="6 3" />
            <text x="155" y="72" fill="#00ffcc" font-family="monospace" font-size="11">GAS VENT #1</text>
            <line x1="632" y1="190" x2="670" y2="75" stroke="#00ffcc" stroke-width="3" stroke-dasharray="6 3" />
            <text x="684" y="72" fill="#00ffcc" font-family="monospace" font-size="11">RISER &amp; VENT #2</text>
            <text x="460" y="264" text-anchor="middle" fill="#9eb3a2" font-family="monospace" font-size="11">HOLLOW DARK CHAMBER CORE</text>
            <text x="460" y="350" text-anchor="middle" fill="#facc15" font-family="monospace" font-size="11" font-weight="700">WALL THICKNESS: 3.50 mm ±0.05</text>
          </svg>
        </div>
      </div>
    </section>

    <!-- TAB 3: ELECTRONICS -->
    <section id="tab-electronics" class="tab-view">
      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>VC-2026-EC3</strong> / 2-Layer FR4 CMOS Sensor &amp; ISP PCB Schematic</span>
          <span id="elec-scope-label" class="mono" style="color:var(--green)">TRIG: FALLING CH1 (1.65V)</span>
        </div>
        <div class="panel-body grid-bg">
          <svg viewBox="0 0 920 440" class="cad">
            <rect x="6" y="6" width="908" height="428" fill="none" stroke="#1c2e22" />
            <path d="M 280 96 L 325 96 L 325 170 L 370 170" fill="none" stroke="#ff4d4f" stroke-width="2.5" />
            <path d="M 325 96 L 325 56 L 645 56 L 645 118 L 680 118" fill="none" stroke="#ff4d4f" stroke-width="2" />
            <path id="elec-irq" d="M 280 356 L 580 356 L 580 340 L 680 340" fill="none" stroke="#3fb950" stroke-width="2.2" />
            <text x="345" y="348" fill="#3fb950" font-family="monospace" font-size="10">SHUTTER_IRQ (ACTIVE LOW)</text>
            <g id="elec-bus">
              <line x1="550" y1="220" x2="680" y2="220" stroke="#facc15" stroke-width="2" />
              <line x1="550" y1="234" x2="680" y2="234" stroke="#facc15" stroke-width="2" />
              <line x1="550" y1="248" x2="680" y2="248" stroke="#facc15" stroke-width="2" />
              <line x1="550" y1="262" x2="680" y2="262" stroke="#facc15" stroke-width="2" />
            </g>
            <rect x="572" y="229" width="84" height="22" fill="#040a06" stroke="#facc15" />
            <text x="614" y="244" text-anchor="middle" fill="#facc15" font-family="monospace" font-size="10">D0–D7 BUS</text>
            <rect x="30" y="42" width="250" height="160" fill="#0b1610" stroke="#ff4d4f" stroke-width="1.5" />
            <text x="44" y="64" fill="#ff4d4f" font-family="monospace" font-size="11" font-weight="700">U1: AMS1117-3.3V REGULATOR</text>
            <text x="44" y="106" fill="#d8e6da" font-family="monospace" font-size="11">+5V IN → +3.3V OUT (800mA)</text>
            <text x="44" y="136" fill="#9eb3a2" font-family="monospace" font-size="10">C1 10µF / C2 100nF / GND</text>
            <rect x="30" y="250" width="250" height="150" fill="#0b1610" stroke="#3d5444" stroke-width="1.5" />
            <text x="44" y="274" fill="#d8e6da" font-family="monospace" font-size="11" font-weight="700">SW1 + U2 PC817 OPTO-DEBOUNCE</text>
            <text x="44" y="314" fill="#3fb950" font-family="monospace" font-size="10">R1 10kΩ PULL-UP / 15ms RC</text>
            <rect x="370" y="120" width="180" height="190" fill="#0b1610" stroke="#3fb950" stroke-width="2" />
            <text x="460" y="148" text-anchor="middle" fill="#3fb950" font-family="monospace" font-size="11" font-weight="700">CMOS SENSOR (OV5640)</text>
            <text x="460" y="205" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="10">24MHz XCLK / I2C</text>
            <text x="460" y="245" text-anchor="middle" fill="#facc15" font-family="monospace" font-size="10">8-BIT DVP PARALLEL</text>
            <rect x="680" y="92" width="212" height="290" fill="#0b1610" stroke="#00ffcc" stroke-width="2" />
            <text x="786" y="120" text-anchor="middle" fill="#00ffcc" font-family="monospace" font-size="11" font-weight="700">ISP &amp; MICRO-SD</text>
            <text x="786" y="210" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="10">BAYER → JPEG / RAW</text>
            <text id="elec-sd" x="786" y="310" text-anchor="middle" fill="#00ffcc" font-family="monospace" font-size="12" font-weight="700">SD_IDLE</text>
          </svg>
        </div>
        <div class="stat-strip">
          <div class="stat-cell" style="flex-direction:row;justify-content:space-between;align-items:center;"><span style="color:var(--green)">CH1 Vpp / t_deb</span><span class="mono">3.30V / 15.0ms</span></div>
          <div class="stat-cell" style="flex-direction:row;justify-content:space-between;align-items:center;"><span style="color:var(--green)">CH2 f_XCLK</span><span class="mono">24.00 MHz (50%)</span></div>
          <div class="stat-cell" style="flex-direction:row;justify-content:space-between;align-items:center;"><span style="color:var(--yellow)">CH3 DVP Rate</span><span class="mono">48.0 MB/s</span></div>
          <div class="stat-cell" style="flex-direction:row;justify-content:space-between;align-items:center;"><span style="color:var(--cyan)">CH4 Capture ΔT</span><span class="mono">28.4 ms</span></div>
        </div>
        <div class="controls">
          <button type="button" class="btn btn-cyan" onclick="triggerPulse()">Simulate Shutter Trigger Pulse</button>
          <span id="elec-status" class="mono" style="font-size:12px;">IDLE — OPTO READY (3.30V)</span>
          <span class="mono" style="font-size:12px;color:var(--muted);margin-left:auto;">PULSES: <strong id="pulse-count">0000</strong></span>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>Component Bill of Materials &amp; Parts List</strong> / BOM Rev 3.0 · 8 Line Items · 10 Total Parts</span>
          <span class="mono" style="color:var(--green)">RoHS Compliant</span>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr><th>REF DES</th><th>MPN / PART</th><th>DESCRIPTION</th><th>PACKAGE</th><th>SUBSYSTEM</th><th style="text-align:right">QTY</th><th style="text-align:right">STATUS</th></tr>
            </thead>
            <tbody>
              <tr><td class="mono" style="color:var(--red);font-weight:700">U1</td><td class="mono">AMS1117-3.3</td><td>3.3V 800mA Low-Dropout Linear Regulator</td><td class="mono">SOT-223</td><td style="color:var(--red)">Power Supply</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--cyan);font-weight:700">U2</td><td class="mono">PC817X1NSZ0F</td><td>Phototransistor Optocoupler Isolator</td><td class="mono">SMD-4</td><td style="color:var(--muted)">Shutter Debounce</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--green);font-weight:700">U3</td><td class="mono">OV5640-AF56</td><td>5MP CMOS Image Sensor (DVP 8-Bit / MIPI)</td><td class="mono">FPC-24</td><td style="color:var(--green)">CMOS Sensor</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--cyan);font-weight:700">U4</td><td class="mono">VC-ISP320-SD</td><td>Image Signal Processor &amp; SDIO Host Controller</td><td class="mono">QFN-64</td><td style="color:var(--cyan)">ISP &amp; Storage</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--cyan);font-weight:700">J1</td><td class="mono">DM3AT-SF-PEJM5</td><td>Micro-SD Push-Push Card Socket (4-Bit SDIO)</td><td class="mono">SMD-10</td><td style="color:var(--cyan)">ISP &amp; Storage</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--green);font-weight:700">SW1</td><td class="mono">PTS645SM43SMTR92</td><td>SPST Tactile Mechanical Shutter Trigger Switch</td><td class="mono">6x6mm SMD</td><td style="color:var(--muted)">Shutter Debounce</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="font-weight:700">R1</td><td class="mono">RC0603FR-0710KL</td><td>10kΩ ±1% 0.1W Pull-Up Resistor</td><td class="mono">0603</td><td style="color:var(--muted)">Shutter Debounce</td><td class="mono" style="text-align:right">1</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
              <tr><td class="mono" style="color:var(--red);font-weight:700">C1–C3</td><td class="mono">GRM188R61A106ME69</td><td>MLCC Decoupling Caps (10µF / 100nF / 22µF)</td><td class="mono">0603 / 0805</td><td style="color:var(--red)">Power Supply</td><td class="mono" style="text-align:right">3</td><td class="mono" style="color:var(--green);text-align:right">IN STOCK</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>PCB Layout Layer Stackup &amp; Routing View</strong> / 85.0 × 56.0 mm · 6/6 mil · DRC: 0 Errors</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="layer-btn l1 on" aria-pressed="true" onclick="togglePcbLayer('l1', this)">L1 Top Cu</button>
            <button type="button" class="layer-btn l2 on" aria-pressed="true" onclick="togglePcbLayer('l2', this)">L2 GND Plane</button>
            <button type="button" class="layer-btn silk on" aria-pressed="true" onclick="togglePcbLayer('silk', this)">Silk &amp; Pads</button>
          </div>
        </div>
        <div class="panel-body grid-bg pcb-layout-grid">
          <div style="background:var(--low);border:1px solid var(--subtle);padding:14px;border-radius:3px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--subtle);padding-bottom:6px;" class="mono"><strong style="font-size:12px;">FR4 2-Layer Stackup</strong><span style="color:var(--green);font-size:11px;">1.60 mm ±10%</span></div>
            <div class="stackup-box">
              <div class="stack-layer" style="border-color:var(--green)"><span style="color:var(--green)">TOP SOLDERMASK</span><span>0.020 mm</span></div>
              <div class="stack-layer" style="border-color:var(--red);background:var(--high);padding:10px 12px;"><span style="color:var(--red)">L1 TOP COPPER (SIGNAL / PWR)</span><span>35 μm (1 oz)</span></div>
              <div class="stack-layer" style="border-color:var(--border);background:#040a06;padding:14px 12px;"><span style="color:var(--muted)">FR4 CORE (Tg150 / εr 4.4)</span><span>1.500 mm</span></div>
              <div class="stack-layer" style="border-color:var(--cyan);background:var(--high);padding:10px 12px;"><span style="color:var(--cyan)">L2 BOT COPPER (SOLID GND)</span><span>35 μm (1 oz)</span></div>
              <div class="stack-layer" style="border-color:var(--green)"><span style="color:var(--green)">BOT SOLDERMASK</span><span>0.020 mm</span></div>
            </div>
            <div style="display:flex;justify-content:space-between;border-top:1px solid var(--subtle);padding-top:8px;font-size:11px;" class="mono">
              <div><div style="color:var(--muted)">MIN VIA / DRILL</div><div>0.60 / 0.30 mm</div></div>
              <div style="text-align:right"><div style="color:var(--muted)">DVP IMPEDANCE</div><div style="color:var(--yellow)">50 Ω ±5%</div></div>
            </div>
          </div>
          <div style="background:var(--low);border:1px solid var(--subtle);padding:10px;border-radius:3px;display:flex;align-items:center;justify-content:center;overflow-x:auto;">
            <svg viewBox="0 0 680 280" class="cad" style="min-width:480px;">
              <defs>
                <pattern id="exp-gnd-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="12" stroke="#00ffcc" stroke-width="0.6" stroke-opacity="0.18" />
                </pattern>
              </defs>
              <rect x="20" y="16" width="640" height="248" rx="6" fill="#040a06" stroke="#3fb950" stroke-width="1.5" />
              <g id="pcb-layer-l2" style="transition:opacity 160ms ease-out;">
                <rect x="26" y="22" width="628" height="236" rx="4" fill="url(#exp-gnd-hatch)" stroke="#00ffcc" stroke-width="0.75" stroke-opacity="0.35" />
                <g fill="#040a06" stroke="#00ffcc" stroke-width="1.2">
                  <circle cx="52" cy="36" r="3" /><circle cx="52" cy="244" r="3" />
                  <circle cx="180" cy="36" r="3" /><circle cx="180" cy="244" r="3" />
                  <circle cx="340" cy="36" r="3" /><circle cx="340" cy="244" r="3" />
                  <circle cx="500" cy="36" r="3" /><circle cx="500" cy="244" r="3" />
                  <circle cx="628" cy="36" r="3" /><circle cx="628" cy="244" r="3" />
                </g>
              </g>
              <g id="pcb-layer-l1" fill="none" stroke-linecap="round" stroke-linejoin="round" style="transition:opacity 160ms ease-out;">
                <path d="M 46 66 L 88 66" stroke="#ff4d4f" stroke-width="4" />
                <path d="M 134 66 L 236 66 L 252 82 L 268 82" stroke="#ff4d4f" stroke-width="3.5" />
                <path d="M 200 66 L 200 46 L 456 46 L 472 62 L 472 82" stroke="#ff4d4f" stroke-width="3" />
                <path d="M 200 66 L 200 170 L 184 170" stroke="#ff4d4f" stroke-width="2" />
                <path d="M 108 196 L 138 196" stroke="#3fb950" stroke-width="2" />
                <path d="M 184 206 L 420 206 L 436 190 L 452 190" stroke="#3fb950" stroke-width="2" />
                <path d="M 358 88 L 452 88" stroke="#3fb950" stroke-width="1.75" />
                <path d="M 358 102 L 452 102" stroke="#3fb950" stroke-width="1.75" />
                <path d="M 358 116 L 452 116" stroke="#3fb950" stroke-width="1.75" />
                <path d="M 358 134 L 392 134 L 400 128 L 414 128 L 422 134 L 452 134" stroke="#facc15" stroke-width="1.75" />
                <path d="M 358 144 L 392 144 L 400 138 L 414 138 L 422 144 L 452 144" stroke="#facc15" stroke-width="1.75" />
                <path d="M 358 154 L 392 154 L 400 148 L 414 148 L 422 154 L 452 154" stroke="#facc15" stroke-width="1.75" />
                <path d="M 358 164 L 392 164 L 400 158 L 414 158 L 422 164 L 452 164" stroke="#facc15" stroke-width="1.75" />
                <path d="M 358 174 L 392 174 L 400 168 L 414 168 L 422 174 L 452 174" stroke="#facc15" stroke-width="1.75" />
                <path d="M 526 112 L 568 112" stroke="#00ffcc" stroke-width="2" />
                <path d="M 526 124 L 568 124" stroke="#00ffcc" stroke-width="2" />
                <path d="M 526 136 L 568 136" stroke="#00ffcc" stroke-width="2" />
                <path d="M 526 148 L 568 148" stroke="#00ffcc" stroke-width="2" />
              </g>
              <g id="pcb-layer-silk" style="transition:opacity 160ms ease-out;">
                <g fill="#050d08" stroke="#facc15" stroke-width="2">
                  <circle cx="34" cy="30" r="6" /><circle cx="646" cy="30" r="6" />
                  <circle cx="34" cy="250" r="6" /><circle cx="646" cy="250" r="6" />
                </g>
                <rect x="84" y="48" width="52" height="38" fill="#101d15" stroke="#d8e6da" stroke-width="1.2" />
                <rect x="78" y="58" width="8" height="16" fill="#facc15" />
                <rect x="134" y="58" width="8" height="16" fill="#facc15" />
                <text x="110" y="71" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="9" font-weight="700">U1</text>
                <rect x="64" y="84" width="16" height="10" fill="#101d15" stroke="#d8e6da" />
                <text x="72" y="106" text-anchor="middle" fill="#9eb3a2" font-family="monospace" font-size="8">C1–C3</text>
                <rect x="62" y="168" width="46" height="46" fill="#101d15" stroke="#d8e6da" stroke-width="1.2" />
                <circle cx="85" cy="191" r="10" fill="none" stroke="#3fb950" stroke-width="1.2" />
                <text x="85" y="226" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="9" font-weight="700">SW1</text>
                <rect x="138" y="164" width="46" height="52" fill="#101d15" stroke="#d8e6da" stroke-width="1.2" />
                <text x="161" y="194" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="9" font-weight="700">U2</text>
                <rect x="268" y="74" width="90" height="114" fill="#101d15" stroke="#3fb950" stroke-width="1.5" />
                <rect x="286" y="96" width="54" height="54" fill="#050d08" stroke="#3fb950" />
                <text x="313" y="126" text-anchor="middle" fill="#3fb950" font-family="monospace" font-size="9" font-weight="700">U3 CMOS</text>
                <rect x="452" y="78" width="74" height="122" fill="#101d15" stroke="#00ffcc" stroke-width="1.5" />
                <circle cx="460" cy="86" r="2" fill="#00ffcc" />
                <text x="489" y="142" text-anchor="middle" fill="#00ffcc" font-family="monospace" font-size="9" font-weight="700">U4 ISP</text>
                <rect x="568" y="92" width="66" height="92" fill="#101d15" stroke="#00ffcc" stroke-width="1.2" />
                <text x="601" y="142" text-anchor="middle" fill="#d8e6da" font-family="monospace" font-size="9" font-weight="700">J1 uSD</text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>Electrical Design Rule Check (ERC) &amp; Validation Panel</strong> / Ruleset: VC-2026-EC3 · 5 Pass · 1 Advisory · 0 Errors</span>
          <div style="display:flex;align-items:center;gap:10px;">
            <span id="erc-status" class="mono" style="color:var(--green)">ERC Passed (Run #1)</span>
            <button type="button" id="erc-btn" class="btn btn-cyan" style="padding:5px 10px;font-size:11px;" onclick="rerunErc()">Re-Run ERC</button>
          </div>
        </div>
        <div class="stat-strip" style="border-top:none;border-bottom:1px solid var(--subtle);">
          <div class="stat-cell"><span style="color:var(--muted)">POWER &amp; THERMAL</span><span style="color:var(--green)">PASS · 0.68W Pd</span></div>
          <div class="stat-cell"><span style="color:var(--muted)">TRACE CLEARANCE</span><span style="color:var(--green)">PASS · 6.2 mil min</span></div>
          <div class="stat-cell"><span style="color:var(--muted)">BUS IMPEDANCE</span><span style="color:var(--green)">PASS · 50.0 Ω ±2.1%</span></div>
          <div class="stat-cell"><span style="color:var(--muted)">NETLIST CONNECTIVITY</span><span style="color:var(--cyan)">42 / 42 NETS OK</span></div>
        </div>
        <div style="overflow-x:auto;">
          <table id="erc-table">
            <thead>
              <tr><th>RULE ID</th><th>CHECK CATEGORY</th><th>VALIDATION CRITERIA</th><th style="text-align:right">MEASURED</th><th style="text-align:right">RESULT</th></tr>
            </thead>
            <tbody>
              <tr data-res="PASS"><td class="mono" style="color:var(--green);font-weight:700">ERC-01</td><td>Power Rail Regulation</td><td style="color:var(--muted)">+3.3V_OUT within ±1.5% under 400mA load; C1–C3 ripple &lt; 15mVpp</td><td class="mono" style="text-align:right">3.30V / 11mVpp</td><td class="mono erc-res" style="color:var(--green);text-align:right;font-weight:700">PASS</td></tr>
              <tr data-res="PASS"><td class="mono" style="color:var(--green);font-weight:700">ERC-02</td><td>Optocoupler Isolation</td><td style="color:var(--muted)">SW1 + PC817 10kΩ pull-up + 15ms RC debounce drives ISP GPIO_04</td><td class="mono" style="text-align:right">15.0 ms / 3.75kV</td><td class="mono erc-res" style="color:var(--green);text-align:right;font-weight:700">PASS</td></tr>
              <tr data-res="PASS"><td class="mono" style="color:var(--green);font-weight:700">ERC-03</td><td>I2C Timing &amp; Rise Time</td><td style="color:var(--muted)">SDA / SCL 400kHz fast-mode rise time &lt; 300ns</td><td class="mono" style="text-align:right">185 ns</td><td class="mono erc-res" style="color:var(--green);text-align:right;font-weight:700">PASS</td></tr>
              <tr data-res="PASS"><td class="mono" style="color:var(--green);font-weight:700">ERC-04</td><td>DVP Bus Length Matching</td><td style="color:var(--muted)">D0–D7 parallel trace length skew ≤ ±25 mil across L1 Top Cu</td><td class="mono" style="text-align:right">±12 mil</td><td class="mono erc-res" style="color:var(--green);text-align:right;font-weight:700">PASS</td></tr>
              <tr data-res="PASS"><td class="mono" style="color:var(--green);font-weight:700">DRC-05</td><td>Copper Clearance &amp; Vias</td><td style="color:var(--muted)">L1/L2 trace clearance ≥ 6.0 mil; via annular ring ≥ 6.0 mil</td><td class="mono" style="text-align:right">6.2 / 7.5 mil</td><td class="mono erc-res" style="color:var(--green);text-align:right;font-weight:700">PASS</td></tr>
              <tr data-res="ADVISORY"><td class="mono" style="color:var(--yellow);font-weight:700">ERC-06</td><td>AMS1117 Thermal Headroom</td><td style="color:var(--muted)">SOT-223 junction temp at +5V IN → +3.3V @ 400mA (2oz pad recommended)</td><td class="mono" style="text-align:right">64.2 °C / 125 °C</td><td class="mono erc-res" style="color:var(--yellow);text-align:right;font-weight:700">ADVISORY</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 4: ASSEMBLY -->
    <section id="tab-assembly" class="tab-view">
      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>VC-2026-04</strong> / Exploded-to-Assembled Sequence [1] → [5]</span>
          <span id="asm-pct" class="mono" style="color:var(--cyan)">0% Assembled</span>
        </div>
        <div class="panel-body grid-bg">
          <svg viewBox="0 0 920 360" class="cad">
            <rect x="8" y="8" width="904" height="344" fill="none" stroke="#1c2e22" />
            <line x1="40" y1="184" x2="880" y2="184" stroke="#3d5444" stroke-dasharray="8 5" />
            <g id="asm-arrows" stroke="#facc15" stroke-width="1.8" stroke-dasharray="5 4">
              <line x1="176" y1="184" x2="226" y2="184" />
              <line x1="316" y1="184" x2="366" y2="184" />
              <line x1="628" y1="184" x2="564" y2="184" />
              <line x1="762" y1="184" x2="714" y2="184" />
            </g>
            <g id="part-3">
              <rect x="375" y="106" width="180" height="156" rx="4" fill="#3c1e0a" stroke="#f0883e" stroke-width="2" />
              <text x="465" y="188" text-anchor="middle" fill="#f0883e" font-family="monospace" font-size="11" font-weight="700">[3] BRASS CHASSIS</text>
            </g>
            <g id="part-2">
              <rect x="242" y="124" width="60" height="120" rx="3" fill="#240e10" stroke="#ff4d4f" stroke-width="1.8" />
              <circle cx="272" cy="184" r="18" fill="#050d08" stroke="#ff4d4f" stroke-width="1.6" />
              <text x="272" y="274" text-anchor="middle" fill="#ff4d4f" font-family="monospace" font-size="10">[2] SHUTTER</text>
            </g>
            <g id="part-1">
              <rect x="96" y="118" width="66" height="132" rx="3" fill="#0d1e2e" stroke="#58a6ff" stroke-width="1.8" />
              <path d="M 118 128 Q 146 184 118 240 Q 98 184 118 128 Z" fill="#58a6ff" fill-opacity="0.3" stroke="#58a6ff" stroke-width="2" />
              <text x="129" y="274" text-anchor="middle" fill="#58a6ff" font-family="monospace" font-size="10">[1] BK7 LENS</text>
            </g>
            <g id="part-4">
              <rect x="636" y="116" width="66" height="136" rx="2" fill="#0e2214" stroke="#3fb950" stroke-width="1.8" />
              <text x="669" y="274" text-anchor="middle" fill="#3fb950" font-family="monospace" font-size="10">[4] CMOS PCB</text>
            </g>
            <g id="part-5">
              <rect x="774" y="108" width="34" height="152" rx="3" fill="#101d15" stroke="#00ffcc" stroke-width="1.6" />
              <text x="791" y="274" text-anchor="middle" fill="#00ffcc" font-family="monospace" font-size="10">[5] PLATE</text>
            </g>
          </svg>
        </div>
        <div class="controls">
          <label for="asmRange" class="mono" style="font-size:12px;">Slide to Assemble</label>
          <input id="asmRange" type="range" min="0" max="100" value="0" oninput="updateAssembly(this.value)" />
          <button type="button" class="btn btn-cyan" onclick="document.getElementById('asmRange').value=100;updateAssembly(100)">Lock 100%</button>
          <button type="button" class="btn" onclick="document.getElementById('asmRange').value=0;updateAssembly(0)">Explode</button>
        </div>
      </div>
    </section>

    <!-- TAB 5: SKETCH STUDIO + BOM + QC -->
    <section id="tab-studio" class="tab-view">
      <div class="panel">
        <div class="panel-head">
          <span class="mono"><strong>VC-2026-05</strong> / Hand-Drawing Sketch Alignment &amp; Trace Studio</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="file" id="sketchInput" accept="image/*" style="display:none;" onchange="handleSketchUpload(event)" />
            <button type="button" class="btn btn-blue" onclick="document.getElementById('sketchInput').click()">Upload Sketch</button>
            <button type="button" class="btn" onclick="toggleGrid()">Toggle Grid (+)</button>
            <button type="button" class="btn btn-green" onclick="openTrace('VC-2026-04')">Full-Screen Trace Mode</button>
          </div>
        </div>
        <div class="panel-body">
          <div class="grid-2">
            <div class="sketch-box">
              <span id="sketchPlaceholder" style="color:var(--muted);font-size:13px;">Upload a photo of your drawing-book sheet here...</span>
              <img id="sketchImg" alt="Uploaded Hand-Drawn Sketch" />
              <svg id="alignGrid" viewBox="0 0 800 500" style="display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
                <rect x="18" y="18" width="764" height="464" fill="none" stroke="#00ffcc" stroke-width="2" stroke-dasharray="8 4" />
                <text x="24" y="38" fill="#ff4d4f" font-size="18" font-family="monospace">+</text>
                <text x="762" y="38" fill="#ff4d4f" font-size="18" font-family="monospace">+</text>
                <text x="24" y="474" fill="#ff4d4f" font-size="18" font-family="monospace">+</text>
                <text x="762" y="474" fill="#ff4d4f" font-size="18" font-family="monospace">+</text>
                <line x1="18" y1="250" x2="782" y2="250" stroke="#00ffcc" stroke-dasharray="4 4" />
                <line x1="400" y1="18" x2="400" y2="482" stroke="#00ffcc" stroke-dasharray="4 4" />
              </svg>
            </div>
            <div style="border:1px solid var(--subtle);background:var(--surface);padding:16px;font-size:13px;line-height:1.8;">
              <div style="font-weight:700;margin-bottom:8px;border-bottom:1px solid var(--subtle);padding-bottom:6px;">Color Pencil Key</div>
              <div><span style="color:var(--blue)">■</span> <strong>Blue:</strong> Optical &amp; Glass Lens</div>
              <div><span style="color:var(--yellow)">■</span> <strong>Yellow:</strong> Light Rays &amp; Data Bus</div>
              <div><span style="color:var(--orange)">■</span> <strong>Orange:</strong> Lost-Wax Brass Casting</div>
              <div><span style="color:var(--green)">■</span> <strong>Green:</strong> CMOS Sensor &amp; PCB</div>
              <div><span style="color:var(--red)">■</span> <strong>Red:</strong> 3.3V Power &amp; 1050°C Heat</div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="mono"><strong>Master Bill of Materials (BOM)</strong></span></div>
        <div class="panel-body" style="overflow-x:auto;">
          <table>
            <thead><tr><th>PART ID</th><th>COMPONENT</th><th>MATERIAL / SPEC</th><th>PROCESS</th><th>TOLERANCE</th><th>COLOR KEY</th></tr></thead>
            <tbody>${bomRows}</tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><span class="mono"><strong>Final Quality Control (QC) Sign-Off Checklist</strong></span></div>
        <div class="panel-body">
          <div class="qc-grid">${qcBoxes}</div>
          <div id="qcBanner" class="status-banner">STATUS: PENDING INSPECTION (0 / 4 Checks Passed)</div>
        </div>
      </div>
    </section>
  </main>

  <footer>Vageswari-Camera (DWG NO: VC-2026-A1) · Zero-Dependency GitHub Pages Export</footer>

  <div id="traceModal">
    <div class="trace-toolbar">
      <div style="display:flex;flex-wrap:wrap;gap:6px;">${traceButtons}</div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn" style="background:#0969da;color:#fff;border-color:#0969da;" onclick="window.print()">Print Sheet</button>
        <button type="button" class="btn" style="background:#cf222e;color:#fff;border-color:#cf222e;" onclick="closeTrace()">Close</button>
      </div>
    </div>
    <svg id="traceSvg" viewBox="0 0 1000 650" style="width:100%;flex:1;border:2px solid #000;background:#fff;"></svg>
  </div>

  <script>
    const TRACE_SHEETS = ${traceSheetsJson};

    function showTab(id, btn) {
      document.querySelectorAll('.tab-view').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('header nav button').forEach(b => b.classList.remove('active'));
      document.getElementById('tab-' + id).classList.add('active');
      if (btn) btn.classList.add('active');
    }

    function updateOptics(val) {
      const offset = parseFloat(val);
      const lensX = 440 + offset * 5.6;
      const focusX = lensX + 280;
      const sensorX = 720;
      const inFocus = Math.abs(offset) <= 0.6;
      document.getElementById('opt-lens').setAttribute('transform', 'translate(' + lensX + ',210)');
      document.getElementById('lensVal').textContent = (offset >= 0 ? '+' : '') + offset.toFixed(1) + ' mm';
      document.getElementById('opt-dim').textContent = 'd = ' + (50 - offset).toFixed(2) + ' mm';
      const statusEl = document.getElementById('opt-status');
      statusEl.textContent = inFocus ? 'Sharp Focus Lock (Infinity)' : (offset > 0 ? 'Front-Focus' : 'Back-Focus');
      statusEl.style.color = inFocus ? '#3fb950' : '#ff4d4f';
      const rays = document.getElementById('opt-rays');
      const ys = [-44, -22, 22, 44];
      rays.innerHTML = ys.map(dy => {
        const y0 = 210 + dy;
        const slope = (210 - y0) / (focusX - lensX);
        const yEnd = y0 + slope * (sensorX - lensX);
        return '<line x1="60" y1="' + y0 + '" x2="' + lensX + '" y2="' + y0 + '" stroke="#facc15" stroke-width="1.5" />' +
               '<line x1="' + lensX + '" y1="' + y0 + '" x2="' + sensorX + '" y2="' + yEnd + '" stroke="' + (inFocus ? '#facc15' : '#ff4d4f') + '" stroke-width="1.5" />';
      }).join('');
    }
    updateOptics(0);

    let pulses = 0, busy = false;
    function triggerPulse() {
      if (busy) return;
      busy = true;
      pulses++;
      document.getElementById('pulse-count').textContent = String(pulses).padStart(4, '0');
      const irq = document.getElementById('elec-irq');
      const bus = document.getElementById('elec-bus');
      const sd = document.getElementById('elec-sd');
      const status = document.getElementById('elec-status');
      const scope = document.getElementById('elec-scope-label');
      irq.setAttribute('stroke', '#facc15');
      irq.classList.add('trace-pulse');
      bus.classList.add('trace-pulse');
      sd.textContent = 'SD_BUSY';
      status.textContent = 'FRAME CAPTURED (1.8 ms)';
      scope.textContent = "TRIG'D: CH1 T0 (0.0 ms)";
      setTimeout(() => {
        sd.textContent = 'SD_WRITE';
        status.textContent = 'WRITING D0–D7 TO MICRO-SD';
        setTimeout(() => {
          irq.setAttribute('stroke', '#3fb950');
          irq.classList.remove('trace-pulse');
          bus.classList.remove('trace-pulse');
          sd.textContent = 'SD_IDLE';
          status.textContent = 'IDLE — OPTO READY (3.30V)';
          scope.textContent = 'TRIG: FALLING CH1 (1.65V)';
          busy = false;
        }, 550);
      }, 400);
    }

    function togglePcbLayer(layer, btn) {
      const grp = document.getElementById('pcb-layer-' + layer);
      const isOn = btn.classList.toggle('on');
      btn.setAttribute('aria-pressed', String(isOn));
      if (grp) grp.style.opacity = isOn ? '1' : '0.12';
    }

    let ercRuns = 1, ercBusy = false;
    function rerunErc() {
      if (ercBusy) return;
      ercBusy = true;
      const btn = document.getElementById('erc-btn');
      const status = document.getElementById('erc-status');
      const rows = Array.from(document.querySelectorAll('#erc-table tbody tr'));
      btn.disabled = true;
      status.textContent = 'Checking rules...';
      rows.forEach((row, idx) => {
        setTimeout(() => {
          rows.forEach((r, i) => {
            r.classList.toggle('erc-scan', i === idx);
            const cell = r.querySelector('.erc-res');
            if (i === idx) {
              cell.textContent = 'CHECK';
              cell.style.color = '#00ffcc';
            } else {
              const res = r.dataset.res;
              cell.textContent = res;
              cell.style.color = res === 'ADVISORY' ? '#facc15' : '#3fb950';
            }
          });
        }, idx * 140);
      });
      setTimeout(() => {
        rows.forEach(r => {
          r.classList.remove('erc-scan');
          const cell = r.querySelector('.erc-res');
          const res = r.dataset.res;
          cell.textContent = res;
          cell.style.color = res === 'ADVISORY' ? '#facc15' : '#3fb950';
        });
        ercRuns++;
        status.textContent = 'ERC Passed (Run #' + ercRuns + ')';
        btn.disabled = false;
        ercBusy = false;
      }, rows.length * 140 + 180);
    }

    function updateAssembly(val) {
      const t = parseFloat(val) / 100;
      document.getElementById('asm-pct').textContent = Math.round(val) + '% Assembled';
      document.getElementById('part-1').setAttribute('transform', 'translate(' + (248 * t) + ',0)');
      document.getElementById('part-2').setAttribute('transform', 'translate(' + (148 * t) + ',0)');
      document.getElementById('part-4').setAttribute('transform', 'translate(' + (-152 * t) + ',0)');
      document.getElementById('part-5').setAttribute('transform', 'translate(' + (-246 * t) + ',0)');
      document.getElementById('asm-arrows').setAttribute('opacity', String(Math.max(0, 1 - t * 1.4)));
    }

    function handleSketchUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        const img = document.getElementById('sketchImg');
        img.src = e.target.result;
        img.style.display = 'block';
        document.getElementById('sketchPlaceholder').style.display = 'none';
        document.getElementById('alignGrid').style.display = 'block';
        try { localStorage.setItem('vc2026_sketch_export', e.target.result); } catch (_) {}
      };
      reader.readAsDataURL(file);
    }

    function toggleGrid() {
      const g = document.getElementById('alignGrid');
      g.style.display = g.style.display === 'none' ? 'block' : 'none';
    }

    function openTrace(sheetId) {
      document.getElementById('traceModal').classList.add('open');
      setTraceSheet(sheetId || 'VC-2026-04');
    }
    function closeTrace() { document.getElementById('traceModal').classList.remove('open'); }

    function setTraceSheet(id, btn) {
      const s = TRACE_SHEETS.find(x => x.id === id) || TRACE_SHEETS[3];
      document.querySelectorAll('.trace-tab').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      document.getElementById('traceSvg').innerHTML =
        '<text x="12" y="28" font-size="22" font-family="monospace">+</text>' +
        '<text x="972" y="28" font-size="22" font-family="monospace">+</text>' +
        '<text x="12" y="638" font-size="22" font-family="monospace">+</text>' +
        '<text x="972" y="638" font-size="22" font-family="monospace">+</text>' +
        '<rect x="35" y="20" width="930" height="55" fill="none" stroke="#000" stroke-width="2" />' +
        '<text x="50" y="52" font-size="15" font-weight="700" font-family="monospace">PROJECT: VAGESWARI-CAMERA | DEPT: ' + s.deptName + ' | DWG: ' + s.id + '</text>' +
        '<rect x="35" y="75" width="700" height="460" fill="none" stroke="#000" stroke-width="2" />' +
        '<text x="52" y="102" font-size="12" fill="#555" font-family="monospace">' + s.title + '</text>' +
        '<rect x="75" y="220" width="90" height="160" fill="none" stroke="#bbb" stroke-dasharray="6 6" />' +
        '<rect x="235" y="220" width="90" height="160" fill="none" stroke="#bbb" stroke-dasharray="6 6" />' +
        '<rect x="395" y="190" width="160" height="220" fill="none" stroke="#bbb" stroke-dasharray="6 6" />' +
        '<rect x="625" y="210" width="80" height="180" fill="none" stroke="#bbb" stroke-dasharray="6 6" />' +
        '<rect x="735" y="75" width="230" height="460" fill="none" stroke="#000" stroke-width="2" />' +
        '<text x="755" y="110" font-size="15" font-weight="700" font-family="monospace">COLOR PENCIL KEY</text>' +
        '<line x1="735" y1="125" x2="965" y2="125" stroke="#000" />' +
        '<text x="755" y="162" font-size="13" font-family="monospace">[BLUE]   OPTICAL / LENS</text>' +
        '<text x="755" y="202" font-size="13" font-family="monospace">[YELLOW] LIGHT / DATA</text>' +
        '<text x="755" y="242" font-size="13" font-family="monospace">[ORANGE] METAL CASTING</text>' +
        '<text x="755" y="282" font-size="13" font-family="monospace">[GREEN]  SENSOR / PCB</text>' +
        '<text x="755" y="322" font-size="13" font-family="monospace">[RED]    POWER / HEAT</text>' +
        '<rect x="35" y="535" width="930" height="85" fill="none" stroke="#000" stroke-width="2" />' +
        '<line x1="345" y1="535" x2="345" y2="620" stroke="#000" />' +
        '<line x1="655" y1="535" x2="655" y2="620" stroke="#000" />' +
        '<text x="50" y="566" font-size="12" font-family="monospace">STEP 1: ' + s.steps[0] + '</text>' +
        '<text x="360" y="566" font-size="12" font-family="monospace">STEP 2: ' + s.steps[1] + '</text>' +
        '<text x="670" y="566" font-size="12" font-family="monospace">STEP 3: ' + s.steps[2] + '</text>';
    }

    function updateQC() {
      const checks = Array.from(document.querySelectorAll('.qc-check'));
      const saved = {};
      let passed = 0;
      checks.forEach(c => { saved[c.dataset.qc] = c.checked; if (c.checked) passed++; });
      try { localStorage.setItem('vc2026_qc_checks_v1', JSON.stringify(saved)); } catch (_) {}
      const banner = document.getElementById('qcBanner');
      if (passed === checks.length) {
        banner.className = 'status-banner ok';
        banner.textContent = 'STATUS: APPROVED FOR PRODUCTION (' + passed + ' / ' + checks.length + ' Checks Passed)';
      } else {
        banner.className = 'status-banner';
        banner.textContent = 'STATUS: PENDING INSPECTION (' + passed + ' / ' + checks.length + ' Checks Passed)';
      }
    }

    (function restore() {
      try {
        const savedQc = JSON.parse(localStorage.getItem('vc2026_qc_checks_v1') || '{}');
        document.querySelectorAll('.qc-check').forEach(c => {
          if (savedQc[c.dataset.qc]) c.checked = true;
        });
        updateQC();
        const savedImg = localStorage.getItem('vc2026_sketch_export');
        if (savedImg) {
          const img = document.getElementById('sketchImg');
          img.src = savedImg;
          img.style.display = 'block';
          document.getElementById('sketchPlaceholder').style.display = 'none';
          document.getElementById('alignGrid').style.display = 'block';
        }
      } catch (_) {}
    })();
  </script>
</body>
</html>`;
}
