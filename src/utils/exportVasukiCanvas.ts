/**
 * Generates a standalone, zero-dependency single-file `vasuki-canvas.html`
 * linked bidirectionally with `index.html` for GitHub Pages root deployment.
 */
export function buildStandaloneVasukiCanvasHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Vasuki Indicus AI | Prompt-to-Engineering Canvas Painting</title>
  <style>
    * { box-sizing: border-box; }
    body { background: #050d08; color: #d8e6da; font-family: "Space Mono", ui-monospace, Menlo, monospace; margin: 0; padding: 20px; min-height: 100vh; }
    .container { max-width: 1120px; margin: 0 auto; }
    .back-bar { margin-bottom: 16px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
    .back-link { color: #58a6ff; text-decoration: none; border: 1px solid #3d5444; padding: 8px 14px; background: #0b1610; border-radius: 3px; display: inline-block; font-size: 13px; }
    .back-link:hover { border-color: #00ffcc; color: #00ffcc; }
    .search-bar-box { background: #0b1610; border: 1.5px solid #58a6ff; padding: 22px; border-radius: 4px; text-align: center; }
    .search-bar-box h1 { color: #00ffcc; margin: 0 0 6px 0; font-size: 20px; letter-spacing: 0.04em; }
    .search-bar-box p { color: #9eb3a2; margin: 0 0 16px 0; font-size: 13px; }
    .prompt-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
    input[type="text"] { flex: 1; min-width: 240px; max-width: 640px; padding: 11px 14px; font-size: 14px; background: #040a06; color: #00ffcc; border: 1px solid #3d5444; border-radius: 3px; font-family: inherit; }
    button { padding: 11px 18px; font-size: 13px; background: #238636; color: #fff; border: 1px solid #3fb950; border-radius: 3px; cursor: pointer; font-weight: bold; font-family: inherit; }
    button:hover { background: #2ea043; }
    button.secondary { background: #18281e; color: #00ffcc; border: 1px solid #00ffcc; }
    button.secondary:hover { background: #00ffcc; color: #040a06; }
    .preset-tags { margin-top: 12px; font-size: 12px; color: #9eb3a2; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .preset-tags span { color: #58a6ff; cursor: pointer; text-decoration: underline; }
    .preset-tags span:hover { color: #00ffcc; }
    .canvas-paper { background: #fffdf7; color: #111; border: 3px solid #222; margin-top: 22px; padding: 16px; border-radius: 3px; box-shadow: 0 0 24px rgba(0, 255, 204, 0.12); }
    .canvas-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; border-bottom: 2px solid #000; padding-bottom: 8px; font-weight: bold; font-size: 13px; }
    .canvas-foot { border-top: 2px solid #000; padding-top: 8px; font-size: 12px; font-weight: bold; margin-top: 6px; }
    svg.paint { width: 100%; height: auto; background: #fffdf7; margin-top: 8px; display: block; }
    @media print {
      body { background: #fff; padding: 0; }
      .back-bar, .search-bar-box { display: none !important; }
      .canvas-paper { border: 2px solid #000; box-shadow: none; margin: 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="back-bar">
      <a class="back-link" href="index.html">← Back to Vageswari-Camera Manual</a>
      <button type="button" class="secondary" onclick="window.print()">Print Canvas Sheet</button>
    </div>

    <div class="search-bar-box">
      <h1>VASUKI INDICUS AI — PHYSICAL DESIGN ENGINE</h1>
      <p>Powered by AxiomCAD Architecture · Type a machine concept below to paint an Engineering Canvas</p>
      <div class="prompt-row">
        <input type="text" id="aiPromptInput" placeholder="e.g., Design Vageswari lost-wax brass camera with biconvex lens..." value="Vageswari Lost-Wax Camera" onkeydown="if(event.key==='Enter')paintEngineeringCanvas()" />
        <button type="button" onclick="paintEngineeringCanvas()">Paint Engineering Canvas</button>
      </div>
      <div class="preset-tags">
        <span>Quick Prompts:</span>
        <span onclick="setPrompt('Vageswari Lost-Wax Camera')">[1. Vageswari Camera]</span>
        <span onclick="setPrompt('Electrochemical Generator-Cum-Battery')">[2. Generator-Cum-Battery]</span>
        <span onclick="setPrompt('4-Layer Motherboard &amp; Power PCB')">[3. Motherboard / PCB]</span>
      </div>
    </div>

    <div class="canvas-paper">
      <div class="canvas-head">
        <span id="canvasTitle">PAINTING OUTPUT: VAGESWARI LOST-WAX CAMERA (DWG: VI-VC01)</span>
        <span>STYLE: COLOR-PENCIL MANUAL DRAFTING</span>
      </div>

      <svg id="paintingSvg" viewBox="0 0 900 380" class="paint">
        <text x="10" y="25" fill="#000" font-size="18" font-weight="bold">+</text>
        <text x="875" y="25" fill="#000" font-size="18" font-weight="bold">+</text>
        <text x="10" y="365" fill="#000" font-size="18" font-weight="bold">+</text>
        <text x="875" y="365" fill="#000" font-size="18" font-weight="bold">+</text>
        <g id="drawingLayer"></g>
      </svg>

      <div id="canvasFooter" class="canvas-foot">
        EXPLODED-TO-ASSEMBLED SEQUENCE: [1] Sky-Blue Optics → [2] Red Shutter → [3] Orange Cast Brass Body → [4] Green CMOS PCB
      </div>
    </div>
  </div>

  <script>
    function setPrompt(text) {
      document.getElementById('aiPromptInput').value = text;
      paintEngineeringCanvas();
    }

    function paintEngineeringCanvas() {
      const raw = document.getElementById('aiPromptInput').value.trim() || 'Vageswari Lost-Wax Camera';
      const promptText = raw.toLowerCase();
      const layer = document.getElementById('drawingLayer');
      const title = document.getElementById('canvasTitle');
      const footer = document.getElementById('canvasFooter');

      if (promptText.includes('generator') || promptText.includes('battery') || promptText.includes('quartz')) {
        title.innerText = 'PAINTING OUTPUT: ELECTROCHEMICAL GENERATOR-CUM-BATTERY (DWG: VI-GB02)';
        footer.innerText = 'EXPLODED SEQUENCE: [1] Tourmaline-Quartz Core → [2] Copper/Zinc Electrodes → [3] Clay-Ceramic Chamber → [4] Power Output Terminals';
        layer.innerHTML =
          '<line x1="40" y1="185" x2="790" y2="185" stroke="#f1c40f" stroke-width="2.5" stroke-dasharray="6,4" />' +
          '<polygon points="110,120 144,185 110,250 76,185" fill="#cce5ff" stroke="#0066cc" stroke-width="3" />' +
          '<line x1="110" y1="120" x2="110" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="44" y="60" width="136" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="52" y="76" fill="#0066cc" font-size="12" font-weight="bold">[1] QUARTZ CORE</text>' +
          '<text x="160" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="225" y="110" width="28" height="150" fill="#d4edda" stroke="#28a745" stroke-width="3" />' +
          '<rect x="273" y="110" width="28" height="150" fill="#d4edda" stroke="#28a745" stroke-width="3" />' +
          '<line x1="263" y1="110" x2="263" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="198" y="60" width="132" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="206" y="76" fill="#28a745" font-size="12" font-weight="bold">[2] CU-ZN PLATES</text>' +
          '<text x="322" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="385" y="92" width="210" height="186" rx="14" fill="#ffe5cc" stroke="#d35400" stroke-width="3" />' +
          '<line x1="490" y1="92" x2="490" y2="66" stroke="#000" stroke-width="1.5" />' +
          '<rect x="396" y="42" width="188" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="406" y="58" fill="#b34700" font-size="12" font-weight="bold">[3] CERAMIC CHAMBER</text>' +
          '<text x="490" y="191" text-anchor="middle" fill="#b34700" font-size="13" font-weight="bold">ELECTROLYTE CAVITY</text>' +
          '<text x="612" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="676" y="120" width="128" height="130" fill="#f8d7da" stroke="#dc3545" stroke-width="3" />' +
          '<text x="740" y="176" text-anchor="middle" fill="#dc3545" font-size="13" font-weight="bold">[4] 12V DC OUT</text>' +
          '<text x="740" y="200" text-anchor="middle" fill="#000" font-size="10">FRACTURE WIRE TAP</text>';
      } else if (promptText.includes('motherboard') || promptText.includes('pcb') || promptText.includes('board') || promptText.includes('circuit')) {
        title.innerText = 'PAINTING OUTPUT: 4-LAYER MOTHERBOARD & POWER PCB (DWG: VI-MB03)';
        footer.innerText = 'EXPLODED SEQUENCE: [1] Red VRM Power Stage → [2] Green CPU/ISP Socket → [3] Orange 4-Layer FR4 Chassis → [4] Sky-Blue I/O & Storage';
        layer.innerHTML =
          '<line x1="40" y1="185" x2="790" y2="185" stroke="#f1c40f" stroke-width="2.5" stroke-dasharray="6,4" />' +
          '<rect x="72" y="122" width="66" height="126" fill="#f8d7da" stroke="#dc3545" stroke-width="3" />' +
          '<text x="105" y="189" text-anchor="middle" fill="#dc3545" font-size="11" font-weight="bold">5V / 3.3V</text>' +
          '<line x1="105" y1="122" x2="105" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="44" y="60" width="124" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="52" y="76" fill="#dc3545" font-size="12" font-weight="bold">[1] VRM POWER</text>' +
          '<text x="154" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="218" y="125" width="90" height="120" fill="#d4edda" stroke="#28a745" stroke-width="3" />' +
          '<rect x="236" y="146" width="54" height="54" fill="#fff" stroke="#28a745" stroke-width="2" />' +
          '<text x="263" y="177" text-anchor="middle" fill="#28a745" font-size="10" font-weight="bold">CPU/ISP</text>' +
          '<line x1="263" y1="125" x2="263" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="192" y="60" width="142" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="200" y="76" fill="#28a745" font-size="12" font-weight="bold">[2] SOC + DRAM</text>' +
          '<text x="324" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="386" y="92" width="214" height="186" fill="#ffe5cc" stroke="#e67e22" stroke-width="3" />' +
          '<line x1="493" y1="92" x2="493" y2="66" stroke="#000" stroke-width="1.5" />' +
          '<rect x="404" y="42" width="178" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="412" y="58" fill="#d35400" font-size="12" font-weight="bold">[3] 4-LAYER FR4 PCB</text>' +
          '<text x="493" y="182" text-anchor="middle" fill="#d35400" font-size="13" font-weight="bold">1.6MM · 1 OZ CU</text>' +
          '<text x="493" y="204" text-anchor="middle" fill="#b34700" font-size="11">50Ω MATCHED BUS</text>' +
          '<text x="615" y="191" fill="#000" font-size="18" font-weight="bold">---&gt;</text>' +
          '<rect x="676" y="114" width="128" height="142" fill="#cce5ff" stroke="#0066cc" stroke-width="3" />' +
          '<text x="740" y="176" text-anchor="middle" fill="#0066cc" font-size="12" font-weight="bold">[4] I/O &amp; uSD</text>' +
          '<text x="740" y="198" text-anchor="middle" fill="#000" font-size="10">USB / SDIO 4-BIT</text>';
      } else {
        title.innerText = 'PAINTING OUTPUT: ' + raw.toUpperCase() + ' (DWG: VI-VC01)';
        footer.innerText = 'EXPLODED-TO-ASSEMBLED SEQUENCE: [1] Sky-Blue Optics → [2] Red Shutter → [3] Orange Cast Brass Body → [4] Green CMOS PCB';
        layer.innerHTML =
          '<line x1="40" y1="185" x2="660" y2="185" stroke="#f1c40f" stroke-width="2.5" stroke-dasharray="6,4" />' +
          '<ellipse cx="110" cy="185" rx="18" ry="65" fill="#cce5ff" stroke="#0066cc" stroke-width="3" />' +
          '<line x1="110" y1="120" x2="110" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="52" y="60" width="120" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="62" y="76" fill="#0066cc" font-size="12" font-weight="bold">[1] BK7 LENS</text>' +
          '<text x="150" y="191" fill="#000" font-size="20" font-weight="bold">---&gt;</text>' +
          '<rect x="215" y="125" width="40" height="120" fill="#f8d7da" stroke="#dc3545" stroke-width="3" />' +
          '<line x1="235" y1="125" x2="235" y2="85" stroke="#000" stroke-width="1.5" />' +
          '<rect x="184" y="60" width="112" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="194" y="76" fill="#dc3545" font-size="12" font-weight="bold">[2] SHUTTER</text>' +
          '<text x="275" y="191" fill="#000" font-size="20" font-weight="bold">---&gt;</text>' +
          '<rect x="340" y="95" width="230" height="180" fill="#ffe5cc" stroke="#e67e22" stroke-width="3" />' +
          '<line x1="455" y1="95" x2="455" y2="66" stroke="#000" stroke-width="1.5" />' +
          '<rect x="370" y="42" width="180" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="380" y="58" fill="#d35400" font-size="12" font-weight="bold">[3] CAST BRASS BODY</text>' +
          '<text x="455" y="190" text-anchor="middle" fill="#d35400" font-size="13" font-weight="bold">WALL: 3.5MM (±0.05)</text>' +
          '<text x="595" y="191" fill="#000" font-size="20" font-weight="bold">---&gt;</text>' +
          '<rect x="660" y="110" width="46" height="150" fill="#d4edda" stroke="#28a745" stroke-width="3" />' +
          '<rect x="726" y="100" width="32" height="170" fill="#e2e3e5" stroke="#333" stroke-width="3" />' +
          '<line x1="683" y1="110" x2="683" y2="76" stroke="#000" stroke-width="1.5" />' +
          '<rect x="622" y="52" width="158" height="24" fill="#fff" stroke="#000" stroke-width="1.5" />' +
          '<text x="632" y="68" fill="#28a745" font-size="12" font-weight="bold">[4] CMOS PCB + COVER</text>';
      }
    }

    window.onload = paintEngineeringCanvas;
  </script>
</body>
</html>`;
}
