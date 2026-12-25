import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { SheetId, TRACE_SHEETS } from '../data/engineeringData';

interface TraceModalProps {
  isOpen: boolean;
  activeSheet: SheetId;
  onSelectSheet: (sheetId: SheetId) => void;
  onClose: () => void;
}

function renderSheetGuides(sheetId: SheetId) {
  switch (sheetId) {
    case 'VC-2026-01':
      return (
        <g stroke="#b8b8b8" fill="#777777" fontFamily="monospace">
          {/* Optical axis */}
          <line x1="55" y1="305" x2="715" y2="305" strokeDasharray="10,5,2,5" strokeWidth="1.5" />
          {/* Parallel rays */}
          <line x1="65" y1="220" x2="310" y2="220" strokeDasharray="5,4" strokeWidth="1.2" />
          <line x1="65" y1="390" x2="310" y2="390" strokeDasharray="5,4" strokeWidth="1.2" />
          <line x1="310" y1="220" x2="590" y2="305" strokeDasharray="5,4" strokeWidth="1.2" />
          <line x1="310" y1="390" x2="590" y2="305" strokeDasharray="5,4" strokeWidth="1.2" />
          {/* Biconvex lens guide */}
          <path d="M 310 190 Q 345 305 310 420 Q 275 305 310 190 Z" fill="none" strokeWidth="1.6" strokeDasharray="6,4" />
          <text x="262" y="176" fontSize="13" stroke="none">[1] BICONVEX LENS (f=50mm)</text>
          {/* Chamber walls */}
          <rect x="255" y="145" width="380" height="320" fill="none" strokeWidth="1.3" strokeDasharray="6,6" />
          <text x="380" y="135" fontSize="12" stroke="none">DARK CHAMBER (3.5mm WALL)</text>
          {/* Sensor plane */}
          <rect x="590" y="210" width="18" height="190" fill="none" strokeWidth="1.6" strokeDasharray="5,4" />
          <text x="550" y="425" fontSize="13" stroke="none">[4] CMOS SENSOR</text>
        </g>
      );
    case 'VC-2026-02':
      return (
        <g stroke="#b8b8b8" fill="#777777" fontFamily="monospace">
          {/* Pouring cup & sprue */}
          <path d="M 335 110 L 435 110 L 405 165 L 405 230 L 365 230 L 365 165 Z" fill="none" strokeWidth="1.5" strokeDasharray="6,4" />
          <text x="450" y="140" fontSize="13" stroke="none">POURING SPRUE (1050°C)</text>
          {/* Ceramic shell outer box */}
          <rect x="175" y="200" width="420" height="235" fill="none" strokeWidth="1.5" strokeDasharray="8,4" />
          <text x="185" y="190" fontSize="12" stroke="none">CERAMIC SHELL MOLD (8mm)</text>
          {/* Chassis wall */}
          <rect x="215" y="230" width="340" height="175" fill="none" strokeWidth="1.6" strokeDasharray="6,5" />
          <rect x="245" y="260" width="280" height="115" fill="none" strokeWidth="1.2" strokeDasharray="4,4" />
          <text x="310" y="322" fontSize="13" stroke="none">HOLLOW CORE CAVITY</text>
          {/* Lens barrel */}
          <rect x="135" y="265" width="80" height="105" fill="none" strokeWidth="1.5" strokeDasharray="6,5" />
          {/* Gas vents */}
          <line x1="230" y1="230" x2="200" y2="145" strokeWidth="1.4" strokeDasharray="5,4" />
          <text x="125" y="135" fontSize="12" stroke="none">GAS VENT #1</text>
          <line x1="540" y1="230" x2="575" y2="145" strokeWidth="1.4" strokeDasharray="5,4" />
          <text x="530" y="135" fontSize="12" stroke="none">RISER &amp; VENT #2</text>
          <text x="315" y="458" fontSize="13" stroke="none">WALL THICKNESS: 3.5MM ±0.05</text>
        </g>
      );
    case 'VC-2026-03':
      return (
        <g stroke="#b8b8b8" fill="#777777" fontFamily="monospace">
          {/* Block 1: AMS1117 */}
          <rect x="75" y="130" width="175" height="135" fill="none" strokeWidth="1.5" strokeDasharray="6,4" />
          <text x="88" y="155" fontSize="12" stroke="none">U1: AMS1117-3.3V</text>
          <text x="88" y="175" fontSize="11" stroke="none">+5V IN → +3.3V OUT</text>
          {/* Block 2: Shutter Opto */}
          <rect x="75" y="315" width="175" height="150" fill="none" strokeWidth="1.5" strokeDasharray="6,4" />
          <text x="88" y="340" fontSize="12" stroke="none">SW1 + PC817 OPTO</text>
          <text x="88" y="360" fontSize="11" stroke="none">10kΩ PULL-UP</text>
          {/* Block 3: CMOS */}
          <rect x="305" y="185" width="150" height="205" fill="none" strokeWidth="1.5" strokeDasharray="6,4" />
          <text x="320" y="210" fontSize="12" stroke="none">OV5640 CMOS</text>
          <text x="320" y="230" fontSize="11" stroke="none">XCLK / SDA / SCL</text>
          <text x="320" y="365" fontSize="11" stroke="none">D0–D7 DATA BUS</text>
          {/* Block 4: ISP & Micro-SD */}
          <rect x="520" y="145" width="175" height="295" fill="none" strokeWidth="1.5" strokeDasharray="6,4" />
          <text x="536" y="170" fontSize="12" stroke="none">ISP &amp; MICRO-SD</text>
          <text x="536" y="360" fontSize="11" stroke="none">SDIO 4-BIT SLOT</text>
          {/* Trace guide lines */}
          <line x1="250" y1="190" x2="305" y2="215" strokeWidth="1.2" strokeDasharray="4,4" />
          <line x1="455" y1="295" x2="520" y2="295" strokeWidth="1.5" strokeDasharray="4,4" />
          <line x1="250" y1="400" x2="520" y2="400" strokeWidth="1.2" strokeDasharray="4,4" />
        </g>
      );
    case 'VC-2026-04':
      return (
        <g stroke="#b8b8b8" fill="#777777" fontFamily="monospace">
          <rect x="75" y="220" width="90" height="160" fill="none" strokeWidth="1.5" strokeDasharray="6,6" />
          <text x="86" y="210" fontSize="13" stroke="none">[1] LENS</text>
          <text x="180" y="305" fontSize="18" stroke="none">---&gt;</text>

          <rect x="235" y="220" width="90" height="160" fill="none" strokeWidth="1.5" strokeDasharray="6,6" />
          <text x="242" y="210" fontSize="13" stroke="none">[2] SHUTTER</text>
          <text x="340" y="305" fontSize="18" stroke="none">---&gt;</text>

          <rect x="395" y="190" width="160" height="220" fill="none" strokeWidth="1.5" strokeDasharray="6,6" />
          <text x="410" y="180" fontSize="13" stroke="none">[3] MAIN CHASSIS</text>
          <text x="570" y="305" fontSize="18" stroke="none">---&gt;</text>

          <rect x="625" y="210" width="80" height="180" fill="none" strokeWidth="1.5" strokeDasharray="6,6" />
          <text x="615" y="200" fontSize="13" stroke="none">[4] PCB+[5]</text>
        </g>
      );
    case 'VC-2026-05':
      return (
        <g stroke="#b8b8b8" fill="#777777" fontFamily="monospace">
          {/* Isometric Camera Envelope Guide */}
          <polygon points="180,210 490,155 595,215 285,270" fill="none" strokeWidth="1.4" strokeDasharray="6,5" />
          <polygon points="180,210 285,270 285,435 180,375" fill="none" strokeWidth="1.4" strokeDasharray="6,5" />
          <polygon points="285,270 595,215 595,380 285,435" fill="none" strokeWidth="1.4" strokeDasharray="6,5" />
          <ellipse cx="435" cy="315" rx="68" ry="68" fill="none" strokeWidth="1.5" strokeDasharray="6,5" />
          <text x="275" y="135" fontSize="13" stroke="none">ISOMETRIC ASSEMBLED VIEW</text>
          <text x="330" y="472" fontSize="12" stroke="none">VERIFY: WIDTH / HEIGHT / DEPTH / M2 TORQUE</text>
          {/* QC Signoff Box Guide */}
          <rect x="85" y="485" width="600" height="32" fill="none" strokeWidth="1.2" strokeDasharray="4,4" />
          <text x="100" y="505" fontSize="11" stroke="none">[ ] QC-01 METAL   [ ] QC-02 FOCUS   [ ] QC-03 3.3V   [ ] QC-04 LIGHT-SEAL</text>
        </g>
      );
  }
}

export default function TraceModal({
  isOpen,
  activeSheet,
  onSelectSheet,
  onClose,
}: TraceModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sheet = TRACE_SHEETS.find((s) => s.id === activeSheet) ?? TRACE_SHEETS[3];

  return (
    <div
      id="trace-print-area"
      className="fixed inset-0 z-50 bg-white text-black flex flex-col p-3 sm:p-4 overflow-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Full-Screen Trace and Print Frame"
    >
      {/* Toolbar (hidden during print) */}
      <div
        id="trace-print-toolbar"
        className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-2 border-b border-neutral-300"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {TRACE_SHEETS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSheet(s.id)}
              className={`px-2.5 py-1.5 text-xs font-mono border rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSheet === s.id
                  ? 'bg-black text-white border-black font-bold'
                  : 'bg-neutral-100 text-neutral-800 border-neutral-300 hover:bg-neutral-200'
              }`}
            >
              {s.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden xl:inline text-xs font-mono text-neutral-600 mr-2">
            Place drawing-book page on screen (100% brightness) or print
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-8 px-3 inline-flex items-center gap-1.5 bg-[#0969da] text-white text-xs font-medium rounded-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Sheet</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3 inline-flex items-center gap-1.5 bg-[#cf222e] text-white text-xs font-medium rounded-sm hover:brightness-95 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* High-Contrast Printable SVG Template */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <svg
          viewBox="0 0 1000 650"
          className="w-full h-full max-h-[calc(100vh-84px)] border-2 border-black bg-white"
          role="img"
          aria-label={`Printable trace frame for ${sheet.id}: ${sheet.title}`}
        >
          {/* 4 Corner Registration Crosshairs (+) */}
          <text x="12" y="28" fill="#000" fontSize="22" fontWeight="700" fontFamily="monospace">+</text>
          <text x="972" y="28" fill="#000" fontSize="22" fontWeight="700" fontFamily="monospace">+</text>
          <text x="12" y="638" fill="#000" fontSize="22" fontWeight="700" fontFamily="monospace">+</text>
          <text x="972" y="638" fill="#000" fontSize="22" fontWeight="700" fontFamily="monospace">+</text>

          {/* Zone 1: Top Header Bar */}
          <rect x="35" y="20" width="930" height="55" fill="none" stroke="#000" strokeWidth="2" />
          <text x="50" y="52" fill="#000" fontSize="15" fontWeight="700" fontFamily="monospace">
            PROJECT: VAGESWARI-CAMERA   |   DEPT: {sheet.deptName}   |   DWG: {sheet.id}
          </text>

          {/* Zone 2: Main Left Sketch Area (75%) */}
          <rect x="35" y="75" width="700" height="460" fill="none" stroke="#000" strokeWidth="2" />
          <text x="50" y="98" fill="#555" fontSize="11" fontWeight="700" fontFamily="monospace">
            {sheet.title}
          </text>
          {renderSheetGuides(sheet.id)}

          {/* Zone 3: Right Color Pencil Key (25%) */}
          <rect x="735" y="75" width="230" height="460" fill="none" stroke="#000" strokeWidth="2" />
          <text x="755" y="110" fill="#000" fontSize="15" fontWeight="700" fontFamily="monospace">
            COLOR PENCIL KEY
          </text>
          <line x1="735" y1="125" x2="965" y2="125" stroke="#000" strokeWidth="1.5" />
          <g fontSize="13.5" fontFamily="monospace" fill="#000">
            <text x="755" y="162">[BLUE]   OPTICAL / LENS</text>
            <text x="755" y="202">[YELLOW] LIGHT / DATA</text>
            <text x="755" y="242">[ORANGE] METAL CASTING</text>
            <text x="755" y="282">[GREEN]  SENSOR / PCB</text>
            <text x="755" y="322">[RED]    POWER / HEAT</text>
          </g>
          <line x1="735" y1="352" x2="965" y2="352" stroke="#000" strokeWidth="1.5" />
          <g fontSize="13" fontFamily="monospace" fill="#000">
            <text x="755" y="388" fontWeight="700">TOLERANCE: ± 0.05 MM</text>
            <text x="755" y="420">SCALE: 1 : 1</text>
            <text x="755" y="452">DATE: ____ / ____ / 2026</text>
            <text x="755" y="484">REV: 3.0</text>
          </g>

          {/* Zone 4: Bottom 3-Step Strip */}
          <rect x="35" y="535" width="930" height="85" fill="none" stroke="#000" strokeWidth="2" />
          <line x1="345" y1="535" x2="345" y2="620" stroke="#000" strokeWidth="1.5" />
          <line x1="655" y1="535" x2="655" y2="620" stroke="#000" strokeWidth="1.5" />
          <g fontSize="12" fontFamily="monospace" fill="#000">
            <text x="50" y="562" fontWeight="700">STEP 1:</text>
            <text x="50" y="588" fill="#555">{sheet.steps[0]}</text>
            <text x="360" y="562" fontWeight="700">STEP 2:</text>
            <text x="360" y="588" fill="#555">{sheet.steps[1]}</text>
            <text x="670" y="562" fontWeight="700">STEP 3:</text>
            <text x="670" y="588" fill="#555">{sheet.steps[2]}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
