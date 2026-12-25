import { useState } from 'react';
import { Flame, Wind, Layers, Wrench } from 'lucide-react';

type FoundryLayer = 'overview' | 'thermal' | 'vents' | 'cnc';
type AlloyId = 'brass' | 'aluminum';

const ALLOYS = {
  brass: {
    name: 'C36000 Free-Machining Brass',
    pourTemp: '1050 °C',
    solidusTemp: '885 °C',
    shrinkage: '1.6%',
    density: '8.49 g/cm³',
    wallSpec: '3.50 mm ±0.05',
  },
  aluminum: {
    name: 'Al-6061 Structural Alloy',
    pourTemp: '720 °C',
    solidusTemp: '582 °C',
    shrinkage: '1.3%',
    density: '2.70 g/cm³',
    wallSpec: '3.50 mm ±0.05',
  },
} as const;

export default function FoundryTab() {
  const [layer, setLayer] = useState<FoundryLayer>('overview');
  const [alloyId, setAlloyId] = useState<AlloyId>('brass');
  const alloy = ALLOYS[alloyId];

  const showThermal = layer === 'overview' || layer === 'thermal';
  const showVents = layer === 'overview' || layer === 'vents';
  const showCnc = layer === 'overview' || layer === 'cnc';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Main Mold Cross-Section Stage */}
      <section className="lg:col-span-8 xl:col-span-9 bg-[#040a06] border border-[#3d5444] rounded-sm flex flex-col overflow-hidden">
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">VC-2026-02</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">Lost-Wax Ceramic Shell Mold · Wall 3.5 mm</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#ff4d4f]">
              <span className="w-3 h-0.5 bg-[#ff4d4f] inline-block" />
              <span>{alloy.pourTemp} Pour</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#f0883e]">
              <span className="w-3 h-0.5 bg-[#f0883e] inline-block" />
              <span>Cast Metal</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#58a6ff]">
              <span className="w-3 h-0.5 bg-[#58a6ff] inline-block" />
              <span>Ceramic Shell</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#00ffcc]">
              <span className="w-3 h-0.5 bg-[#00ffcc] inline-block" />
              <span>Gas Vents</span>
            </span>
          </div>
        </div>

        <div className="flex-1 p-4 cad-blueprint-grid flex items-center justify-center overflow-x-auto">
          <svg
            viewBox="0 0 920 460"
            className="w-full h-auto min-w-[680px] max-w-[1040px]"
            role="img"
            aria-label="Lost-wax ceramic shell mold cross-section showing pouring sprue, gas vents, riser, and 3.5mm camera chassis walls"
          >
            <defs>
              <pattern id="ceramic-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="10" stroke="#58a6ff" strokeOpacity="0.32" strokeWidth="1.4" />
              </pattern>
              <linearGradient id="molten-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff4d4f" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#f0883e" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#facc15" stopOpacity="0.65" />
              </linearGradient>
              <marker id="fnd-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#00ffcc" />
              </marker>
              <marker id="fnd-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#facc15" />
              </marker>
            </defs>

            {/* Outer Blueprint Border */}
            <rect x="8" y="8" width="904" height="444" fill="none" stroke="#1c2e22" strokeWidth="1" />
            <g fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10">
              <text x="18" y="24">FND-A1</text>
              <text x="808" y="24">SHELL: 8.0 MM</text>
              <text x="18" y="440">PROCESS: INVESTMENT CASTING</text>
              <text x="774" y="440">ALLOY: {alloyId === 'brass' ? 'C36000' : 'AL-6061'}</text>
            </g>

            {/* Refractory Investment Flask Bed */}
            <rect x="130" y="138" width="660" height="278" rx="3" fill="#0b1610" stroke="#3d5444" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x="144" y="404" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
              REFRACTORY FLASK / INSULATED BACKING SAND
            </text>

            {/* Ceramic Shell Outer Mold (Multi-dip Zirconia/Silica Slurry) */}
            <path
              d="M 380 56 L 540 56 L 510 112 L 496 112 L 496 164 L 688 164 L 688 370 L 232 370 L 232 164 L 424 164 L 424 112 L 410 112 Z"
              fill="url(#ceramic-hatch)"
              stroke="#58a6ff"
              strokeWidth="2"
            />
            <text x="698" y="220" fill="#58a6ff" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
              CERAMIC SHELL
            </text>
            <text x="698" y="234" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
              6-Dip Silica/Zircon
            </text>
            <text x="698" y="247" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
              Preheated 900 °C
            </text>

            {/* Pouring Cup & Central Sprue Funnel */}
            <g opacity={showThermal ? 1 : 0.35}>
              <path
                d="M 402 56 L 518 56 L 486 112 L 482 192 L 438 192 L 434 112 Z"
                fill="url(#molten-grad)"
                stroke="#ff4d4f"
                strokeWidth="1.8"
              />
              {/* Pouring Direction Arrows */}
              <path d="M 460 24 L 460 48" stroke="#ff4d4f" strokeWidth="2.5" markerEnd="url(#fnd-arrow-cyan)" />
              <text x="460" y="22" textAnchor="middle" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="11" fontWeight="700">
                MOLTEN POUR ({alloy.pourTemp})
              </text>
              <line x1="460" y1="88" x2="460" y2="162" stroke="#040a06" strokeWidth="1.6" strokeDasharray="4 4" />
              <text x="530" y="92" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                MAIN SPRUE
              </text>
              <text x="530" y="106" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
                Tapered Ø18 → Ø12 mm
              </text>
            </g>

            {/* Camera Chassis & Lens Barrel Cavity (3.5mm Walls) */}
            <g>
              {/* Outer Metal Profile */}
              <rect
                x="266"
                y="192"
                width="388"
                height="148"
                fill="#4a230b"
                stroke="#f0883e"
                strokeWidth="2.2"
                opacity={showThermal ? 1 : 0.8}
              />
              {/* Lens Barrel Extension (Left side) */}
              <rect
                x="202"
                y="224"
                width="64"
                height="84"
                fill="#4a230b"
                stroke="#f0883e"
                strokeWidth="2.2"
              />
              {/* Hollow Dark Chamber Core (Sand/Ceramic Core inside chassis) */}
              <rect x="294" y="220" width="332" height="92" fill="#050d08" stroke="#3d5444" strokeWidth="1.5" />
              {/* Hollow Lens Barrel Bore */}
              <rect x="202" y="242" width="92" height="48" fill="#050d08" stroke="#3d5444" strokeWidth="1.2" />
              <text x="460" y="262" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                INTERNAL CERAMIC CORE
              </text>
              <text x="460" y="278" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
                (Hollow Dark Chamber Cavity)
              </text>
            </g>

            {/* Feed Runners from Sprue into Chassis */}
            <g opacity={showThermal ? 1 : 0.35}>
              <path d="M 438 176 L 348 176 L 348 192" fill="none" stroke="#ff4d4f" strokeWidth="10" />
              <path d="M 482 176 L 572 176 L 572 192" fill="none" stroke="#ff4d4f" strokeWidth="10" />
              <text x="348" y="156" textAnchor="middle" fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="9">
                RUNNER GATE
              </text>
            </g>

            {/* Gas Vents & Overflow Riser */}
            <g opacity={showVents ? 1 : 0.2}>
              {/* Left Gas Vent */}
              <path d="M 278 192 L 278 124 L 246 84" fill="none" stroke="#00ffcc" strokeWidth="4" strokeDasharray="6 3" />
              <line x1="246" y1="84" x2="232" y2="66" stroke="#00ffcc" strokeWidth="1.5" markerEnd="url(#fnd-arrow-cyan)" />
              <text x="150" y="64" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                GAS VENT #1
              </text>
              <text x="150" y="78" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
                Ø3.0 mm Air Escape
              </text>

              {/* Right Overflow Riser + Gas Vent */}
              <path d="M 632 192 L 632 126 L 664 86" fill="none" stroke="#00ffcc" strokeWidth="5" strokeDasharray="6 3" />
              <line x1="664" y1="86" x2="678" y2="66" stroke="#00ffcc" strokeWidth="1.5" markerEnd="url(#fnd-arrow-cyan)" />
              <rect x="616" y="128" width="32" height="44" fill="#2d1b0d" stroke="#00ffcc" strokeWidth="1.4" />
              <text x="692" y="64" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                RISER &amp; VENT #2
              </text>
              <text x="692" y="78" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">
                Prevents Shrink Voids
              </text>
            </g>

            {/* CNC Machining Allowances & 3.5 mm Wall Thickness Callout */}
            <g opacity={showCnc ? 1 : 0.25}>
              {/* Highlighted Machined Mating Faces */}
              <line x1="202" y1="224" x2="202" y2="308" stroke="#facc15" strokeWidth="3.5" strokeDasharray="5 2" />
              <line x1="654" y1="192" x2="654" y2="340" stroke="#facc15" strokeWidth="3.5" strokeDasharray="5 2" />
              <text x="112" y="256" fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">
                CNC FACE
              </text>
              <text x="112" y="270" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                +0.5 mm stock
              </text>
              <text x="112" y="282" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                Ra 0.8 µm
              </text>

              {/* Wall Thickness Dimension (Bottom Chassis Wall) */}
              <line x1="418" y1="312" x2="418" y2="340" stroke="#facc15" strokeWidth="1.5" markerStart="url(#fnd-arrow-amber)" markerEnd="url(#fnd-arrow-amber)" />
              <rect x="430" y="346" width="164" height="20" fill="#040a06" stroke="#facc15" strokeWidth="1" />
              <text x="512" y="360" textAnchor="middle" fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                WALL: 3.50 mm ±0.05
              </text>
              <line x1="418" y1="340" x2="430" y2="356" stroke="#facc15" strokeWidth="1" />
            </g>
          </svg>
        </div>

        {/* Bottom Interactive Layer Selector Toolbar */}
        <div className="border-t border-[#1c2e22] bg-[#0b1610] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'overview', label: 'All Layers', icon: Layers },
                { id: 'thermal', label: `${alloy.pourTemp} Pouring`, icon: Flame },
                { id: 'vents', label: 'Gas Vents & Riser', icon: Wind },
                { id: 'cnc', label: '3.5 mm Wall & CNC', icon: Wrench },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setLayer(id)}
                className={`h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layer === id
                    ? 'bg-[#18281e] border-[#f0883e] text-[#f0883e]'
                    : 'bg-[#101d15] border-[#3d5444] text-[#9eb3a2] hover:text-[#d8e6da] hover:border-[#9eb3a2]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-[#9eb3a2] whitespace-nowrap">
            Core Removal: Thermal Shock + Bead Blast
          </span>
        </div>
      </section>

      {/* Right Metallurgy & Casting Specification Panel */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-5">
        <div className="border-b border-[#1c2e22] pb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#d8e6da]">Foundry Specs</h2>
          <span className="font-mono text-xs text-[#f0883e]">VC-2026-02</span>
        </div>

        {/* Alloy Selector */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#9eb3a2]">Chassis Casting Alloy</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setAlloyId('brass')}
              className={`py-2 px-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                alloyId === 'brass'
                  ? 'bg-[#18281e] border-[#f0883e] text-[#f0883e]'
                  : 'bg-[#101d15] border-[#1c2e22] text-[#9eb3a2] hover:border-[#3d5444]'
              }`}
            >
              C36000 Brass
            </button>
            <button
              type="button"
              onClick={() => setAlloyId('aluminum')}
              className={`py-2 px-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                alloyId === 'aluminum'
                  ? 'bg-[#18281e] border-[#58a6ff] text-[#58a6ff]'
                  : 'bg-[#101d15] border-[#1c2e22] text-[#9eb3a2] hover:border-[#3d5444]'
              }`}
            >
              Al-6061 Alloy
            </button>
          </div>
        </div>

        {/* Parameter Readouts */}
        <div className="flex flex-col gap-2 font-mono text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Pouring Temp</span>
            <span className="text-[#ff4d4f] font-bold tabular-nums">{alloy.pourTemp}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Solidus Temp</span>
            <span className="text-[#d8e6da] tabular-nums">{alloy.solidusTemp}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Wall Thickness</span>
            <span className="text-[#facc15] tabular-nums">{alloy.wallSpec}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Linear Shrink</span>
            <span className="text-[#d8e6da] tabular-nums">{alloy.shrinkage}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#1c2e22]">
            <span className="text-[#9eb3a2]">Alloy Density</span>
            <span className="text-[#d8e6da] tabular-nums">{alloy.density}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-[#9eb3a2]">Shell Preheat</span>
            <span className="text-[#58a6ff] tabular-nums">900 °C</span>
          </div>
        </div>

        {/* Process Sequence */}
        <div className="mt-auto border border-[#1c2e22] bg-[#101d15] rounded-sm p-3.5 flex flex-col gap-2 text-xs text-[#9eb3a2]">
          <span className="text-[#d8e6da] font-medium">Lost-Wax Sequence</span>
          <ol className="list-decimal list-inside space-y-1 leading-relaxed">
            <li>Inject wax camera body &amp; lens barrel pattern</li>
            <li>Build 6-dip zirconia/silica ceramic shell (8 mm)</li>
            <li>Steam dewax &amp; fire shell to 900 °C</li>
            <li>Gravity pour {alloyId === 'brass' ? 'C36000' : 'Al-6061'} at {alloy.pourTemp}</li>
            <li>Cut sprue/risers &amp; CNC-face mounting flanges</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
