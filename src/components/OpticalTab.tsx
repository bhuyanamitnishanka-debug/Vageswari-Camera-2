import { useState } from 'react';
import { Minus, Plus, RotateCcw, Crosshair } from 'lucide-react';

interface OpticalTabProps {
  lensOffsetMm: number;
  onChangeLensOffset: (val: number) => void;
}

const APERTURE_STOPS = [
  { label: 'f/2.8', halfOpen: 58 },
  { label: 'f/4', halfOpen: 44 },
  { label: 'f/5.6', halfOpen: 32 },
  { label: 'f/8', halfOpen: 22 },
] as const;

export default function OpticalTab({ lensOffsetMm, onChangeLensOffset }: OpticalTabProps) {
  const [apertureIdx, setApertureIdx] = useState(1);
  const aperture = APERTURE_STOPS[apertureIdx];

  // Coordinate mapping (viewBox 0 0 920 440)
  // Scale: 1 mm ≈ 5.6 px
  const axisY = 220;
  const focalLengthMm = 50.0;
  const sensorX = 720;
  // Nominal lens X when offset = 0 mm -> exactly 50 mm in front of sensor
  const pxPerMm = 5.6;
  const nominalLensX = sensorX - focalLengthMm * pxPerMm; // 440
  const lensX = nominalLensX + lensOffsetMm * pxPerMm;
  const focusPointX = lensX + focalLengthMm * pxPerMm; // shifts with lens
  const shutterX = lensX + 54;

  // Blur circle radius on the sensor plane (geometric projection)
  const focusDeltaMm = lensOffsetMm;
  const isInFocus = Math.abs(focusDeltaMm) <= 0.6;
  const rayFractions = [-1, -0.58, -0.25, 0.25, 0.58, 1];

  const blurRadiusPx = Math.abs(
    (aperture.halfOpen * (sensorX - focusPointX)) / (focalLengthMm * pxPerMm)
  );
  const blurSpotMm = (blurRadiusPx / pxPerMm) * 2;

  const focusStatusLabel = isInFocus
    ? 'Sharp Focus Lock (Infinity)'
    : focusDeltaMm > 0
      ? 'Front-Focus (Beyond Sensor)'
      : 'Back-Focus (Ahead of Sensor)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Main CAD Cross-Section Stage */}
      <section className="lg:col-span-8 xl:col-span-9 bg-[#040a06] border border-[#3d5444] rounded-sm flex flex-col overflow-hidden">
        {/* Stage Sub-Header */}
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">VC-2026-01</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">Optical Cross-Section · Scale 1:1 · Tol. ±0.02 mm</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#9eb3a2]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#58a6ff] inline-block" />
              <span className="text-[#58a6ff]">BK7 Glass</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#facc15] inline-block" />
              <span className="text-[#facc15]">Light Rays</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#f0883e] inline-block" />
              <span className="text-[#f0883e]">Brass Chamber</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#3fb950] inline-block" />
              <span className="text-[#3fb950]">CMOS Plane</span>
            </span>
          </div>
        </div>

        {/* SVG Viewport */}
        <div className="flex-1 p-4 cad-blueprint-grid flex items-center justify-center overflow-x-auto">
          <svg
            viewBox="0 0 920 440"
            className="w-full h-auto min-w-[680px] max-w-[1040px] cursor-crosshair"
            role="img"
            aria-label="Interactive optical cross-section showing a movable BK7 biconvex lens focusing parallel light rays onto a CMOS image sensor"
          >
            <defs>
              <linearGradient id="bk7-glass-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#58a6ff" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#a8d1ff" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#58a6ff" stopOpacity="0.48" />
              </linearGradient>
              <marker id="opt-ray-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#facc15" />
              </marker>
              <marker id="opt-dim-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#9eb3a2" />
              </marker>
            </defs>

            {/* Outer Sheet Border & Zone Markers */}
            <rect x="8" y="8" width="904" height="424" fill="none" stroke="#1c2e22" strokeWidth="1" />
            <g fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10">
              <text x="18" y="24">OPT-A1</text>
              <text x="850" y="24">REV 1.0</text>
              <text x="18" y="422">UNIT: MM</text>
              <text x="814" y="422">CHAMBER: AR-BLK</text>
            </g>

            {/* Optical Center Axis */}
            <line
              x1="44"
              y1={axisY}
              x2="860"
              y2={axisY}
              stroke="#3d5444"
              strokeWidth="1.2"
              strokeDasharray="10 5 2 5"
            />
            <text x="50" y={axisY - 8} fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
              OPTICAL AXIS
            </text>

            {/* Cast Brass Dark Chamber Body Housing */}
            <g>
              {/* Top Wall (3.5mm thick) */}
              <path
                d="M 330 88 L 764 88 L 764 110 L 330 110 Z"
                fill="#2d1b0d"
                stroke="#f0883e"
                strokeWidth="1.5"
              />
              {/* Bottom Wall (3.5mm thick) */}
              <path
                d="M 330 330 L 764 330 L 764 352 L 330 352 Z"
                fill="#2d1b0d"
                stroke="#f0883e"
                strokeWidth="1.5"
              />
              {/* Rear Plate */}
              <rect x="764" y="88" width="18" height="264" fill="#18281e" stroke="#f0883e" strokeWidth="1.5" />

              {/* Anti-Reflective Interior Baffle Ribs */}
              {[520, 560, 600, 640, 680].map((bx) => (
                <g key={bx}>
                  <line x1={bx} y1="110" x2={bx} y2="122" stroke="#f0883e" strokeWidth="2" />
                  <line x1={bx} y1="318" x2={bx} y2="330" stroke="#f0883e" strokeWidth="2" />
                </g>
              ))}
              <text x="600" y="136" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
                MATTE BLACK AR BAFFLES
              </text>
              <text x="600" y="79" textAnchor="middle" fill="#f0883e" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                C36000 BRASS DARK CHAMBER (3.5 MM WALL)
              </text>
            </g>

            {/* Helical Focus Rail Guide under Lens */}
            <rect x="352" y="314" width="176" height="10" fill="#101d15" stroke="#58a6ff" strokeWidth="1" strokeDasharray="3 2" />
            <text x="440" y="370" textAnchor="middle" fill="#58a6ff" fontFamily="'Space Mono', monospace" fontSize="9">
              HELICAL TRAVEL: ±12.0 MM
            </text>

            {/* Parallel Incident Rays (Left -> Lens) */}
            <g>
              {rayFractions.map((frac, i) => {
                const ry = axisY + frac * aperture.halfOpen;
                // Compute slope after lens to reach focusPointX, axisY
                const dxToFocus = focusPointX - lensX;
                const slope = (axisY - ry) / dxToFocus;
                // Extend ray past sensor slightly if defocused, or terminate at sensorX
                const targetX = sensorX;
                const yAtSensor = ry + slope * (targetX - lensX);
                const yPastFocus = focusPointX < sensorX ? yAtSensor : axisY + (ry - axisY) * ((sensorX - focusPointX) / (lensX - focusPointX));

                return (
                  <g key={i}>
                    {/* Incoming parallel ray */}
                    <line
                      x1="60"
                      y1={ry}
                      x2={lensX - 10}
                      y2={ry}
                      stroke="#facc15"
                      strokeWidth="1.5"
                      markerMid="url(#opt-ray-arrow)"
                    />
                    <line x1="60" y1={ry} x2="180" y2={ry} stroke="#facc15" strokeWidth="1.5" markerEnd="url(#opt-ray-arrow)" />
                    {/* Refracted segment inside chamber */}
                    <line
                      x1={lensX}
                      y1={ry}
                      x2={targetX}
                      y2={focusPointX < sensorX ? yAtSensor : yPastFocus}
                      stroke={isInFocus ? '#facc15' : '#ff4d4f'}
                      strokeOpacity={isInFocus ? 0.95 : 0.78}
                      strokeWidth="1.5"
                    />
                    {/* Dashed continuation to true focal point when front-focused */}
                    {focusPointX > sensorX && (
                      <line
                        x1={sensorX}
                        y1={yPastFocus}
                        x2={Math.min(focusPointX, 865)}
                        y2={axisY + slope * (Math.min(focusPointX, 865) - lensX)}
                        stroke="#ff4d4f"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* Movable Biconvex BK7 Lens + Brass Barrel Collar */}
            <g transform={`translate(${lensX}, ${axisY})`}>
              {/* Outer Barrel Collar */}
              <rect x="-18" y="-108" width="36" height="22" fill="#2d1b0d" stroke="#f0883e" strokeWidth="1.5" />
              <rect x="-18" y="86" width="36" height="22" fill="#2d1b0d" stroke="#f0883e" strokeWidth="1.5" />
              {/* Lens Element */}
              <path
                d="M 0 -86 Q 28 0 0 86 Q -28 0 0 -86 Z"
                fill="url(#bk7-glass-grad)"
                stroke="#58a6ff"
                strokeWidth="2.2"
              />
              {/* Principal Plane Tick */}
              <line x1="0" y1="-96" x2="0" y2="96" stroke="#58a6ff" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.65" />
              <text x="0" y="-118" textAnchor="middle" fill="#58a6ff" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                [1] BK7 LENS
              </text>
              <text x="0" y="-105" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                f = 50.0mm
              </text>
            </g>

            {/* Iris Diaphragm / Shutter Blades */}
            <g transform={`translate(${shutterX}, ${axisY})`}>
              <rect x="-4" y="-102" width="8" height={102 - aperture.halfOpen - 6} fill="#3a1214" stroke="#ff4d4f" strokeWidth="1.3" />
              <rect x="-4" y={aperture.halfOpen + 6} width="8" height={102 - aperture.halfOpen - 6} fill="#3a1214" stroke="#ff4d4f" strokeWidth="1.3" />
              <text x="0" y="-108" textAnchor="middle" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">
                [2] {aperture.label}
              </text>
            </g>

            {/* Focal Point Crosshair */}
            <g transform={`translate(${Math.min(focusPointX, 855)}, ${axisY})`}>
              <line x1="0" y1="-16" x2="0" y2="16" stroke={isInFocus ? '#3fb950' : '#ff4d4f'} strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4" fill={isInFocus ? '#3fb950' : '#ff4d4f'} />
              <text x="0" y="34" textAnchor="middle" fill={isInFocus ? '#3fb950' : '#ff4d4f'} fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">
                F
              </text>
            </g>

            {/* CMOS Sensor Plane */}
            <g transform={`translate(${sensorX}, ${axisY})`}>
              {/* Sensor Die & PCB Substrate */}
              <rect x="0" y="-76" width="12" height="152" fill="#0b2412" stroke="#3fb950" strokeWidth="2" />
              <rect x="12" y="-92" width="10" height="184" fill="#101d15" stroke="#3fb950" strokeWidth="1.2" />
              {/* Active Blur Spot Indicator on Sensor */}
              <line
                x1="-2"
                y1={-Math.max(4, Math.min(68, blurRadiusPx))}
                x2="-2"
                y2={Math.max(4, Math.min(68, blurRadiusPx))}
                stroke={isInFocus ? '#3fb950' : '#ff4d4f'}
                strokeWidth="4"
              />
              <text x="6" y="-104" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                [4] CMOS
              </text>
              <text x="6" y="114" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9">
                SENSOR PLANE
              </text>
            </g>

            {/* Live Distance Dimension Line (Lens -> Sensor) */}
            <g>
              <line x1={lensX} y1="392" x2={sensorX} y2="392" stroke="#9eb3a2" strokeWidth="1.2" markerStart="url(#opt-dim-arrow)" markerEnd="url(#opt-dim-arrow)" />
              <line x1={lensX} y1="320" x2={lensX} y2="398" stroke="#3d5444" strokeWidth="1" strokeDasharray="3 3" />
              <line x1={sensorX} y1="320" x2={sensorX} y2="398" stroke="#3d5444" strokeWidth="1" strokeDasharray="3 3" />
              <rect x={(lensX + sensorX) / 2 - 74} y="381" width="148" height="20" fill="#040a06" stroke="#3d5444" strokeWidth="1" />
              <text x={(lensX + sensorX) / 2} y="395" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                d = {(focalLengthMm - lensOffsetMm).toFixed(2)} mm
              </text>
            </g>

            {/* Incoming collimated beam label */}
            <text x="72" y={axisY - aperture.halfOpen - 12} fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="9">
              COLLIMATED PARALLEL RAYS (∞)
            </text>
          </svg>
        </div>

        {/* Bottom Interactive Lens Slider Control Bar */}
        <div className="border-t border-[#1c2e22] bg-[#0b1610] px-4 py-3.5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="lens-slider" className="text-xs font-medium text-[#d8e6da]">
                Biconvex Lens Position Offset
              </label>
              <span className="font-mono text-xs tabular-nums text-[#58a6ff]">
                {lensOffsetMm >= 0 ? `+${lensOffsetMm.toFixed(1)}` : lensOffsetMm.toFixed(1)} mm
              </span>
            </div>
            <input
              id="lens-slider"
              type="range"
              min={-12}
              max={12}
              step={0.5}
              value={lensOffsetMm}
              onChange={(e) => onChangeLensOffset(parseFloat(e.target.value))}
              className="cad-slider w-full"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeLensOffset(Math.max(-12, +(lensOffsetMm - 0.5).toFixed(1)))}
              aria-label="Step lens backward"
              className="h-9 w-9 inline-flex items-center justify-center bg-[#101d15] border border-[#3d5444] rounded-sm text-[#d8e6da] hover:border-[#00ffcc] hover:text-[#00ffcc] transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeLensOffset(Math.min(12, +(lensOffsetMm + 0.5).toFixed(1)))}
              aria-label="Step lens forward"
              className="h-9 w-9 inline-flex items-center justify-center bg-[#101d15] border border-[#3d5444] rounded-sm text-[#d8e6da] hover:border-[#00ffcc] hover:text-[#00ffcc] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeLensOffset(0)}
              className="h-9 px-3 inline-flex items-center gap-1.5 bg-[#18281e] border border-[#00ffcc] rounded-sm text-xs font-medium text-[#00ffcc] hover:bg-[#00ffcc] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Focus Lock</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLensOffset(-6)}
              className="h-9 px-3 inline-flex items-center gap-1.5 bg-[#101d15] border border-[#3d5444] rounded-sm text-xs font-medium text-[#9eb3a2] hover:text-[#d8e6da] hover:border-[#9eb3a2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Defocus</span>
            </button>
          </div>
        </div>
      </section>

      {/* Right Optical Engineering Specification Panel */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-5">
        <div className="border-b border-[#1c2e22] pb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#d8e6da]">Optical Telemetry</h2>
          <span className="font-mono text-xs text-[#58a6ff]">VC-2026-01</span>
        </div>

        {/* Focus State Summary */}
        <div className="border border-[#1c2e22] bg-[#101d15] rounded-sm p-3.5 flex flex-col gap-1.5">
          <span className="text-xs text-[#9eb3a2]">Focal Plane Status</span>
          <div className={`text-sm font-semibold ${isInFocus ? 'text-[#3fb950]' : 'text-[#ff4d4f]'}`}>
            {focusStatusLabel}
          </div>
          <div className="font-mono text-xs tabular-nums text-[#9eb3a2] pt-1 flex items-center justify-between">
            <span>Blur Circle</span>
            <span className={isInFocus ? 'text-[#3fb950]' : 'text-[#ff4d4f]'}>
              {isInFocus ? '0.02 mm (Diffraction)' : `${blurSpotMm.toFixed(2)} mm`}
            </span>
          </div>
        </div>

        {/* Aperture Selector */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#9eb3a2]">Iris Diaphragm Opening</span>
          <div className="grid grid-cols-4 gap-1.5">
            {APERTURE_STOPS.map((stop, idx) => (
              <button
                key={stop.label}
                type="button"
                onClick={() => setApertureIdx(idx)}
                className={`py-2 text-xs font-mono rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                  apertureIdx === idx
                    ? 'bg-[#18281e] border-[#58a6ff] text-[#58a6ff] font-bold'
                    : 'bg-[#101d15] border-[#1c2e22] text-[#9eb3a2] hover:border-[#3d5444] hover:text-[#d8e6da]'
                }`}
              >
                {stop.label}
              </button>
            ))}
          </div>
        </div>

        {/* Key Measurements */}
        <div className="flex flex-col gap-2 font-mono text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Glass Substrate</span>
            <span className="text-[#58a6ff]">BK7 Crown</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Focal Length (f)</span>
            <span className="text-[#d8e6da] tabular-nums">50.00 mm</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Flange Distance</span>
            <span className="text-[#d8e6da] tabular-nums">{(focalLengthMm - lensOffsetMm).toFixed(2)} mm</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Refractive Index</span>
            <span className="text-[#d8e6da] tabular-nums">n_d = 1.5168</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">AR Coating</span>
            <span className="text-[#d8e6da]">MgF₂ 550 nm</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#9eb3a2]">Mating Tolerance</span>
            <span className="text-[#3fb950] tabular-nums">± 0.02 mm</span>
          </div>
        </div>

        <div className="mt-auto border border-[#1c2e22] bg-[#101d15] rounded-sm p-3.5 text-xs text-[#9eb3a2] leading-relaxed">
          <span className="text-[#d8e6da] font-medium block mb-1">Dark Chamber Spec</span>
          Interior baffles machined into the C36000 Brass shell receive matte-black anti-reflective coating to suppress stray reflections across the CMOS active pixel die.
        </div>
      </aside>
    </div>
  );
}
