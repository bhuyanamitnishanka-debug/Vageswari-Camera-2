import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Film, ArrowRight } from 'lucide-react';
import { ASSEMBLY_PARTS, REFERENCE_VIDEO_PATH } from '../data/engineeringData';

interface AssemblyTabProps {
  progress: number;
  onChangeProgress: (val: number) => void;
}

export default function AssemblyTab({ progress, onChangeProgress }: AssemblyTabProps) {
  const [selectedPart, setSelectedPart] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState(false);

  // Smoothly animate slider when Play is active
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();
    const direction = progress >= 100 ? -1 : 1;
    let current = progress;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      current += direction * dt * 42;
      if (current >= 100) {
        onChangeProgress(100);
        setIsPlaying(false);
        return;
      }
      if (current <= 0) {
        onChangeProgress(0);
        setIsPlaying(false);
        return;
      }
      onChangeProgress(Math.round(current * 10) / 10);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]); // eslint-disable-line react-hooks/exhaustive-deps

  const t = progress / 100; // 0 = exploded, 1 = assembled
  // Horizontal offsets bringing all 5 parts into coaxial locked assembly centered around x=460
  const lensShiftX = 248 * t;
  const shutterShiftX = 148 * t;
  const chassisShiftX = 0;
  const pcbShiftX = -152 * t;
  const rearPlateShiftX = -246 * t;

  const activePartMeta = ASSEMBLY_PARTS.find((p) => p.index === selectedPart) ?? ASSEMBLY_PARTS[2];
  const arrowOpacity = Math.max(0, 1 - t * 1.35);

  const stageLabel =
    progress < 15
      ? 'Step 1 — Exploded Callouts'
      : progress < 85
        ? 'Step 2 — Guided Integration'
        : 'Step 3 — Assembled Lock';

  return (
    <div className="flex flex-col gap-5">
      {/* Main Interactive Exploded-to-Assembled Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-8 xl:col-span-9 bg-[#040a06] border border-[#3d5444] rounded-sm flex flex-col overflow-hidden">
          <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="font-bold text-[#d8e6da]">VC-2026-04</span>
              <span className="text-[#3d5444]">/</span>
              <span className="text-[#9eb3a2]">Exploded-to-Assembled Integration · {stageLabel}</span>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#00ffcc]">
              {Math.round(progress)}% Assembled
            </span>
          </div>

          <div className="flex-1 p-4 cad-blueprint-grid flex items-center justify-center overflow-x-auto">
            <svg
              viewBox="0 0 920 400"
              className="w-full h-auto min-w-[700px] max-w-[1040px]"
              role="img"
              aria-label="Interactive exploded-to-assembled mechanical diagram of the Vageswari-Camera parts 1 through 5"
            >
              <defs>
                <marker id="asm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#facc15" />
                </marker>
                <linearGradient id="asm-brass" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6e3a16" />
                  <stop offset="50%" stopColor="#3c1e0a" />
                  <stop offset="100%" stopColor="#261206" />
                </linearGradient>
              </defs>

              <rect x="8" y="8" width="904" height="384" fill="none" stroke="#1c2e22" strokeWidth="1" />
              <line x1="36" y1="204" x2="884" y2="204" stroke="#3d5444" strokeWidth="1" strokeDasharray="8 5 2 5" />
              <text x="20" y="25" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10">
                ASSY-A1 · LEFT-TO-RIGHT FLOW [1] → [5]
              </text>
              <text x="748" y="25" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10">
                {progress >= 98 ? 'LOCKED (1.2 Nm)' : 'SLIDE TO ASSEMBLE'}
              </text>

              {/* Dashed Assembly Guide Arrows (fade smoothly as parts lock together) */}
              <g opacity={arrowOpacity}>
                <line x1="176" y1="204" x2="226" y2="204" stroke="#facc15" strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#asm-arrow)" />
                <line x1="316" y1="204" x2="366" y2="204" stroke="#facc15" strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#asm-arrow)" />
                <line x1="628" y1="204" x2="564" y2="204" stroke="#facc15" strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#asm-arrow)" />
                <line x1="762" y1="204" x2="714" y2="204" stroke="#facc15" strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#asm-arrow)" />
              </g>

              {/* [3] Main Cast Brass Chassis (Anchor at Center x=375..555) */}
              <g
                transform={`translate(${chassisShiftX}, 0)`}
                onClick={() => setSelectedPart(3)}
                className="cursor-pointer"
              >
                {/* Top Shutter Button & Viewfinder Hump */}
                <rect x="405" y="102" width="120" height="22" rx="2" fill="#2d1b0d" stroke={selectedPart === 3 ? '#00ffcc' : '#f0883e'} strokeWidth={selectedPart === 3 ? 2.4 : 1.8} />
                <rect x="424" y="92" width="24" height="10" rx="1" fill="#18281e" stroke="#f0883e" strokeWidth="1.4" />
                <rect x="492" y="94" width="20" height="8" rx="1" fill="#3a1214" stroke="#ff4d4f" strokeWidth="1.4" />
                {/* Main Cast Body */}
                <rect x="375" y="124" width="180" height="160" rx="4" fill="url(#asm-brass)" stroke={selectedPart === 3 ? '#00ffcc' : '#f0883e'} strokeWidth={selectedPart === 3 ? 2.6 : 2} />
                {/* Lens Mount Flange */}
                <rect x="361" y="148" width="14" height="112" rx="2" fill="#18281e" stroke="#f0883e" strokeWidth="1.6" />
                {/* Hollow Chamber Window */}
                <rect x="396" y="148" width="138" height="112" fill="#050d08" stroke="#3d5444" strokeWidth="1.2" strokeDasharray="3 3" />
                {/* Brass Grip Knurling Ticks */}
                <g stroke="#f0883e" strokeOpacity="0.45" strokeWidth="1">
                  <line x1="408" y1="268" x2="408" y2="278" />
                  <line x1="420" y1="268" x2="420" y2="278" />
                  <line x1="432" y1="268" x2="432" y2="278" />
                  <line x1="498" y1="268" x2="498" y2="278" />
                  <line x1="510" y1="268" x2="510" y2="278" />
                  <line x1="522" y1="268" x2="522" y2="278" />
                </g>
                <text x="465" y="199" textAnchor="middle" fill="#f0883e" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                  C36000
                </text>
                <text x="465" y="215" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8.5">
                  3.5mm WALL
                </text>

                {/* Callout [3] */}
                <g opacity={Math.max(0.25, 1 - t * 0.7)}>
                  <line x1="465" y1="306" x2="465" y2="338" stroke="#f0883e" strokeWidth="1" />
                  <rect x="405" y="338" width="120" height="32" rx="2" fill="#0b1610" stroke="#f0883e" strokeWidth="1" />
                  <text x="465" y="352" textAnchor="middle" fill="#f0883e" fontFamily="'Space Mono', monospace" fontSize="9.5" fontWeight="700">
                    [3] CHASSIS
                  </text>
                  <text x="465" y="364" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    LOST-WAX BRASS
                  </text>
                </g>
              </g>

              {/* [2] Iris Diaphragm & Shutter Unit */}
              <g
                transform={`translate(${shutterShiftX}, 0)`}
                onClick={() => setSelectedPart(2)}
                className="cursor-pointer"
              >
                <rect x="242" y="144" width="60" height="120" rx="3" fill="#240e10" stroke={selectedPart === 2 ? '#00ffcc' : '#ff4d4f'} strokeWidth={selectedPart === 2 ? 2.4 : 1.8} />
                {/* Stylized Iris Aperture Ring */}
                <circle cx="272" cy="204" r="24" fill="#050d08" stroke="#ff4d4f" strokeWidth="1.8" />
                <polygon points="272,182 288,194 282,216 262,216 256,194" fill="#3a1214" stroke="#ff4d4f" strokeWidth="1" />
                <circle cx="272" cy="204" r="8" fill="#050d08" stroke="#facc15" strokeWidth="1" />
                <text x="272" y="254" textAnchor="middle" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="8">
                  0.15mm
                </text>

                {/* Callout [2] */}
                <g opacity={arrowOpacity}>
                  <line x1="272" y1="140" x2="272" y2="92" stroke="#ff4d4f" strokeWidth="1" />
                  <rect x="218" y="60" width="108" height="32" rx="2" fill="#0b1610" stroke="#ff4d4f" strokeWidth="1" />
                  <text x="272" y="74" textAnchor="middle" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="9.5" fontWeight="700">
                    [2] SHUTTER
                  </text>
                  <text x="272" y="86" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    IRIS + LEAF
                  </text>
                </g>
              </g>

              {/* [1] Biconvex Lens & Front Barrel */}
              <g
                transform={`translate(${lensShiftX}, 0)`}
                onClick={() => setSelectedPart(1)}
                className="cursor-pointer"
              >
                <rect x="96" y="138" width="66" height="132" rx="3" fill="#0d1e2e" stroke={selectedPart === 1 ? '#00ffcc' : '#58a6ff'} strokeWidth={selectedPart === 1 ? 2.4 : 1.8} />
                {/* Curved Glass Element */}
                <path d="M 118 148 Q 146 204 118 260 Q 98 204 118 148 Z" fill="#58a6ff" fillOpacity="0.28" stroke="#58a6ff" strokeWidth="2" />
                {/* Outer Focus Ring Ridges */}
                <line x1="144" y1="142" x2="144" y2="266" stroke="#58a6ff" strokeWidth="1.5" />
                <line x1="152" y1="142" x2="152" y2="266" stroke="#58a6ff" strokeWidth="1.2" strokeDasharray="4 3" />

                {/* Callout [1] */}
                <g opacity={arrowOpacity}>
                  <line x1="129" y1="274" x2="129" y2="338" stroke="#58a6ff" strokeWidth="1" />
                  <rect x="74" y="338" width="110" height="32" rx="2" fill="#0b1610" stroke="#58a6ff" strokeWidth="1" />
                  <text x="129" y="352" textAnchor="middle" fill="#58a6ff" fontFamily="'Space Mono', monospace" fontSize="9.5" fontWeight="700">
                    [1] BK7 LENS
                  </text>
                  <text x="129" y="364" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    f = 50.0mm AR
                  </text>
                </g>
              </g>

              {/* [4] CMOS Sensor & ISP PCB */}
              <g
                transform={`translate(${pcbShiftX}, 0)`}
                onClick={() => setSelectedPart(4)}
                className="cursor-pointer"
              >
                <rect x="636" y="136" width="66" height="136" rx="2" fill="#0e2214" stroke={selectedPart === 4 ? '#00ffcc' : '#3fb950'} strokeWidth={selectedPart === 4 ? 2.4 : 1.8} />
                {/* Sensor Die */}
                <rect x="646" y="168" width="22" height="72" fill="#040a06" stroke="#3fb950" strokeWidth="1.4" />
                {/* ISP Chip */}
                <rect x="676" y="160" width="18" height="34" fill="#0a2620" stroke="#00ffcc" strokeWidth="1.2" />
                <rect x="676" y="206" width="18" height="44" fill="#18281e" stroke="#facc15" strokeWidth="1" />
                <text x="669" y="152" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="8">
                  FR4
                </text>

                {/* Callout [4] */}
                <g opacity={arrowOpacity}>
                  <line x1="669" y1="132" x2="669" y2="92" stroke="#3fb950" strokeWidth="1" />
                  <rect x="614" y="60" width="110" height="32" rx="2" fill="#0b1610" stroke="#3fb950" strokeWidth="1" />
                  <text x="669" y="74" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9.5" fontWeight="700">
                    [4] PCB+CMOS
                  </text>
                  <text x="669" y="86" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    OV5640 / 3.3V
                  </text>
                </g>
              </g>

              {/* [5] Rear Locking Plate & M2 Fasteners */}
              <g
                transform={`translate(${rearPlateShiftX}, 0)`}
                onClick={() => setSelectedPart(5)}
                className="cursor-pointer"
              >
                <rect x="774" y="128" width="34" height="152" rx="3" fill="#101d15" stroke={selectedPart === 5 ? '#00ffcc' : '#00ffcc'} strokeWidth={selectedPart === 5 ? 2.4 : 1.6} />
                {/* 4x M2 Fastener Dots */}
                <circle cx="791" cy="144" r="3" fill="#d8e6da" />
                <circle cx="791" cy="164" r="3" fill="#d8e6da" />
                <circle cx="791" cy="244" r="3" fill="#d8e6da" />
                <circle cx="791" cy="264" r="3" fill="#d8e6da" />
                {/* Viewfinder Eyepiece */}
                <rect x="808" y="178" width="12" height="52" rx="1" fill="#18281e" stroke="#00ffcc" strokeWidth="1.2" />

                {/* Callout [5] */}
                <g opacity={arrowOpacity}>
                  <line x1="791" y1="284" x2="791" y2="338" stroke="#00ffcc" strokeWidth="1" />
                  <rect x="734" y="338" width="114" height="32" rx="2" fill="#0b1610" stroke="#00ffcc" strokeWidth="1" />
                  <text x="791" y="352" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="9.5" fontWeight="700">
                    [5] REAR PLATE
                  </text>
                  <text x="791" y="364" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    4× M2 (1.2 Nm)
                  </text>
                </g>
              </g>
            </svg>
          </div>

          {/* Step 3: Interactive Assembly Slider Toolbar */}
          <div className="border-t border-[#1c2e22] bg-[#0b1610] px-4 py-3.5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="assembly-slider" className="font-medium text-[#d8e6da]">
                  Assembly Slider (Exploded → Locked Camera)
                </label>
                <span className="font-mono tabular-nums text-[#00ffcc]">{Math.round(progress)}%</span>
              </div>
              <input
                id="assembly-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={progress}
                onChange={(e) => {
                  setIsPlaying(false);
                  onChangeProgress(parseFloat(e.target.value));
                }}
                className="cad-slider w-full"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#18281e] border border-[#00ffcc] rounded-sm text-xs font-medium text-[#00ffcc] hover:bg-[#00ffcc] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : progress >= 100 ? 'Explode' : 'Assemble'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  onChangeProgress(0);
                }}
                className="h-9 px-3 inline-flex items-center gap-1.5 bg-[#101d15] border border-[#3d5444] rounded-sm text-xs font-medium text-[#9eb3a2] hover:text-[#d8e6da] hover:border-[#9eb3a2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Part Inspector & Reference Video */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-5">
          {/* Selected Part Detail */}
          <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-4">
            <div className="border-b border-[#1c2e22] pb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#d8e6da]">Part Inspector</h2>
              <span className="font-mono text-xs" style={{ color: activePartMeta.colorHex }}>
                {activePartMeta.code}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-[#d8e6da]">{activePartMeta.name}</h3>
              <p className="font-mono text-xs text-[#9eb3a2]">{activePartMeta.material}</p>
            </div>

            <div className="flex justify-between font-mono text-xs py-2 border-y border-[#1c2e22]">
              <span className="text-[#9eb3a2]">Tolerance / Torque</span>
              <span className="text-[#d8e6da] tabular-nums">{activePartMeta.tolerance}</span>
            </div>

            <p className="text-xs text-[#9eb3a2] leading-relaxed">{activePartMeta.instruction}</p>

            {/* Quick Part Selector */}
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {ASSEMBLY_PARTS.map((p) => (
                <button
                  key={p.index}
                  type="button"
                  onClick={() => setSelectedPart(p.index)}
                  className={`py-1.5 font-mono text-xs rounded-sm border transition-colors cursor-pointer ${
                    selectedPart === p.index
                      ? 'bg-[#18281e] text-[#d8e6da] font-bold'
                      : 'bg-[#101d15] border-[#1c2e22] text-[#9eb3a2] hover:border-[#3d5444]'
                  }`}
                  style={selectedPart === p.index ? { borderColor: p.colorHex, color: p.colorHex } : undefined}
                >
                  {p.code}
                </button>
              ))}
            </div>
          </div>

          {/* Embedded Reference Blueprint Video */}
          <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-4 flex flex-col gap-3 flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-[#d8e6da]">
                <Film className="w-3.5 h-3.5 text-[#00ffcc]" />
                <span>Reference Blueprint Video</span>
              </div>
              <span className="font-mono text-[11px] text-[#9eb3a2]">MP4</span>
            </div>
            <div className="rounded-sm overflow-hidden border border-[#1c2e22] bg-[#040a06]">
              <video
                src={REFERENCE_VIDEO_PATH}
                controls
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full h-auto block aspect-video object-cover"
              >
                Your browser does not support embedded video playback.
              </video>
            </div>
            <p className="text-[11px] text-[#9eb3a2] leading-relaxed">
              Hand-drawn mechanical camera blueprint reference matching the left-to-right [1]→[5] exploded CAD layout.
            </p>
          </div>
        </aside>
      </div>

      {/* Step 1 & Step 2: Explicit 3-Step Sequence Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-2">
          <span className="font-mono text-xs text-[#58a6ff]">Step 1 · Component Callouts</span>
          <h3 className="text-sm font-semibold text-[#d8e6da]">Identify Individual Parts [1]–[5]</h3>
          <p className="text-xs text-[#9eb3a2] leading-relaxed">
            Click any sub-assembly above to inspect material specs before seating: [1] BK7 Lens, [2] Iris Shutter, [3] Cast Brass Chassis, [4] Sensor PCB, and [5] Rear Plate.
          </p>
        </div>

        <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-2">
          <span className="font-mono text-xs text-[#facc15]">Step 2 · Assembly Flow</span>
          <h3 className="text-sm font-semibold text-[#d8e6da]">Follow Straight Dashed Arrows</h3>
          <div className="text-xs text-[#9eb3a2] leading-relaxed flex flex-wrap items-center gap-1.5 font-mono pt-0.5">
            <span className="text-[#58a6ff]">[1]</span>
            <ArrowRight className="w-3 h-3 text-[#facc15]" />
            <span className="text-[#ff4d4f]">[2]</span>
            <ArrowRight className="w-3 h-3 text-[#facc15]" />
            <span className="text-[#f0883e]">[3]</span>
            <ArrowRight className="w-3 h-3 text-[#facc15]" />
            <span className="text-[#3fb950]">[4]</span>
            <ArrowRight className="w-3 h-3 text-[#facc15]" />
            <span className="text-[#00ffcc]">[5]</span>
          </div>
          <p className="text-xs text-[#9eb3a2] leading-relaxed">
            Insert optics and shutter from the front flange; seat the sensor PCB and light-seal rear plate from the back face.
          </p>
        </div>

        <div className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-2">
          <span className="font-mono text-xs text-[#00ffcc]">Step 3 · Mechanical Lock</span>
          <h3 className="text-sm font-semibold text-[#d8e6da]">Slide to Final Assembled Unit</h3>
          <p className="text-xs text-[#9eb3a2] leading-relaxed">
            Drag the slider to 100% or click Assemble to verify coaxial seating, 50.00 mm focal clearance, and cross-torque four M2 screws to 1.2 Nm.
          </p>
        </div>
      </section>
    </div>
  );
}
