import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Zap } from 'lucide-react';

type PulsePhase = 'idle' | 'triggered' | 'writing';

interface PcbBomRow {
  refDes: string;
  mpn: string;
  description: string;
  pkg: string;
  subsystem: string;
  subsystemColor: string;
  refColor: string;
  qty: number;
  status: string;
}

const PCB_BOM_ROWS: PcbBomRow[] = [
  {
    refDes: 'U1',
    mpn: 'AMS1117-3.3',
    description: '3.3V 800mA Low-Dropout Linear Regulator',
    pkg: 'SOT-223',
    subsystem: 'Power Supply',
    subsystemColor: '#ff4d4f',
    refColor: '#ff4d4f',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'U2',
    mpn: 'PC817X1NSZ0F',
    description: 'Phototransistor Optocoupler Isolator',
    pkg: 'SMD-4',
    subsystem: 'Shutter Debounce',
    subsystemColor: '#9eb3a2',
    refColor: '#00ffcc',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'U3',
    mpn: 'OV5640-AF56',
    description: '5MP CMOS Image Sensor (DVP 8-Bit / MIPI)',
    pkg: 'FPC-24',
    subsystem: 'CMOS Sensor',
    subsystemColor: '#3fb950',
    refColor: '#3fb950',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'U4',
    mpn: 'VC-ISP320-SD',
    description: 'Image Signal Processor & SDIO Host Controller',
    pkg: 'QFN-64',
    subsystem: 'ISP & Storage',
    subsystemColor: '#00ffcc',
    refColor: '#00ffcc',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'J1',
    mpn: 'DM3AT-SF-PEJM5',
    description: 'Micro-SD Push-Push Card Socket (4-Bit SDIO)',
    pkg: 'SMD-10',
    subsystem: 'ISP & Storage',
    subsystemColor: '#00ffcc',
    refColor: '#00ffcc',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'SW1',
    mpn: 'PTS645SM43SMTR92',
    description: 'SPST Tactile Mechanical Shutter Trigger Switch',
    pkg: '6x6mm SMD',
    subsystem: 'Shutter Debounce',
    subsystemColor: '#9eb3a2',
    refColor: '#3fb950',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'R1',
    mpn: 'RC0603FR-0710KL',
    description: '10kΩ ±1% 0.1W Pull-Up Resistor',
    pkg: '0603',
    subsystem: 'Shutter Debounce',
    subsystemColor: '#9eb3a2',
    refColor: '#d8e6da',
    qty: 1,
    status: 'IN STOCK',
  },
  {
    refDes: 'C1–C3',
    mpn: 'GRM188R61A106ME69',
    description: 'MLCC Decoupling Caps (10µF / 100nF / 22µF)',
    pkg: '0603 / 0805',
    subsystem: 'Power Supply',
    subsystemColor: '#ff4d4f',
    refColor: '#ff4d4f',
    qty: 3,
    status: 'IN STOCK',
  },
];

interface ErcRule {
  id: string;
  category: string;
  criteria: string;
  measured: string;
  result: 'PASS' | 'ADVISORY';
}

const ERC_RULES: ErcRule[] = [
  {
    id: 'ERC-01',
    category: 'Power Rail Regulation',
    criteria: '+3.3V_OUT within ±1.5% under 400mA load; C1–C3 ripple < 15mVpp',
    measured: '3.30V / 11mVpp',
    result: 'PASS',
  },
  {
    id: 'ERC-02',
    category: 'Optocoupler Isolation',
    criteria: 'SW1 + PC817 10kΩ pull-up + 15ms RC debounce drives ISP GPIO_04',
    measured: '15.0 ms / 3.75kV',
    result: 'PASS',
  },
  {
    id: 'ERC-03',
    category: 'I2C Timing & Rise Time',
    criteria: 'SDA / SCL 400kHz fast-mode rise time < 300ns',
    measured: '185 ns',
    result: 'PASS',
  },
  {
    id: 'ERC-04',
    category: 'DVP Bus Length Matching',
    criteria: 'D0–D7 parallel trace length skew ≤ ±25 mil across L1 Top Cu',
    measured: '±12 mil',
    result: 'PASS',
  },
  {
    id: 'DRC-05',
    category: 'Copper Clearance & Vias',
    criteria: 'L1/L2 trace clearance ≥ 6.0 mil; via annular ring ≥ 6.0 mil',
    measured: '6.2 / 7.5 mil',
    result: 'PASS',
  },
  {
    id: 'ERC-06',
    category: 'AMS1117 Thermal Headroom',
    criteria: 'SOT-223 junction temp at +5V IN → +3.3V @ 400mA (2oz pad recommended)',
    measured: '64.2 °C / 125 °C',
    result: 'ADVISORY',
  },
];

export default function ElectronicsTab() {
  const [phase, setPhase] = useState<PulsePhase>('idle');
  const [pulseCount, setPulseCount] = useState(0);
  const [showL1, setShowL1] = useState(true);
  const [showL2, setShowL2] = useState(true);
  const [showSilk, setShowSilk] = useState(true);
  const [ercCheckingIdx, setErcCheckingIdx] = useState<number | null>(null);
  const [ercRunCount, setErcRunCount] = useState(1);
  const timersRef = useRef<number[]>([]);
  const ercTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      ercTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleRerunErc = () => {
    if (ercCheckingIdx !== null) return;
    ercTimersRef.current.forEach((id) => window.clearTimeout(id));
    const timers: number[] = [];
    ERC_RULES.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setErcCheckingIdx(idx);
        }, idx * 140)
      );
    });
    timers.push(
      window.setTimeout(() => {
        setErcCheckingIdx(null);
        setErcRunCount((c) => c + 1);
      }, ERC_RULES.length * 140 + 180)
    );
    ercTimersRef.current = timers;
  };

  const triggerShutterPulse = () => {
    if (phase !== 'idle') return;
    setPulseCount((c) => c + 1);
    setPhase('triggered');

    const t1 = window.setTimeout(() => {
      setPhase('writing');
    }, 450);

    const t2 = window.setTimeout(() => {
      setPhase('idle');
    }, 1050);

    timersRef.current = [t1, t2];
  };

  const isActive = phase !== 'idle';
  const statusText =
    phase === 'triggered'
      ? 'PULSE ACTIVE — SW1 → OPTO → GPIO_04 (FRAME CAPTURED 1.8 ms)'
      : phase === 'writing'
        ? 'FRAME LATCHED — WRITING D0–D7 TO MICRO-SD'
        : 'IDLE — OPTO READY (3.30V)';

  const sdLabel = phase === 'triggered' ? 'SD_BUSY' : phase === 'writing' ? 'SD_WRITE' : 'SD_IDLE';
  const sdioState = phase === 'triggered' ? 'CAPTURING' : phase === 'writing' ? 'WRITING' : 'STANDBY';
  const scopeCursorX = phase === 'triggered' ? 240 : phase === 'writing' ? 840 : 130;
  const scopeTrigLabel =
    phase === 'triggered'
      ? "TRIG'D: CH1 T0 (0.0 ms)"
      : phase === 'writing'
        ? 'CAPTURING: T2 (+28.4 ms)'
        : 'TRIG: FALLING CH1 (1.65V)';

  return (
    <div className="flex flex-col gap-5">
      {/* Main PCB Schematic + Pinout Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-label="2-Layer PCB Circuit Schematic"
          className="lg:col-span-8 xl:col-span-9 bg-[#040a06] border border-[#3d5444] rounded-sm flex flex-col overflow-hidden"
        >
          {/* Schematic Sub-header */}
          <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="font-bold text-[#d8e6da]">VC-2026-EC3</span>
              <span className="text-[#3d5444]">/</span>
              <span className="text-[#9eb3a2]">2-Layer FR4 (1.6 mm) · +5V IN / +3.3V Rail · Scale 1:1</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-[#ff4d4f]">
                <span className="w-3 h-0.5 bg-[#ff4d4f] inline-block" />
                <span>PWR RAIL</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#3fb950]">
                <span className="w-3 h-0.5 bg-[#3fb950] inline-block" />
                <span>CMOS / CTRL</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#facc15]">
                <span className="w-3 h-0.5 bg-[#facc15] inline-block" />
                <span>D0–D7 BUS</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#00ffcc]">
                <span className="w-3 h-0.5 bg-[#00ffcc] inline-block" />
                <span>ISP / SDIO</span>
              </span>
            </div>
          </div>

          {/* Precision Orthogonal PCB SVG Schematic */}
          <div className="flex-1 p-4 cad-blueprint-grid flex items-center justify-center overflow-x-auto">
            <svg
              viewBox="0 0 920 530"
              className="w-full h-auto min-w-[740px] max-w-[1060px]"
              role="img"
              aria-label="Vageswari-Camera 2-layer PCB schematic connecting Power Supply AMS1117, Mechanical Shutter Optocoupler, CMOS Image Sensor, and ISP Micro-SD Controller"
            >
              <defs>
                <marker id="pcb-ruler-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#9eb3a2" />
                </marker>
                <marker id="pcb-bus-yellow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#facc15" />
                </marker>
                <marker id="pcb-sig-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#3fb950" />
                </marker>
                <marker id="pcb-sig-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#00ffcc" />
                </marker>
              </defs>

              {/* Outer CAD Frame Border & Grid Coordinates */}
              <rect x="6" y="6" width="908" height="518" fill="none" stroke="#1c2e22" strokeWidth="1" />
              <g fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10">
                <text x="14" y="20">A1</text>
                <text x="235" y="20">B1</text>
                <text x="460" y="20">C1</text>
                <text x="690" y="20">D1</text>
                <text x="890" y="20">E1</text>
                <text x="14" y="516">A4</text>
                <text x="890" y="516">E4</text>
              </g>

              {/* RED POWER RAILS: +5V IN, +3.3V OUT, GND */}
              <path d="M 280 96 L 325 96 L 325 170 L 370 170" fill="none" stroke="#ff4d4f" strokeWidth="2.5" />
              <path d="M 325 96 L 325 60 L 645 60 L 645 118 L 680 118" fill="none" stroke="#ff4d4f" strokeWidth="2" />
              <circle cx="325" cy="96" r="3.5" fill="#ff4d4f" />

              {/* GND Return Bus */}
              <path d="M 280 132 L 308 132 L 308 200 L 370 200" fill="none" stroke="#9eb3a2" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M 308 200 L 308 492 L 780 492 L 780 422" fill="none" stroke="#9eb3a2" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx="308" cy="200" r="3" fill="#9eb3a2" />

              {/* +3.3V Pull-up Feed to Shutter Optocoupler */}
              <path d="M 325 170 L 325 328 L 280 328" fill="none" stroke="#ff4d4f" strokeWidth="1.5" />
              <circle cx="325" cy="170" r="3.5" fill="#ff4d4f" />

              {/* SHUTTER TRIGGER SIGNAL TRACE */}
              <path
                d="M 280 414 L 580 414 L 580 392 L 680 392"
                fill="none"
                stroke={isActive ? '#facc15' : '#3fb950'}
                strokeWidth={isActive ? 2.8 : 2}
                markerEnd="url(#pcb-sig-green)"
                className={isActive ? 'trace-pulse-active' : undefined}
              />
              <text x="342" y="405" fill={isActive ? '#facc15' : '#3fb950'} fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                SHUTTER_IRQ (ACTIVE LOW)
              </text>

              {/* CMOS CONTROL TRACES */}
              <path d="M 550 164 L 680 164" fill="none" stroke="#3fb950" strokeWidth="1.75" markerEnd="url(#pcb-sig-green)" />
              <path d="M 550 192 L 680 192" fill="none" stroke="#3fb950" strokeWidth="1.75" />
              <path d="M 550 220 L 680 220" fill="none" stroke="#3fb950" strokeWidth="1.75" />
              <text x="580" y="157" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9">24MHz XCLK</text>
              <text x="580" y="185" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">I2C SDA</text>
              <text x="580" y="213" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">I2C SCL</text>

              {/* YELLOW PARALLEL DATA BUS D0–D7 */}
              <g className={isActive ? 'trace-pulse-active' : undefined}>
                {[256, 270, 284, 298, 312, 326].map((yy) => (
                  <path
                    key={yy}
                    d={`M 550 ${yy} L 680 ${yy}`}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth={isActive ? 2.4 : 1.9}
                    markerEnd="url(#pcb-bus-yellow)"
                  />
                ))}
              </g>
              <rect x="572" y="276" width="84" height="22" rx="2" fill="#040a06" stroke="#facc15" strokeWidth="1" />
              <text x="614" y="291" textAnchor="middle" fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                D0–D7 BUS
              </text>

              {/* BLOCK 1: POWER SUPPLY AMS1117-3.3 */}
              <g transform="translate(30, 42)">
                <rect x="0" y="0" width="250" height="190" rx="3" fill="#0b1610" stroke="#ff4d4f" strokeWidth="1.5" />
                <rect x="0" y="0" width="250" height="26" rx="2" fill="#18281e" stroke="#ff4d4f" strokeWidth="1" />
                <text x="10" y="17" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="11" fontWeight="700">
                  U1: POWER SUPPLY (AMS1117-3.3)
                </text>

                <line x1="12" y1="54" x2="72" y2="54" stroke="#ff4d4f" strokeWidth="2.5" />
                <circle cx="12" cy="54" r="3.5" fill="#ff4d4f" />
                <text x="12" y="45" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">+5V IN</text>

                {/* C1 10uF */}
                <line x1="52" y1="54" x2="52" y2="76" stroke="#ff4d4f" strokeWidth="1.5" />
                <line x1="42" y1="76" x2="62" y2="76" stroke="#d8e6da" strokeWidth="2" />
                <line x1="42" y1="83" x2="62" y2="83" stroke="#d8e6da" strokeWidth="2" />
                <line x1="52" y1="83" x2="52" y2="104" stroke="#9eb3a2" strokeWidth="1.5" />
                <text x="10" y="79" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">C1</text>
                <text x="10" y="90" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">10µF</text>

                <rect x="72" y="42" width="102" height="66" rx="2" fill="#101d15" stroke="#ff4d4f" strokeWidth="1.5" />
                <text x="123" y="64" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="11" fontWeight="700">AMS1117</text>
                <text x="123" y="80" textAnchor="middle" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="10">3.3V LDO</text>
                <text x="123" y="96" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">800mA MAX</text>

                <line x1="174" y1="54" x2="250" y2="54" stroke="#ff4d4f" strokeWidth="2.5" />
                <text x="182" y="45" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">+3.3V OUT</text>

                {/* C2 100nF */}
                <line x1="204" y1="54" x2="204" y2="76" stroke="#ff4d4f" strokeWidth="1.5" />
                <line x1="194" y1="76" x2="214" y2="76" stroke="#d8e6da" strokeWidth="2" />
                <line x1="194" y1="83" x2="214" y2="83" stroke="#d8e6da" strokeWidth="2" />
                <line x1="204" y1="83" x2="204" y2="104" stroke="#9eb3a2" strokeWidth="1.5" />
                <text x="217" y="82" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">C2</text>
                <text x="217" y="93" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">100nF</text>

                <line x1="48" y1="104" x2="250" y2="104" stroke="#9eb3a2" strokeWidth="1.5" />
                <line x1="123" y1="108" x2="123" y2="124" stroke="#9eb3a2" strokeWidth="1.5" />
                <text x="218" y="120" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">GND</text>
                <line x1="111" y1="124" x2="135" y2="124" stroke="#9eb3a2" strokeWidth="1.5" />
                <line x1="115" y1="129" x2="131" y2="129" stroke="#9eb3a2" strokeWidth="1.5" />
                <line x1="119" y1="134" x2="127" y2="134" stroke="#9eb3a2" strokeWidth="1.5" />

                <text x="12" y="160" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">DECOUPLING: C1 10µF / C2 100nF / C3 22µF</text>
                <text x="12" y="175" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="9">RIPPLE: &lt; 15mVpp @ 3.30V NOMINAL</text>
              </g>

              {/* BLOCK 2: SHUTTER TRIGGER & OPTO-DEBOUNCE */}
              <g transform="translate(30, 300)">
                <rect x="0" y="0" width="250" height="196" rx="3" fill="#0b1610" stroke="#3d5444" strokeWidth="1.5" />
                <rect x="0" y="0" width="250" height="26" rx="2" fill="#18281e" stroke="#3d5444" strokeWidth="1" />
                <text x="10" y="17" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="11" fontWeight="700">
                  SW1 &amp; U2: SHUTTER OPTO-DEBOUNCE
                </text>

                {/* Clickable SW1 Tactile Switch */}
                <g
                  onClick={triggerShutterPulse}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerShutterPulse();
                    }
                  }}
                  aria-label="Trigger SW1 tactile shutter switch"
                  className="cursor-pointer"
                >
                  <rect x="12" y="42" width="96" height="74" rx="2" fill="#101d15" stroke={isActive ? '#facc15' : '#3fb950'} strokeWidth="1.2" strokeDasharray="3 2" />
                  <text x="60" y="57" textAnchor="middle" fill={isActive ? '#facc15' : '#3fb950'} fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">
                    SW1 TACTILE
                  </text>
                  <line x1="22" y1="88" x2="40" y2="88" stroke="#d8e6da" strokeWidth="2" />
                  <circle cx="42" cy="88" r="3" fill="#3fb950" />
                  <line x1="42" y1="88" x2="74" y2={phase === 'triggered' ? 88 : 74} stroke="#facc15" strokeWidth="2.5" />
                  <line x1="60" y1="68" x2="60" y2="80" stroke="#9eb3a2" strokeWidth="1.5" />
                  <line x1="53" y1="68" x2="67" y2="68" stroke="#9eb3a2" strokeWidth="2" />
                  <circle cx="76" cy="88" r="3" fill="#3fb950" />
                  <line x1="76" y1="88" x2="98" y2="88" stroke="#d8e6da" strokeWidth="2" />
                  <text x="60" y="107" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">
                    [CLICK TO PULSE]
                  </text>
                </g>

                {/* R1 10k Pull-up */}
                <line x1="120" y1="28" x2="120" y2="46" stroke="#ff4d4f" strokeWidth="1.5" />
                <path d="M 120 46 L 114 50 L 126 56 L 114 62 L 126 68 L 114 74 L 120 78" fill="none" stroke="#d8e6da" strokeWidth="1.75" />
                <line x1="120" y1="78" x2="120" y2="88" stroke="#d8e6da" strokeWidth="1.5" />
                <line x1="108" y1="88" x2="146" y2="88" stroke="#d8e6da" strokeWidth="1.5" />
                <text x="128" y="64" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">R1 10kΩ</text>

                {/* U2 PC817 Optocoupler */}
                <rect x="146" y="42" width="92" height="90" rx="2" fill="#101d15" stroke="#00ffcc" strokeWidth="1.5" />
                <text x="192" y="56" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">U2 PC817</text>
                <polygon points="158,78 158,96 172,87" fill={isActive ? '#3fb950' : 'none'} stroke="#3fb950" strokeWidth="1.5" />
                <line x1="172" y1="78" x2="172" y2="96" stroke="#3fb950" strokeWidth="1.5" />
                <line x1="178" y1="82" x2="192" y2="82" stroke="#facc15" strokeWidth="1.2" markerEnd="url(#pcb-bus-yellow)" />
                <line x1="178" y1="92" x2="192" y2="92" stroke="#facc15" strokeWidth="1.2" markerEnd="url(#pcb-bus-yellow)" />
                <line x1="204" y1="74" x2="204" y2="104" stroke="#d8e6da" strokeWidth="2" />
                <line x1="204" y1="82" x2="224" y2="70" stroke="#d8e6da" strokeWidth="1.5" />
                <line x1="204" y1="96" x2="224" y2="114" stroke="#3fb950" strokeWidth="2" />
                <line x1="224" y1="114" x2="250" y2="114" stroke="#3fb950" strokeWidth="2" />
                <text x="192" y="124" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">OPTO ISOLATOR</text>

                <text x="12" y="160" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="9">DEBOUNCE: RC 15ms + SCHMITT</text>
                <text x="12" y="175" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9">OUT: TRIG_IRQ → ISP GPIO_04</text>
              </g>

              {/* BLOCK 3: CMOS IMAGE SENSOR (OV5640) */}
              <g transform="translate(370, 120)">
                <rect x="0" y="0" width="180" height="240" rx="3" fill="#0b1610" stroke="#3fb950" strokeWidth="2" />
                <rect x="0" y="0" width="180" height="28" rx="2" fill="#18281e" stroke="#3fb950" strokeWidth="1" />
                <text x="90" y="18" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="11" fontWeight="700">
                  CMOS IMAGE SENSOR
                </text>

                <rect x="44" y="42" width="92" height="54" rx="2" fill="#040a06" stroke="#3fb950" strokeWidth="1" />
                <rect x="52" y="48" width="76" height="42" fill={isActive ? '#183820' : '#101d15'} stroke="#3fb950" strokeWidth="1" strokeDasharray="2 2" />
                <text x="90" y="67" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">OV5640</text>
                <text x="90" y="80" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">5MP ACTIVE PIXEL</text>

                <circle cx="0" cy="50" r="3.5" fill="#ff4d4f" />
                <text x="8" y="54" fill="#ff4d4f" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">VDD_3V3</text>

                <circle cx="0" cy="80" r="3.5" fill="#9eb3a2" />
                <text x="8" y="84" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">GND</text>

                <g textAnchor="end" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                  <circle cx="180" cy="44" r="3.5" fill="#3fb950" />
                  <text x="172" y="48" fill="#3fb950">XCLK</text>
                  <circle cx="180" cy="72" r="3.5" fill="#3fb950" />
                  <text x="172" y="76" fill="#d8e6da">SDA</text>
                  <circle cx="180" cy="100" r="3.5" fill="#3fb950" />
                  <text x="172" y="104" fill="#d8e6da">SCL</text>
                  <circle cx="180" cy="136" r="3.5" fill="#facc15" />
                  <text x="172" y="140" fill="#facc15">D0</text>
                  <circle cx="180" cy="150" r="3.5" fill="#facc15" />
                  <text x="172" y="154" fill="#facc15">D1–D2</text>
                  <circle cx="180" cy="164" r="3.5" fill="#facc15" />
                  <text x="172" y="168" fill="#facc15">D3–D4</text>
                  <circle cx="180" cy="178" r="3.5" fill="#facc15" />
                  <text x="172" y="182" fill="#facc15">D5</text>
                  <circle cx="180" cy="192" r="3.5" fill="#facc15" />
                  <text x="172" y="196" fill="#facc15">D6</text>
                  <circle cx="180" cy="206" r="3.5" fill="#facc15" />
                  <text x="172" y="210" fill="#facc15">D7</text>
                </g>

                <text x="10" y="226" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9">
                  DVP 8-BIT PARALLEL / MIPI
                </text>
              </g>

              {/* BLOCK 4: ISP & MICRO-SD CONTROLLER */}
              <g transform="translate(680, 92)">
                <rect x="0" y="0" width="212" height="330" rx="3" fill="#0b1610" stroke="#00ffcc" strokeWidth="2" />
                <rect x="0" y="0" width="212" height="28" rx="2" fill="#18281e" stroke="#00ffcc" strokeWidth="1" />
                <text x="106" y="18" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10.5" fontWeight="700">
                  ISP &amp; MICRO-SD CONTROLLER
                </text>

                <g fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
                  <circle cx="0" cy="26" r="3.5" fill="#ff4d4f" />
                  <text x="8" y="30" fill="#ff4d4f">VCC_3V3</text>
                  <circle cx="0" cy="72" r="3.5" fill="#3fb950" />
                  <text x="8" y="76" fill="#3fb950">XCLK_OUT</text>
                  <circle cx="0" cy="100" r="3.5" fill="#3fb950" />
                  <text x="8" y="104" fill="#d8e6da">I2C_SDA</text>
                  <circle cx="0" cy="128" r="3.5" fill="#3fb950" />
                  <text x="8" y="132" fill="#d8e6da">I2C_SCL</text>
                  <circle cx="0" cy="164" r="3.5" fill="#facc15" />
                  <text x="8" y="168" fill="#facc15">DVP_D0</text>
                  <text x="8" y="182" fill="#facc15">DVP_D1–2</text>
                  <text x="8" y="196" fill="#facc15">DVP_D3–4</text>
                  <text x="8" y="210" fill="#facc15">DVP_D5</text>
                  <text x="8" y="224" fill="#facc15">DVP_D6</text>
                  <circle cx="0" cy="234" r="3.5" fill="#facc15" />
                  <text x="8" y="238" fill="#facc15">DVP_D7</text>
                  <circle cx="0" cy="300" r="3.5" fill={isActive ? '#facc15' : '#3fb950'} />
                  <text x="8" y="304" fill={isActive ? '#facc15' : '#3fb950'}>GPIO_04</text>
                </g>

                <rect x="98" y="44" width="102" height="106" rx="2" fill="#101d15" stroke="#00ffcc" strokeWidth="1" />
                <text x="149" y="66" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">ISP ENGINE</text>
                <text x="149" y="84" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9">BAYER → YUV</text>
                <text x="149" y="100" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9">JPEG / RAW10</text>
                <text x="149" y="118" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">DMA BUFFER</text>
                <text x="149" y="134" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="8">480 Mbps</text>

                <path d="M 149 150 L 149 188" fill="none" stroke="#00ffcc" strokeWidth="2" markerEnd="url(#pcb-sig-cyan)" />
                <text x="155" y="174" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="8">SDIO 4-BIT</text>

                <rect x="98" y="192" width="102" height="114" rx="2" fill="#040a06" stroke="#00ffcc" strokeWidth="1.5" />
                <text x="149" y="212" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">MICRO-SD</text>
                <text x="149" y="228" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">SD_CLK / CMD</text>
                <text x="149" y="242" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">SD_DAT0..DAT3</text>
                <rect x="114" y="256" width="70" height="34" rx="1" fill={phase === 'writing' ? '#00ffcc' : '#18281e'} stroke="#00ffcc" strokeWidth="1" />
                <text x="149" y="277" textAnchor="middle" fill={phase === 'writing' ? '#040a06' : '#00ffcc'} fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">
                  {sdLabel}
                </text>
              </g>

              {/* RULER CALLOUTS */}
              <g fontFamily="'Space Mono', monospace" fontSize="9">
                <line x1="460" y1="36" x2="460" y2="56" stroke="#9eb3a2" strokeWidth="1" markerEnd="url(#pcb-ruler-arrow)" />
                <line x1="360" y1="36" x2="570" y2="36" stroke="#9eb3a2" strokeWidth="1" />
                <line x1="360" y1="31" x2="360" y2="41" stroke="#9eb3a2" strokeWidth="1" />
                <line x1="570" y1="31" x2="570" y2="41" stroke="#9eb3a2" strokeWidth="1" />
                <text x="465" y="30" textAnchor="middle" fill="#d8e6da">
                  RAIL: +3.3V_REG (24 MIL / 0.61 mm)
                </text>

                <line x1="614" y1="378" x2="614" y2="332" stroke="#9eb3a2" strokeWidth="1" markerEnd="url(#pcb-ruler-arrow)" />
                <line x1="540" y1="378" x2="668" y2="378" stroke="#9eb3a2" strokeWidth="1" />
                <text x="604" y="392" textAnchor="middle" fill="#facc15">
                  Z0 = 50Ω BUS
                </text>

                <line x1="440" y1="454" x2="440" y2="420" stroke="#9eb3a2" strokeWidth="1" markerEnd="url(#pcb-ruler-arrow)" />
                <line x1="340" y1="454" x2="555" y2="454" stroke="#9eb3a2" strokeWidth="1" />
                <text x="447" y="468" textAnchor="middle" fill="#d8e6da">
                  TRACE: TRIG_IRQ (8 MIL / 15 ms DEBOUNCE)
                </text>
              </g>
            </svg>
          </div>
        </section>

        {/* Right Technical Pinout & Voltage Spec Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-5">
          <div className="border-b border-[#1c2e22] pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#d8e6da]">Pinout &amp; Voltage</h2>
            <span className="font-mono text-xs text-[#00ffcc]">VC-2026-EC3</span>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-[#ff4d4f]">Power Rail Specifications</h3>
            <div className="bg-[#101d15] border border-[#1c2e22] rounded-sm p-3 flex flex-col gap-2 font-mono text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#9eb3a2]">+5V_IN (USB)</span>
                <span className="text-[#ff4d4f] tabular-nums">5.00V ±5%</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#9eb3a2]">+3V3_OUT</span>
                <span className="text-[#3fb950] tabular-nums">3.30V / 800mA</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#9eb3a2]">CMOS_VDD</span>
                <span className="text-[#3fb950] tabular-nums">3.30V / 140mA</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#9eb3a2]">ISP_VCC</span>
                <span className="text-[#00ffcc] tabular-nums">3.30V / 260mA</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-[#3fb950]">CMOS Sensor Pinout</h3>
            <div className="bg-[#101d15] border border-[#1c2e22] rounded-sm overflow-hidden">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#1c2e22] bg-[#18281e] text-[#9eb3a2]">
                    <th className="py-1.5 px-2.5 font-normal">PIN</th>
                    <th className="py-1.5 px-2.5 font-normal">NET</th>
                    <th className="py-1.5 px-2.5 font-normal text-right">LEVEL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c2e22]">
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#ff4d4f]">VDD_3V3</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">PWR IN</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">3.30V</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#9eb3a2]">GND</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">L2 PLANE</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">0.00V</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#3fb950]">XCLK</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">CLK IN</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">24 MHz</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#3fb950]">SDA/SCL</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">I2C CTRL</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">400 kHz</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#facc15]">D0–D7</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">DVP BUS</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">50Ω / 3.3V</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-2.5 text-[#00ffcc]">TRIG_IRQ</td>
                    <td className="py-1.5 px-2.5 text-[#d8e6da]">OPTO OUT</td>
                    <td className="py-1.5 px-2.5 text-right text-[#9eb3a2] tabular-nums">ACTIVE LO</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-auto bg-[#101d15] border border-[#1c2e22] rounded-sm p-3.5 text-xs text-[#9eb3a2] leading-relaxed">
            <span className="text-[#00ffcc] font-medium block mb-1">2-Layer PCB Stackup</span>
            L1 (Top): 1 oz Cu routing, AMS1117 thermal pad, and 50Ω D0–D7 parallel bus. L2 (Bottom): Unbroken GND return plane.
          </div>
        </aside>
      </div>

      {/* 4-Channel Oscilloscope Timing & Waveform Panel */}
      <section className="bg-[#040a06] border border-[#3d5444] rounded-sm overflow-hidden flex flex-col">
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">Oscilloscope Timing Analysis</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">5.0 ms/DIV · 200 MSa/s</span>
          </div>
          <span className="font-mono text-xs text-[#3fb950]">{scopeTrigLabel}</span>
        </div>

        <div className="p-4 cad-blueprint-grid overflow-x-auto">
          <svg
            viewBox="0 0 1160 220"
            className="w-full h-auto min-w-[780px]"
            role="img"
            aria-label="4-channel oscilloscope timing diagram for SHUTTER_IRQ, 24MHz XCLK, D0-D7 data bus, and SDIO write strobe"
          >
            <rect x="130" y="14" width="1010" height="172" fill="#040a06" stroke="#3d5444" strokeWidth="1" />
            <g stroke="#1c2e22" strokeWidth="1">
              {[231, 332, 433, 534, 635, 736, 837, 938, 1039].map((gx) => (
                <line key={gx} x1={gx} y1="14" x2={gx} y2="186" />
              ))}
              {[57, 100, 143].map((gy) => (
                <line key={gy} x1="130" y1={gy} x2="1140" y2={gy} />
              ))}
            </g>

            {/* Debounce Window Shading */}
            <rect x="240" y="14" width="193" height="172" fill="#3fb950" fillOpacity="0.07" />

            {/* Channel Labels */}
            <g fontFamily="'Space Mono', monospace" fontSize="10" fontWeight="700">
              <text x="12" y="34" fill="#3fb950">CH1 SHUTTER_IRQ</text>
              <text x="12" y="48" fill="#9eb3a2" fontWeight="400" fontSize="9">3.30V / ACTIVE LO</text>
              <text x="12" y="77" fill="#3fb950">CH2 24MHz XCLK</text>
              <text x="12" y="91" fill="#9eb3a2" fontWeight="400" fontSize="9">CMOS MASTER CLK</text>
              <text x="12" y="120" fill="#facc15">CH3 D0–D7 BUS</text>
              <text x="12" y="134" fill="#9eb3a2" fontWeight="400" fontSize="9">8-BIT DVP FRAME</text>
              <text x="12" y="163" fill="#00ffcc">CH4 SDIO_WR</text>
              <text x="12" y="177" fill="#9eb3a2" fontWeight="400" fontSize="9">MICRO-SD STROBE</text>
            </g>

            {/* CH1 Waveform */}
            <path d="M 130 26 L 238 26 L 242 48 L 431 48 L 435 26 L 1140 26" fill="none" stroke="#3fb950" strokeWidth="2" />
            <text x="336" y="40" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9">
              15.0 ms DEBOUNCE
            </text>

            {/* CH2 Square Wave */}
            <path
              d={`M 130 88 L 240 88 ${Array.from({ length: 38 }, (_, i) => {
                const x = 240 + i * 16;
                return `L ${x} 68 L ${x + 8} 68 L ${x + 8} 88 L ${x + 16} 88`;
              }).join(' ')} L 1140 88`}
              fill="none"
              stroke="#3fb950"
              strokeWidth="1.4"
            />

            {/* CH3 Data Packets */}
            <path d="M 130 122 L 433 122 L 443 110 L 580 110 L 590 122 L 600 110 L 740 110 L 750 122 L 760 110 L 830 110 L 840 122 L 1140 122" fill="none" stroke="#facc15" strokeWidth="1.7" />
            <path d="M 433 122 L 443 134 L 580 134 L 590 122 L 600 134 L 740 134 L 750 122 L 760 134 L 830 134 L 840 122" fill="none" stroke="#facc15" strokeWidth="1.7" />
            <g fill="#facc15" fontFamily="'Space Mono', monospace" fontSize="9" textAnchor="middle">
              <text x="512" y="125">SOF + BAYER_H</text>
              <text x="670" y="125">PIXEL_STREAM</text>
              <text x="795" y="125">EOF</text>
            </g>

            {/* CH4 SDIO Strobe */}
            <path d="M 130 174 L 840 174 L 844 152 L 870 152 L 874 174 L 886 174 L 890 152 L 940 152 L 944 174 L 956 174 L 960 152 L 1010 152 L 1014 174 L 1026 174 L 1030 152 L 1076 152 L 1080 174 L 1140 174" fill="none" stroke="#00ffcc" strokeWidth="2" />
            <text x="960" y="166" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="9">
              SDIO 4-BIT WR_SECTOR
            </text>

            {/* Vertical Timing Cursors */}
            <g strokeDasharray="3 3" strokeWidth="1" fontFamily="'Space Mono', monospace" fontSize="9">
              <line x1="240" y1="14" x2="240" y2="190" stroke="#ff4d4f" />
              <text x="240" y="207" textAnchor="middle" fill="#ff4d4f">T0: 0.0 ms</text>
              <line x1="433" y1="14" x2="433" y2="190" stroke="#facc15" />
              <text x="433" y="207" textAnchor="middle" fill="#facc15">T1: +15.0 ms</text>
              <line x1="840" y1="14" x2="840" y2="190" stroke="#00ffcc" />
              <text x="840" y="207" textAnchor="middle" fill="#00ffcc">T2: +28.4 ms</text>
            </g>

            {/* Live Trigger Sweep Cursor */}
            <line
              x1={scopeCursorX}
              y1="14"
              x2={scopeCursorX}
              y2="186"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeOpacity={isActive ? 0.9 : 0}
              style={{ transition: 'transform 220ms ease-out, stroke-opacity 160ms ease-out' }}
            />
          </svg>
        </div>

        {/* Oscilloscope Channel Measurement Strip */}
        <div className="border-t border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#3fb950]">CH1 Vpp / t_deb</span>
            <span className="text-[#d8e6da] tabular-nums">3.30V / 15.0ms</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#3fb950]">CH2 f_XCLK</span>
            <span className="text-[#d8e6da] tabular-nums">24.00 MHz (50%)</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#facc15]">CH3 DVP Rate</span>
            <span className="text-[#d8e6da] tabular-nums">48.0 MB/s</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#00ffcc]">CH4 Capture ΔT</span>
            <span className="text-[#d8e6da] tabular-nums">28.4 ms</span>
          </div>
        </div>
      </section>

      {/* Component Bill of Materials & Parts List */}
      <section
        aria-label="Component Bill of Materials and Parts List"
        className="bg-[#040a06] border border-[#3d5444] rounded-sm overflow-hidden flex flex-col"
      >
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">Component Bill of Materials &amp; Parts List</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">BOM Rev 3.0 · 8 Line Items · 10 Total Parts</span>
          </div>
          <span className="font-mono text-xs text-[#3fb950]">RoHS Compliant</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-[#1c2e22] bg-[#18281e] text-[#9eb3a2]">
                <th className="py-2 px-4 font-normal">REF DES</th>
                <th className="py-2 px-4 font-normal">MPN / PART</th>
                <th className="py-2 px-4 font-normal">DESCRIPTION</th>
                <th className="py-2 px-4 font-normal">PACKAGE</th>
                <th className="py-2 px-4 font-normal">SUBSYSTEM</th>
                <th className="py-2 px-4 font-normal text-right">QTY</th>
                <th className="py-2 px-4 font-normal text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c2e22]">
              {PCB_BOM_ROWS.map((row) => (
                <tr key={row.refDes} className="hover:bg-[#0b1610] transition-colors">
                  <td className="py-2.5 px-4 font-bold whitespace-nowrap" style={{ color: row.refColor }}>
                    {row.refDes}
                  </td>
                  <td className="py-2.5 px-4 text-[#d8e6da] whitespace-nowrap">{row.mpn}</td>
                  <td className="py-2.5 px-4 text-[#9eb3a2]">{row.description}</td>
                  <td className="py-2.5 px-4 text-[#d8e6da] whitespace-nowrap">{row.pkg}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap" style={{ color: row.subsystemColor }}>
                    {row.subsystem}
                  </td>
                  <td className="py-2.5 px-4 text-right text-[#d8e6da] tabular-nums">{row.qty}</td>
                  <td className="py-2.5 px-4 text-right text-[#3fb950] whitespace-nowrap">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PCB Layout Layer Stackup & Routing View */}
      <section
        aria-label="PCB Layout Layer Stackup and Routing View"
        className="bg-[#040a06] border border-[#3d5444] rounded-sm overflow-hidden flex flex-col"
      >
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">PCB Layout Layer Stackup &amp; Routing View</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">85.0 × 56.0 mm · 6/6 mil · DRC: 0 Errors</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showL1}
              onClick={() => setShowL1((v) => !v)}
              className={`h-7 px-2.5 rounded-sm border font-mono text-[11px] transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                showL1
                  ? 'bg-[#18281e] text-[#ff4d4f] border-[#ff4d4f] opacity-100'
                  : 'bg-[#0b1610] text-[#9eb3a2] border-[#3d5444] opacity-55'
              }`}
            >
              L1 Top Cu
            </button>
            <button
              type="button"
              aria-pressed={showL2}
              onClick={() => setShowL2((v) => !v)}
              className={`h-7 px-2.5 rounded-sm border font-mono text-[11px] transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                showL2
                  ? 'bg-[#18281e] text-[#00ffcc] border-[#00ffcc] opacity-100'
                  : 'bg-[#0b1610] text-[#9eb3a2] border-[#3d5444] opacity-55'
              }`}
            >
              L2 GND Plane
            </button>
            <button
              type="button"
              aria-pressed={showSilk}
              onClick={() => setShowSilk((v) => !v)}
              className={`h-7 px-2.5 rounded-sm border font-mono text-[11px] transition-opacity whitespace-nowrap shrink-0 cursor-pointer ${
                showSilk
                  ? 'bg-[#18281e] text-[#3fb950] border-[#3fb950] opacity-100'
                  : 'bg-[#0b1610] text-[#9eb3a2] border-[#3d5444] opacity-55'
              }`}
            >
              Silk &amp; Pads
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch cad-blueprint-grid">
          {/* Left: FR4 2-Layer Physical Stackup */}
          <div className="lg:col-span-5 bg-[#0b1610] border border-[#1c2e22] rounded-sm p-4 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#1c2e22] pb-2 font-mono text-xs">
              <span className="font-bold text-[#d8e6da]">FR4 2-Layer Stackup</span>
              <span className="text-[#3fb950] tabular-nums">1.60 mm ±10%</span>
            </div>

            <div className="flex flex-col gap-1.5 font-mono text-xs">
              <div className="flex items-center justify-between bg-[#101d15] border border-[#3fb950] rounded-sm px-3 py-1.5">
                <span className="text-[#3fb950]">TOP SOLDERMASK</span>
                <span className="text-[#9eb3a2] tabular-nums">0.020 mm</span>
              </div>
              <div className="flex items-center justify-between bg-[#18281e] border border-[#ff4d4f] rounded-sm px-3 py-2.5">
                <span className="text-[#ff4d4f]">L1 TOP COPPER (SIGNAL / PWR)</span>
                <span className="text-[#d8e6da] tabular-nums">35 μm (1 oz)</span>
              </div>
              <div className="flex items-center justify-between bg-[#040a06] border border-[#3d5444] rounded-sm px-3 py-3.5">
                <span className="text-[#9eb3a2]">FR4 CORE (Tg150 / εr 4.4)</span>
                <span className="text-[#d8e6da] tabular-nums">1.500 mm</span>
              </div>
              <div className="flex items-center justify-between bg-[#18281e] border border-[#00ffcc] rounded-sm px-3 py-2.5">
                <span className="text-[#00ffcc]">L2 BOT COPPER (SOLID GND)</span>
                <span className="text-[#d8e6da] tabular-nums">35 μm (1 oz)</span>
              </div>
              <div className="flex items-center justify-between bg-[#101d15] border border-[#3fb950] rounded-sm px-3 py-1.5">
                <span className="text-[#3fb950]">BOT SOLDERMASK</span>
                <span className="text-[#9eb3a2] tabular-nums">0.020 mm</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1c2e22] font-mono text-xs">
              <div>
                <span className="text-[#9eb3a2] block text-[11px]">MIN VIA / DRILL</span>
                <span className="text-[#d8e6da] tabular-nums">0.60 / 0.30 mm</span>
              </div>
              <div className="text-right">
                <span className="text-[#9eb3a2] block text-[11px]">DVP IMPEDANCE</span>
                <span className="text-[#facc15] tabular-nums">50 Ω ±5%</span>
              </div>
            </div>
          </div>

          {/* Right: Physical PCB Copper Routing SVG */}
          <div className="lg:col-span-7 bg-[#0b1610] border border-[#1c2e22] rounded-sm p-3 flex items-center justify-center overflow-x-auto">
            <svg
              viewBox="0 0 680 280"
              className="w-full h-auto min-w-[520px]"
              role="img"
              aria-label="2-layer PCB copper routing view showing U1 AMS1117, SW1, U2 PC817, U3 CMOS sensor, U4 ISP, and J1 Micro-SD"
            >
              <defs>
                <pattern id="pcb-gnd-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="12" stroke="#00ffcc" strokeWidth="0.6" strokeOpacity="0.16" />
                </pattern>
              </defs>

              {/* Board Outline */}
              <rect x="20" y="16" width="640" height="248" rx="6" fill="#040a06" stroke="#3fb950" strokeWidth="1.5" />

              {/* L2 Bottom GND Copper Pour & Via Stitching */}
              <g style={{ opacity: showL2 ? 1 : 0.12, transition: 'opacity 160ms ease-out' }}>
                <rect x="26" y="22" width="628" height="236" rx="4" fill="url(#pcb-gnd-hatch)" stroke="#00ffcc" strokeWidth="0.75" strokeOpacity="0.35" />
                <g fill="#040a06" stroke="#00ffcc" strokeWidth="1.2">
                  {[52, 180, 340, 500, 628].map((vx) => (
                    <g key={vx}>
                      <circle cx={vx} cy="36" r="3" />
                      <circle cx={vx} cy="244" r="3" />
                    </g>
                  ))}
                </g>
              </g>

              {/* L1 Top Copper Traces */}
              <g
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: showL1 ? 1 : 0.12, transition: 'opacity 160ms ease-out' }}
              >
                <path d="M 46 66 L 88 66" stroke="#ff4d4f" strokeWidth="4" />
                <path d="M 134 66 L 236 66 L 252 82 L 268 82" stroke="#ff4d4f" strokeWidth="3.5" />
                <path d="M 200 66 L 200 46 L 456 46 L 472 62 L 472 82" stroke="#ff4d4f" strokeWidth="3" />
                <path d="M 200 66 L 200 170 L 184 170" stroke="#ff4d4f" strokeWidth="2" />

                <path d="M 108 196 L 138 196" stroke="#3fb950" strokeWidth="2" />
                <path d="M 184 206 L 420 206 L 436 190 L 452 190" stroke="#3fb950" strokeWidth="2" />
                <path d="M 358 88 L 452 88" stroke="#3fb950" strokeWidth="1.75" />
                <path d="M 358 102 L 452 102" stroke="#3fb950" strokeWidth="1.75" />
                <path d="M 358 116 L 452 116" stroke="#3fb950" strokeWidth="1.75" />

                {[134, 144, 154, 164, 174].map((ry) => (
                  <path
                    key={ry}
                    d={`M 358 ${ry} L 392 ${ry} L 400 ${ry - 6} L 414 ${ry - 6} L 422 ${ry} L 452 ${ry}`}
                    stroke="#facc15"
                    strokeWidth="1.75"
                  />
                ))}

                {[112, 124, 136, 148].map((sy) => (
                  <path key={sy} d={`M 526 ${sy} L 568 ${sy}`} stroke="#00ffcc" strokeWidth="2" />
                ))}
              </g>

              {/* Silkscreen Outlines, Pads & Mounting Holes */}
              <g style={{ opacity: showSilk ? 1 : 0.12, transition: 'opacity 160ms ease-out' }}>
                <g fill="#050d08" stroke="#facc15" strokeWidth="2">
                  <circle cx="34" cy="30" r="6" />
                  <circle cx="646" cy="30" r="6" />
                  <circle cx="34" cy="250" r="6" />
                  <circle cx="646" cy="250" r="6" />
                </g>

                <rect x="84" y="48" width="52" height="38" fill="#101d15" stroke="#d8e6da" strokeWidth="1.2" />
                <rect x="78" y="58" width="8" height="16" fill="#facc15" />
                <rect x="134" y="58" width="8" height="16" fill="#facc15" />
                <text x="110" y="71" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">U1</text>

                <rect x="64" y="84" width="16" height="10" fill="#101d15" stroke="#d8e6da" strokeWidth="1" />
                <text x="72" y="106" textAnchor="middle" fill="#9eb3a2" fontFamily="'Space Mono', monospace" fontSize="8">C1–C3</text>

                <rect x="62" y="168" width="46" height="46" fill="#101d15" stroke="#d8e6da" strokeWidth="1.2" />
                <circle cx="85" cy="191" r="10" fill="none" stroke="#3fb950" strokeWidth="1.2" />
                <text x="85" y="226" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">SW1</text>

                <rect x="138" y="164" width="46" height="52" fill="#101d15" stroke="#d8e6da" strokeWidth="1.2" />
                <text x="161" y="194" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">U2</text>

                <rect x="268" y="74" width="90" height="114" fill="#101d15" stroke="#3fb950" strokeWidth="1.5" />
                <rect x="286" y="96" width="54" height="54" fill="#050d08" stroke="#3fb950" strokeWidth="1" />
                <text x="313" y="126" textAnchor="middle" fill="#3fb950" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">U3 CMOS</text>

                <rect x="452" y="78" width="74" height="122" fill="#101d15" stroke="#00ffcc" strokeWidth="1.5" />
                <circle cx="460" cy="86" r="2" fill="#00ffcc" />
                <text x="489" y="142" textAnchor="middle" fill="#00ffcc" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">U4 ISP</text>

                <rect x="568" y="92" width="66" height="92" fill="#101d15" stroke="#00ffcc" strokeWidth="1.2" />
                <text x="601" y="142" textAnchor="middle" fill="#d8e6da" fontFamily="'Space Mono', monospace" fontSize="9" fontWeight="700">J1 uSD</text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Electrical Design Rule Check (ERC) & Validation Panel */}
      <section
        aria-label="Electrical Design Rule Check and Validation Panel"
        className="bg-[#040a06] border border-[#3d5444] rounded-sm overflow-hidden flex flex-col"
      >
        <div className="border-b border-[#1c2e22] bg-[#0b1610] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="font-bold text-[#d8e6da]">Electrical Design Rule Check (ERC) &amp; Validation Panel</span>
            <span className="text-[#3d5444]">/</span>
            <span className="text-[#9eb3a2]">Ruleset: VC-2026-EC3 · 5 Pass · 1 Advisory · 0 Errors</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#3fb950]">
              {ercCheckingIdx !== null ? 'Checking rules...' : `ERC Passed (Run #${ercRunCount})`}
            </span>
            <button
              type="button"
              onClick={handleRerunErc}
              disabled={ercCheckingIdx !== null}
              className="h-7 px-2.5 inline-flex items-center gap-1.5 bg-[#18281e] text-[#00ffcc] border border-[#00ffcc] rounded-sm font-mono text-[11px] hover:bg-[#00ffcc] hover:text-[#040a06] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${ercCheckingIdx !== null ? 'animate-spin' : ''}`} />
              <span>Re-Run ERC</span>
            </button>
          </div>
        </div>

        {/* 4-Column Validation Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#1c2e22] border-b border-[#1c2e22] bg-[#0b1610] font-mono text-xs">
          <div className="px-4 py-3 flex flex-col gap-0.5">
            <span className="text-[#9eb3a2] text-[11px]">POWER &amp; THERMAL</span>
            <span className="text-[#3fb950] tabular-nums">PASS · 0.68W Pd</span>
          </div>
          <div className="px-4 py-3 flex flex-col gap-0.5">
            <span className="text-[#9eb3a2] text-[11px]">TRACE CLEARANCE</span>
            <span className="text-[#3fb950] tabular-nums">PASS · 6.2 mil min</span>
          </div>
          <div className="px-4 py-3 flex flex-col gap-0.5">
            <span className="text-[#9eb3a2] text-[11px]">BUS IMPEDANCE</span>
            <span className="text-[#3fb950] tabular-nums">PASS · 50.0 Ω ±2.1%</span>
          </div>
          <div className="px-4 py-3 flex flex-col gap-0.5">
            <span className="text-[#9eb3a2] text-[11px]">NETLIST CONNECTIVITY</span>
            <span className="text-[#00ffcc] tabular-nums">42 / 42 NETS OK</span>
          </div>
        </div>

        {/* Rule Validation Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-[#1c2e22] bg-[#18281e] text-[#9eb3a2]">
                <th className="py-2 px-4 font-normal">RULE ID</th>
                <th className="py-2 px-4 font-normal">CHECK CATEGORY</th>
                <th className="py-2 px-4 font-normal">VALIDATION CRITERIA</th>
                <th className="py-2 px-4 font-normal text-right">MEASURED</th>
                <th className="py-2 px-4 font-normal text-right">RESULT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c2e22]">
              {ERC_RULES.map((rule, idx) => {
                const isScanning = ercCheckingIdx === idx;
                const isAdvisory = rule.result === 'ADVISORY';
                return (
                  <tr
                    key={rule.id}
                    className={`transition-colors ${
                      isScanning ? 'bg-[#18281e]' : 'hover:bg-[#0b1610]'
                    }`}
                  >
                    <td
                      className="py-2.5 px-4 font-bold whitespace-nowrap"
                      style={{ color: isAdvisory ? '#facc15' : '#3fb950' }}
                    >
                      {rule.id}
                    </td>
                    <td className="py-2.5 px-4 text-[#d8e6da] whitespace-nowrap">{rule.category}</td>
                    <td className="py-2.5 px-4 text-[#9eb3a2]">{rule.criteria}</td>
                    <td className="py-2.5 px-4 text-right text-[#d8e6da] tabular-nums whitespace-nowrap">
                      {rule.measured}
                    </td>
                    <td
                      className="py-2.5 px-4 text-right font-bold whitespace-nowrap"
                      style={{ color: isScanning ? '#00ffcc' : isAdvisory ? '#facc15' : '#3fb950' }}
                    >
                      {isScanning ? 'CHECK' : rule.result}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Shutter Pulse Action Bar */}
      <section className="bg-[#0b1610] border border-[#3d5444] rounded-sm px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={triggerShutterPulse}
            disabled={isActive}
            className="h-9 px-4 inline-flex items-center gap-2 bg-[#18281e] text-[#00ffcc] border border-[#00ffcc] rounded-sm text-xs font-medium hover:bg-[#00ffcc] hover:text-[#040a06] disabled:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Test Shutter Pulse</span>
          </button>
          <div className="font-mono text-xs px-3 py-1.5 bg-[#101d15] border border-[#1c2e22] rounded-sm text-[#d8e6da]">
            {statusText}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-[#9eb3a2] tabular-nums">
          <span>
            Pulses: <strong className="text-[#d8e6da]">{String(pulseCount).padStart(4, '0')}</strong>
          </span>
          <span>
            Debounce: <strong className="text-[#3fb950]">15.0 ms</strong>
          </span>
          <span>
            SDIO: <strong className="text-[#00ffcc]">{sdioState}</strong>
          </span>
        </div>
      </section>
    </div>
  );
}
