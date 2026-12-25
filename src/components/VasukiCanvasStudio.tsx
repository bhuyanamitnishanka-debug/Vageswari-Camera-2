import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Printer, Sparkles } from 'lucide-react';
import { PORTFOLIO_PITCH_EN, PORTFOLIO_PITCH_OR } from '../data/engineeringData';
import { buildStandaloneVasukiCanvasHtml } from '../utils/exportVasukiCanvas';

interface VasukiCanvasStudioProps {
  onBack: () => void;
}

type CanvasMode = 'camera' | 'generator' | 'motherboard';

const QUICK_PROMPTS: { label: string; value: string }[] = [
  { label: '[1. Vageswari Camera]', value: 'Vageswari Lost-Wax Camera' },
  { label: '[2. Generator-Cum-Battery]', value: 'Electrochemical Generator-Cum-Battery' },
  { label: '[3. Motherboard / PCB]', value: '4-Layer Motherboard & Power PCB' },
];

export default function VasukiCanvasStudio({ onBack }: VasukiCanvasStudioProps) {
  const [inputText, setInputText] = useState('Vageswari Lost-Wax Camera');
  const [paintedPrompt, setPaintedPrompt] = useState('Vageswari Lost-Wax Camera');
  const [copiedEn, setCopiedEn] = useState(false);
  const [copiedOr, setCopiedOr] = useState(false);

  const canvasMode: CanvasMode = useMemo(() => {
    const lower = paintedPrompt.toLowerCase();
    if (lower.includes('generator') || lower.includes('battery') || lower.includes('quartz')) {
      return 'generator';
    }
    if (
      lower.includes('motherboard') ||
      lower.includes('pcb') ||
      lower.includes('board') ||
      lower.includes('circuit')
    ) {
      return 'motherboard';
    }
    return 'camera';
  }, [paintedPrompt]);

  const titleText =
    canvasMode === 'generator'
      ? 'PAINTING OUTPUT: ELECTROCHEMICAL GENERATOR-CUM-BATTERY (DWG: VI-GB02)'
      : canvasMode === 'motherboard'
        ? 'PAINTING OUTPUT: 4-LAYER MOTHERBOARD & POWER PCB (DWG: VI-MB03)'
        : `PAINTING OUTPUT: ${(paintedPrompt.trim() || 'Vageswari Lost-Wax Camera').toUpperCase()} (DWG: VI-VC01)`;

  const footerText =
    canvasMode === 'generator'
      ? 'EXPLODED SEQUENCE: [1] Tourmaline-Quartz Core → [2] Copper/Zinc Electrodes → [3] Clay-Ceramic Chamber → [4] Power Output Terminals'
      : canvasMode === 'motherboard'
        ? 'EXPLODED SEQUENCE: [1] Red VRM Power Stage → [2] Green CPU/ISP Socket → [3] Orange 4-Layer FR4 Chassis → [4] Sky-Blue I/O & Storage'
        : 'EXPLODED-TO-ASSEMBLED SEQUENCE: [1] Sky-Blue Optics → [2] Red Shutter → [3] Orange Cast Brass Body → [4] Green CMOS PCB';

  const handlePaint = () => {
    setPaintedPrompt(inputText.trim() || 'Vageswari Lost-Wax Camera');
  };

  const handlePreset = (val: string) => {
    setInputText(val);
    setPaintedPrompt(val);
  };

  const handlePrint = () => {
    document.body.classList.add('printing-vasuki');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('printing-vasuki');
      }, 300);
    }, 60);
  };

  const handleDownloadStandalone = () => {
    const html = buildStandaloneVasukiCanvasHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vasuki-canvas.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onSuccess();
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Action & Return Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="h-9 px-3.5 inline-flex items-center gap-2 bg-[#0b1610] border border-[#3d5444] text-[#58a6ff] rounded-sm text-xs font-medium hover:border-[#00ffcc] hover:text-[#00ffcc] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Vageswari-Camera Manual</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="h-9 px-3.5 inline-flex items-center gap-2 bg-[#101d15] border border-[#3d5444] text-[#d8e6da] rounded-sm text-xs font-medium hover:border-[#00ffcc] hover:text-[#00ffcc] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Canvas Sheet</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadStandalone}
            className="h-9 px-3.5 inline-flex items-center gap-2 bg-[#18281e] border border-[#3fb950] text-[#3fb950] rounded-sm text-xs font-semibold hover:bg-[#3fb950] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download vasuki-canvas.html</span>
          </button>
        </div>
      </div>

      {/* AI Search Answer / Prompt Bar */}
      <section
        aria-label="Vasuki Indicus AI Prompt Bar"
        className="bg-[#0b1610] border border-[#58a6ff] rounded-sm p-5 sm:p-6 flex flex-col items-center text-center gap-3"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-mono text-lg sm:text-xl font-bold tracking-wide text-[#00ffcc]">
            VASUKI INDICUS AI — PHYSICAL DESIGN ENGINE
          </h1>
          <p className="text-xs sm:text-sm text-[#9eb3a2]">
            Powered by AxiomCAD Architecture · Type a machine concept below to paint an Engineering Canvas
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handlePaint();
          }}
          className="w-full max-w-3xl flex flex-col sm:flex-row gap-2.5 mt-1"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g., Design Vageswari lost-wax brass camera with biconvex lens..."
            aria-label="Machine concept prompt"
            className="flex-1 h-11 px-4 bg-[#040a06] border border-[#3d5444] focus:border-[#00ffcc] focus:outline-none rounded-sm font-mono text-sm text-[#00ffcc] placeholder:text-[#6e8573]"
          />
          <button
            type="submit"
            className="h-11 px-5 inline-flex items-center justify-center gap-2 bg-[#238636] hover:bg-[#2ea043] border border-[#3fb950] text-white rounded-sm font-mono text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Paint Engineering Canvas</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-[#9eb3a2] pt-1">
          <span>Quick Prompts:</span>
          {QUICK_PROMPTS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset.value)}
              className="text-[#58a6ff] hover:text-[#00ffcc] underline underline-offset-4 cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Children's Drawing-Book Style Canvas Paper */}
      <section
        id="vasuki-print-area"
        aria-label="Engineering Canvas Painting Output"
        className="bg-[#fffdf7] text-[#111111] border-2 border-[#222222] rounded-sm p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-2 font-mono text-xs sm:text-sm font-bold">
          <span>{titleText}</span>
          <span>STYLE: COLOR-PENCIL MANUAL DRAFTING</span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 900 380"
            className="w-full h-auto min-w-[680px] bg-[#fffdf7] block"
            role="img"
            aria-label={titleText}
          >
            {/* Corner Crosshairs */}
            <g fill="#000000" fontFamily="'Space Mono', monospace" fontSize="18" fontWeight="700">
              <text x="10" y="25">+</text>
              <text x="875" y="25">+</text>
              <text x="10" y="365">+</text>
              <text x="875" y="365">+</text>
            </g>

            {/* Light / Signal Flow Axis */}
            <line
              x1="40"
              y1="185"
              x2={canvasMode === 'camera' ? 660 : 790}
              y2="185"
              stroke="#e5b800"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />

            {canvasMode === 'generator' && (
              <g fontFamily="'Space Mono', monospace">
                {/* Part 1: Crystal Core (Blue) */}
                <polygon
                  points="110,120 144,185 110,250 76,185"
                  fill="#cce5ff"
                  stroke="#0066cc"
                  strokeWidth="3"
                />
                <line x1="110" y1="120" x2="110" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="44" y="60" width="136" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="112" y="76" textAnchor="middle" fill="#0066cc" fontSize="12" fontWeight="700">
                  [1] QUARTZ CORE
                </text>
                <text x="158" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 2: Electrodes (Green) */}
                <rect x="225" y="110" width="28" height="150" fill="#d4edda" stroke="#28a745" strokeWidth="3" />
                <rect x="273" y="110" width="28" height="150" fill="#d4edda" stroke="#28a745" strokeWidth="3" />
                <line x1="263" y1="110" x2="263" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="198" y="60" width="132" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="264" y="76" textAnchor="middle" fill="#28a745" fontSize="12" fontWeight="700">
                  [2] CU-ZN PLATES
                </text>
                <text x="322" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 3: Ceramic/Mud Pot Chamber (Orange) */}
                <rect
                  x="385"
                  y="92"
                  width="210"
                  height="186"
                  rx="14"
                  fill="#ffe5cc"
                  stroke="#d35400"
                  strokeWidth="3"
                />
                <line x1="490" y1="92" x2="490" y2="66" stroke="#000" strokeWidth="1.5" />
                <rect x="396" y="42" width="188" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="490" y="58" textAnchor="middle" fill="#b34700" fontSize="12" fontWeight="700">
                  [3] CERAMIC CHAMBER
                </text>
                <text x="490" y="191" textAnchor="middle" fill="#b34700" fontSize="13" fontWeight="700">
                  ELECTROLYTE CAVITY
                </text>
                <text x="612" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 4: Power Output (Red) */}
                <rect x="676" y="120" width="128" height="130" fill="#f8d7da" stroke="#dc3545" strokeWidth="3" />
                <text x="740" y="176" textAnchor="middle" fill="#dc3545" fontSize="13" fontWeight="700">
                  [4] 12V DC OUT
                </text>
                <text x="740" y="200" textAnchor="middle" fill="#000" fontSize="10">
                  FRACTURE WIRE TAP
                </text>
              </g>
            )}

            {canvasMode === 'motherboard' && (
              <g fontFamily="'Space Mono', monospace">
                {/* Part 1: VRM Power Stage (Red) */}
                <rect x="72" y="122" width="66" height="126" fill="#f8d7da" stroke="#dc3545" strokeWidth="3" />
                <text x="105" y="189" textAnchor="middle" fill="#dc3545" fontSize="11" fontWeight="700">
                  5V / 3.3V
                </text>
                <line x1="105" y1="122" x2="105" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="44" y="60" width="124" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="106" y="76" textAnchor="middle" fill="#dc3545" fontSize="12" fontWeight="700">
                  [1] VRM POWER
                </text>
                <text x="154" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 2: SoC / ISP + DRAM (Green) */}
                <rect x="218" y="125" width="90" height="120" fill="#d4edda" stroke="#28a745" strokeWidth="3" />
                <rect x="236" y="146" width="54" height="54" fill="#fff" stroke="#28a745" strokeWidth="2" />
                <text x="263" y="177" textAnchor="middle" fill="#28a745" fontSize="10" fontWeight="700">
                  CPU/ISP
                </text>
                <line x1="263" y1="125" x2="263" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="192" y="60" width="142" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="263" y="76" textAnchor="middle" fill="#28a745" fontSize="12" fontWeight="700">
                  [2] SOC + DRAM
                </text>
                <text x="324" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 3: Multi-Layer FR4 Board (Orange) */}
                <rect x="386" y="92" width="214" height="186" fill="#ffe5cc" stroke="#e67e22" strokeWidth="3" />
                <line x1="493" y1="92" x2="493" y2="66" stroke="#000" strokeWidth="1.5" />
                <rect x="404" y="42" width="178" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="493" y="58" textAnchor="middle" fill="#d35400" fontSize="12" fontWeight="700">
                  [3] 4-LAYER FR4 PCB
                </text>
                <text x="493" y="182" textAnchor="middle" fill="#d35400" fontSize="13" fontWeight="700">
                  1.6MM · 1 OZ CU
                </text>
                <text x="493" y="204" textAnchor="middle" fill="#b34700" fontSize="11">
                  50Ω MATCHED BUS
                </text>
                <text x="615" y="191" fill="#000" fontSize="18" fontWeight="700">---&gt;</text>

                {/* Part 4: I/O & Micro-SD (Sky Blue) */}
                <rect x="676" y="114" width="128" height="142" fill="#cce5ff" stroke="#0066cc" strokeWidth="3" />
                <text x="740" y="176" textAnchor="middle" fill="#0066cc" fontSize="12" fontWeight="700">
                  [4] I/O &amp; uSD
                </text>
                <text x="740" y="198" textAnchor="middle" fill="#000" fontSize="10">
                  USB / SDIO 4-BIT
                </text>
              </g>
            )}

            {canvasMode === 'camera' && (
              <g fontFamily="'Space Mono', monospace">
                {/* Part 1: Biconvex Lens (Sky Blue Pencil Style) */}
                <ellipse cx="110" cy="185" rx="18" ry="65" fill="#cce5ff" stroke="#0066cc" strokeWidth="3" />
                <line x1="110" y1="120" x2="110" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="52" y="60" width="120" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="112" y="76" textAnchor="middle" fill="#0066cc" fontSize="12" fontWeight="700">
                  [1] BK7 LENS
                </text>
                <text x="150" y="191" fill="#000" fontSize="20" fontWeight="700">---&gt;</text>

                {/* Part 2: Iris Shutter (Red Pencil Style) */}
                <rect x="215" y="125" width="40" height="120" fill="#f8d7da" stroke="#dc3545" strokeWidth="3" />
                <line x1="235" y1="125" x2="235" y2="85" stroke="#000" strokeWidth="1.5" />
                <rect x="184" y="60" width="112" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="240" y="76" textAnchor="middle" fill="#dc3545" fontSize="12" fontWeight="700">
                  [2] SHUTTER
                </text>
                <text x="275" y="191" fill="#000" fontSize="20" fontWeight="700">---&gt;</text>

                {/* Part 3: Lost-Wax Cast Brass Chassis (Orange Pencil Style) */}
                <rect x="340" y="95" width="230" height="180" fill="#ffe5cc" stroke="#e67e22" strokeWidth="3" />
                <line x1="455" y1="95" x2="455" y2="66" stroke="#000" strokeWidth="1.5" />
                <rect x="370" y="42" width="180" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="460" y="58" textAnchor="middle" fill="#d35400" fontSize="12" fontWeight="700">
                  [3] CAST BRASS BODY
                </text>
                <text x="455" y="190" textAnchor="middle" fill="#d35400" fontSize="13" fontWeight="700">
                  WALL: 3.5MM (±0.05)
                </text>
                <text x="595" y="191" fill="#000" fontSize="20" fontWeight="700">---&gt;</text>

                {/* Part 4: CMOS Sensor PCB (Leaf Green Pencil Style) */}
                <rect x="660" y="110" width="46" height="150" fill="#d4edda" stroke="#28a745" strokeWidth="3" />
                <rect x="726" y="100" width="32" height="170" fill="#e2e3e5" stroke="#333333" strokeWidth="3" />
                <line x1="683" y1="110" x2="683" y2="76" stroke="#000" strokeWidth="1.5" />
                <rect x="622" y="52" width="158" height="24" fill="#fff" stroke="#000" strokeWidth="1.5" />
                <text x="701" y="68" textAnchor="middle" fill="#28a745" fontSize="12" fontWeight="700">
                  [4] CMOS PCB + COVER
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="border-t-2 border-[#111111] pt-2 font-mono text-xs sm:text-[13px] font-bold">
          {footerText}
        </div>
      </section>

      {/* Recruiter & Interview Portfolio Pitch (English & Odia) */}
      <section
        aria-label="Portfolio Pitch for Resume and Interviews"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#1c2e22] pb-2">
            <h2 className="text-sm font-semibold text-[#d8e6da]">
              Portfolio Pitch (English — Resume &amp; Interviews)
            </h2>
            <button
              type="button"
              onClick={() =>
                void copyText(PORTFOLIO_PITCH_EN, () => {
                  setCopiedEn(true);
                  window.setTimeout(() => setCopiedEn(false), 2000);
                })
              }
              className="h-7 px-2.5 inline-flex items-center gap-1.5 bg-[#18281e] border border-[#3d5444] hover:border-[#00ffcc] text-[#d8e6da] hover:text-[#00ffcc] rounded-sm text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedEn ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedEn ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="text-xs sm:text-[13px] text-[#9eb3a2] leading-relaxed whitespace-pre-line">
            {PORTFOLIO_PITCH_EN}
          </p>
        </div>

        <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#1c2e22] pb-2">
            <h2 className="text-sm font-semibold text-[#d8e6da]">
              ଓଡ଼ିଆ ସାରାଂଶ (ଇଣ୍ଟରଭ୍ୟୁରେ ନିଜ କାମ ବୁଝାଇବା ପାଇଁ)
            </h2>
            <button
              type="button"
              onClick={() =>
                void copyText(PORTFOLIO_PITCH_OR, () => {
                  setCopiedOr(true);
                  window.setTimeout(() => setCopiedOr(false), 2000);
                })
              }
              className="h-7 px-2.5 inline-flex items-center gap-1.5 bg-[#18281e] border border-[#3d5444] hover:border-[#00ffcc] text-[#d8e6da] hover:text-[#00ffcc] rounded-sm text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedOr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedOr ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="text-xs sm:text-[13px] text-[#9eb3a2] leading-relaxed">
            {PORTFOLIO_PITCH_OR}
          </p>
        </div>
      </section>
    </div>
  );
}
