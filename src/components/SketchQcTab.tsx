import { useRef, useState } from 'react';
import { Upload, Grid3X3, Maximize2, Trash2, Check, Film } from 'lucide-react';
import {
  BOM_ITEMS,
  COLOR_PENCIL_KEY,
  QC_ITEMS,
  REFERENCE_VIDEO_PATH,
  SheetId,
  TRACE_SHEETS,
} from '../data/engineeringData';
import {
  compressSketchImage,
  OverlayPrefs,
  QcState,
  SheetNotesMap,
  SketchMap,
} from '../utils/storage';

interface SketchQcTabProps {
  sketches: SketchMap;
  onSaveSketch: (sheetId: SheetId, dataUrl: string) => { ok: boolean; error?: string };
  onRemoveSketch: (sheetId: SheetId) => void;
  overlayPrefs: OverlayPrefs;
  onUpdateOverlayPrefs: (prefs: OverlayPrefs) => void;
  sheetNotes: SheetNotesMap;
  onUpdateNote: (sheetId: SheetId, note: string) => void;
  qcChecks: QcState;
  onToggleQc: (id: string) => void;
  onResetQc: () => void;
  onOpenTraceMode: (sheetId: SheetId) => void;
}

export default function SketchQcTab({
  sketches,
  onSaveSketch,
  onRemoveSketch,
  overlayPrefs,
  onUpdateOverlayPrefs,
  sheetNotes,
  onUpdateNote,
  qcChecks,
  onToggleQc,
  onResetQc,
  onOpenTraceMode,
}: SketchQcTabProps) {
  const [activeSheet, setActiveSheet] = useState<SheetId>('VC-2026-04');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentSketch = sketches[activeSheet];
  const currentSheetMeta = TRACE_SHEETS.find((s) => s.id === activeSheet) ?? TRACE_SHEETS[3];

  const passedCount = QC_ITEMS.filter((item) => Boolean(qcChecks[item.id])).length;
  const allPassed = passedCount === QC_ITEMS.length;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const compressed = await compressSketchImage(file);
      const res = onSaveSketch(activeSheet, compressed);
      if (!res.ok) {
        setUploadError(res.error ?? 'Could not save sketch image.');
      } else if (!overlayPrefs.visible) {
        onUpdateOverlayPrefs({ ...overlayPrefs, visible: true });
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Drawing-Book Sketch Alignment & Trace Studio */}
      <section className="bg-[#0b1610] border border-[#3d5444] rounded-sm overflow-hidden">
        {/* Studio Header & Controls */}
        <div className="border-b border-[#1c2e22] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-base font-semibold text-[#d8e6da]">
              Drawing-Book Sketch Alignment &amp; Trace Studio
            </h2>
            <p className="text-xs text-[#9eb3a2]">
              Upload a photo of your colored-pencil sketch to align it with the CAD registration grid, saved locally for offline GitHub Pages use.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#101d15] border border-[#58a6ff] text-[#58a6ff] rounded-sm text-xs font-medium hover:bg-[#58a6ff] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{currentSketch ? 'Replace Photo' : 'Upload Sketch'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateOverlayPrefs({ ...overlayPrefs, visible: !overlayPrefs.visible })
              }
              className={`h-9 px-3 inline-flex items-center gap-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                overlayPrefs.visible
                  ? 'bg-[#18281e] border-[#00ffcc] text-[#00ffcc]'
                  : 'bg-[#101d15] border-[#3d5444] text-[#9eb3a2] hover:text-[#d8e6da]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Grid Overlay</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenTraceMode(activeSheet)}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#3fb950] border border-[#3fb950] text-[#040a06] rounded-sm text-xs font-semibold hover:brightness-110 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Open Trace Mode</span>
            </button>
          </div>
        </div>

        {/* Sheet Selector Bar (All 5 Sheets) */}
        <div className="border-b border-[#1c2e22] bg-[#040a06] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TRACE_SHEETS.map((sheet) => {
              const hasPhoto = Boolean(sketches[sheet.id]);
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => {
                    setActiveSheet(sheet.id);
                    setUploadError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSheet === sheet.id
                      ? 'bg-[#18281e] border-[#facc15] text-[#facc15] font-bold'
                      : 'bg-[#0b1610] border-[#1c2e22] text-[#9eb3a2] hover:border-[#3d5444] hover:text-[#d8e6da]'
                  }`}
                >
                  {sheet.shortLabel}
                  {hasPhoto ? ' ✓' : ''}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 text-xs text-[#9eb3a2]">
            <label htmlFor="grid-opacity-slider" className="whitespace-nowrap">
              Grid Opacity
            </label>
            <input
              id="grid-opacity-slider"
              type="range"
              min={20}
              max={100}
              step={5}
              value={overlayPrefs.opacity}
              onChange={(e) =>
                onUpdateOverlayPrefs({ ...overlayPrefs, opacity: parseInt(e.target.value, 10) })
              }
              className="cad-slider w-24"
            />
            <span className="font-mono tabular-nums w-9 text-right">{overlayPrefs.opacity}%</span>
          </div>
        </div>

        {/* Workspace Grid: Left Sketch Viewer + Right Color Pencil Key & Reference Video */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Uploaded Sketch Canvas + Alignment Overlay */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`relative min-h-[360px] rounded-sm border border-dashed flex items-center justify-center overflow-hidden bg-[#040a06] transition-colors ${
                isDragging ? 'border-[#00ffcc] bg-[#0b1c14]' : 'border-[#3d5444]'
              }`}
            >
              {currentSketch ? (
                <img
                  src={currentSketch}
                  alt={`Uploaded hand-drawn sketch for ${currentSheetMeta.id}`}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[460px] object-contain block"
                />
              ) : (
                <div className="p-8 text-center flex flex-col items-center gap-3 max-w-md">
                  <Upload className="w-8 h-8 text-[#58a6ff]" />
                  <p className="text-sm font-medium text-[#d8e6da]">
                    Drop a photo of sheet {currentSheetMeta.id} here
                  </p>
                  <p className="text-xs text-[#9eb3a2] leading-relaxed">
                    Match the four corner (+) registration marks from your drawing book to align physical pencil drawings directly with the CAD layout.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 h-9 px-4 bg-[#18281e] border border-[#58a6ff] text-[#58a6ff] rounded-sm text-xs font-medium hover:bg-[#58a6ff] hover:text-[#040a06] transition-colors cursor-pointer"
                  >
                    Choose Image File
                  </button>
                </div>
              )}

              {/* Toggleable SVG CAD Alignment Grid Overlay */}
              {overlayPrefs.visible && (
                <svg
                  viewBox="0 0 800 500"
                  style={{ opacity: overlayPrefs.opacity / 100 }}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <rect x="18" y="18" width="764" height="464" fill="none" stroke="#00ffcc" strokeWidth="1.8" strokeDasharray="8 4" />
                  <text x="24" y="38" fill="#ff4d4f" fontSize="18" fontFamily="monospace" fontWeight="700">+</text>
                  <text x="763" y="38" fill="#ff4d4f" fontSize="18" fontFamily="monospace" fontWeight="700">+</text>
                  <text x="24" y="474" fill="#ff4d4f" fontSize="18" fontFamily="monospace" fontWeight="700">+</text>
                  <text x="763" y="474" fill="#ff4d4f" fontSize="18" fontFamily="monospace" fontWeight="700">+</text>
                  <line x1="18" y1="250" x2="782" y2="250" stroke="#00ffcc" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="400" y1="18" x2="400" y2="482" stroke="#00ffcc" strokeWidth="1" strokeDasharray="4 4" />
                  <line x1="18" y1="72" x2="782" y2="72" stroke="#58a6ff" strokeWidth="1" />
                  <line x1="600" y1="72" x2="600" y2="416" stroke="#58a6ff" strokeWidth="1" />
                  <line x1="18" y1="416" x2="782" y2="416" stroke="#58a6ff" strokeWidth="1" />
                  <text x="32" y="54" fill="#00ffcc" fontSize="11" fontFamily="monospace">
                    {currentSheetMeta.id} · {currentSheetMeta.deptName}
                  </text>
                </svg>
              )}

              {currentSketch && (
                <button
                  type="button"
                  onClick={() => onRemoveSketch(activeSheet)}
                  aria-label="Remove uploaded sketch photo"
                  className="absolute top-3 right-3 h-8 px-2.5 inline-flex items-center gap-1 bg-[#040a06]/90 border border-[#ff4d4f] text-[#ff4d4f] rounded-sm text-xs hover:bg-[#ff4d4f] hover:text-[#040a06] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {uploadError && (
              <p className="text-xs text-[#ff4d4f] font-medium" role="alert">
                {uploadError}
              </p>
            )}

            {/* Per-Sheet Drawing Notes */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sheet-notes" className="text-xs font-medium text-[#9eb3a2]">
                Shop-Floor Notes for {currentSheetMeta.id}
              </label>
              <textarea
                id="sheet-notes"
                rows={2}
                value={sheetNotes[activeSheet] ?? ''}
                onChange={(e) => onUpdateNote(activeSheet, e.target.value)}
                placeholder="Record caliper checks, tolerance callouts, or revision notes for this drawing sheet..."
                className="w-full bg-[#040a06] border border-[#3d5444] rounded-sm px-3 py-2 text-xs text-[#d8e6da] placeholder:text-[#9eb3a2]/60 focus:outline-none focus:border-[#00ffcc]"
              />
            </div>
          </div>

          {/* Right: Color Pencil Legend & Reference Video */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-[#101d15] border border-[#1c2e22] rounded-sm p-4 flex flex-col gap-3">
              <div className="border-b border-[#1c2e22] pb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#d8e6da]">Color Pencil Key</h3>
                <span className="font-mono text-[11px] text-[#9eb3a2]">All 5 Sheets</span>
              </div>
              <ul className="flex flex-col gap-2.5 text-xs">
                {COLOR_PENCIL_KEY.map((item) => (
                  <li key={item.name} className="flex items-start gap-2.5">
                    <span
                      className="w-3 h-3 rounded-[2px] mt-0.5 shrink-0 border border-[#040a06]"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="font-medium text-[#d8e6da]">
                        {item.name} — {item.meaning}
                      </span>
                      <span className="text-[11px] text-[#9eb3a2]">{item.usage}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#1c2e22] pt-2.5 text-[11px] text-[#9eb3a2] space-y-1 font-mono">
                <p>✓ Left-to-Right [1] → [5] flow</p>
                <p>✓ Ruler-straight leader arrows</p>
                <p>✓ Uppercase block-letter callouts</p>
                <p>✓ Four corner (+) registration marks</p>
              </div>
            </div>

            <div className="bg-[#101d15] border border-[#1c2e22] rounded-sm p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#d8e6da]">
                <Film className="w-3.5 h-3.5 text-[#facc15]" />
                <span>Drawing-Book Video Reference</span>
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
            </div>
          </div>
        </div>
      </section>

      {/* Master Bill of Materials (BOM) Table */}
      <section className="bg-[#0b1610] border border-[#3d5444] rounded-sm overflow-hidden">
        <div className="border-b border-[#1c2e22] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#d8e6da]">
              Master Bill of Materials (BOM)
            </h2>
            <p className="text-xs text-[#9eb3a2]">
              Complete component materials, metallurgy tolerances, and pencil color keys for DWG NO: VC-2026-A1.
            </p>
          </div>
          <span className="font-mono text-xs text-[#f0883e]">5 Sub-Assemblies</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1c2e22] bg-[#040a06] text-[#9eb3a2] font-mono">
                <th className="py-3 px-4 font-normal">Part ID</th>
                <th className="py-3 px-4 font-normal">Component Name</th>
                <th className="py-3 px-4 font-normal">Material / Spec</th>
                <th className="py-3 px-4 font-normal">Manufacturing Method</th>
                <th className="py-3 px-4 font-normal">Tolerance</th>
                <th className="py-3 px-4 font-normal">Color Key</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1c2e22]">
              {BOM_ITEMS.map((item) => (
                <tr key={item.id} className="hover:bg-[#101d15] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#d8e6da] whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#d8e6da] whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="py-3 px-4 text-[#9eb3a2]">{item.material}</td>
                  <td className="py-3 px-4 text-[#9eb3a2]">{item.process}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#d8e6da] whitespace-nowrap">
                    {item.tolerance}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono" style={{ color: item.colorHex }}>
                    ■ {item.colorName}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Quality Control (QC) Sign-Off Checklist */}
      <section className="bg-[#0b1610] border border-[#3d5444] rounded-sm p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1c2e22] pb-3">
          <div>
            <h2 className="text-base font-semibold text-[#d8e6da]">
              Final Quality Control (QC) Sign-Off Checklist
            </h2>
            <p className="text-xs text-[#9eb3a2]">
              Inspection states persist automatically in browser local storage.
            </p>
          </div>
          {passedCount > 0 && (
            <button
              type="button"
              onClick={onResetQc}
              className="h-8 px-3 text-xs text-[#9eb3a2] bg-[#101d15] border border-[#3d5444] rounded-sm hover:text-[#d8e6da] hover:border-[#9eb3a2] transition-colors cursor-pointer"
            >
              Reset Checks
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {QC_ITEMS.map((item) => {
            const checked = Boolean(qcChecks[item.id]);
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-3.5 rounded-sm border transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#102416] border-[#3fb950]'
                    : 'bg-[#101d15] border-[#1c2e22] hover:border-[#3d5444]'
                }`}
              >
                <span className="mt-0.5 relative flex items-center justify-center shrink-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleQc(item.id)}
                    className="sr-only"
                  />
                  <span
                    className={`w-4 h-4 rounded-[2px] border flex items-center justify-center transition-colors ${
                      checked
                        ? 'bg-[#3fb950] border-[#3fb950] text-[#040a06]'
                        : 'bg-[#040a06] border-[#3d5444]'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </span>
                <span className="flex flex-col gap-0.5 text-xs">
                  <span className="font-semibold text-[#d8e6da]">
                    {item.code} ({item.department})
                  </span>
                  <span className="text-[#9eb3a2] leading-relaxed">{item.criteria}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div
          role="status"
          className={`px-4 py-3 rounded-sm border font-mono text-xs font-bold flex flex-wrap items-center justify-between gap-2 ${
            allPassed
              ? 'bg-[#102416] border-[#3fb950] text-[#3fb950]'
              : 'bg-[#1c160b] border-[#f0883e] text-[#f0883e]'
          }`}
        >
          <span>
            {allPassed
              ? 'STATUS: APPROVED FOR PRODUCTION (4 / 4 Checks Passed)'
              : `STATUS: PENDING INSPECTION (${passedCount} / ${QC_ITEMS.length} Checks Passed)`}
          </span>
          <span className="font-normal text-[#9eb3a2]">DWG NO: VC-2026-A1</span>
        </div>
      </section>
    </div>
  );
}
