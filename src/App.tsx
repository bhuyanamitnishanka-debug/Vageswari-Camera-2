import { useState } from 'react';
import { Download, Maximize2, Sparkles } from 'lucide-react';
import {
  DepartmentId,
  DEPARTMENTS,
  SheetId,
} from './data/engineeringData';
import {
  loadOverlayPrefs,
  loadQcChecks,
  loadSheetNotes,
  loadSketches,
  OverlayPrefs,
  QcState,
  saveOverlayPrefs,
  saveQcChecks,
  saveSheetNotes,
  saveSketches,
  SheetNotesMap,
  SketchMap,
} from './utils/storage';
import OpticalTab from './components/OpticalTab';
import FoundryTab from './components/FoundryTab';
import ElectronicsTab from './components/ElectronicsTab';
import AssemblyTab from './components/AssemblyTab';
import SketchQcTab from './components/SketchQcTab';
import TraceModal from './components/TraceModal';
import ExportModal from './components/ExportModal';
import VasukiCanvasStudio from './components/VasukiCanvasStudio';

export default function App() {
  const [activeTab, setActiveTab] = useState<DepartmentId>('optical');
  const [lensOffsetMm, setLensOffsetMm] = useState<number>(0);
  const [assemblyProgress, setAssemblyProgress] = useState<number>(0);

  // Offline localStorage-backed state
  const [sketches, setSketches] = useState<SketchMap>(() => loadSketches());
  const [sheetNotes, setSheetNotes] = useState<SheetNotesMap>(() => loadSheetNotes());
  const [overlayPrefs, setOverlayPrefs] = useState<OverlayPrefs>(() => loadOverlayPrefs());
  const [qcChecks, setQcChecks] = useState<QcState>(() => loadQcChecks());

  // Modals
  const [traceOpen, setTraceOpen] = useState(false);
  const [traceSheet, setTraceSheet] = useState<SheetId>('VC-2026-04');
  const [exportOpen, setExportOpen] = useState(false);
  const [vasukiOpen, setVasukiOpen] = useState(false);

  const currentDept = DEPARTMENTS.find((d) => d.id === activeTab) ?? DEPARTMENTS[0];

  const handleSaveSketch = (sheetId: SheetId, dataUrl: string) => {
    const next = { ...sketches, [sheetId]: dataUrl };
    const result = saveSketches(next);
    if (result.ok) {
      setSketches(next);
    }
    return result;
  };

  const handleRemoveSketch = (sheetId: SheetId) => {
    const next = { ...sketches };
    delete next[sheetId];
    setSketches(next);
    saveSketches(next);
  };

  const handleUpdateNote = (sheetId: SheetId, note: string) => {
    const next = { ...sheetNotes, [sheetId]: note };
    setSheetNotes(next);
    saveSheetNotes(next);
  };

  const handleUpdateOverlayPrefs = (prefs: OverlayPrefs) => {
    setOverlayPrefs(prefs);
    saveOverlayPrefs(prefs);
  };

  const handleToggleQc = (id: string) => {
    const next = { ...qcChecks, [id]: !qcChecks[id] };
    setQcChecks(next);
    saveQcChecks(next);
  };

  const handleResetQc = () => {
    setQcChecks({});
    saveQcChecks({});
  };

  const openTraceForSheet = (sheetId: SheetId) => {
    setTraceSheet(sheetId);
    setTraceOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050d08] text-[#d8e6da] cad-blueprint-grid">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#040a06]/95 backdrop-blur-sm border-b border-[#3d5444]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('optical')}
            className="text-base font-bold tracking-tight text-[#d8e6da] hover:text-[#00ffcc] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Vageswari-Camera
          </button>

          {/* Zone 2: 5 Concise Single-Line Department Tabs */}
          <nav
            aria-label="Engineering Departments"
            className="hidden md:flex items-center gap-1 lg:gap-2 overflow-x-auto"
          >
            {DEPARTMENTS.map((dept) => {
              const active = !vasukiOpen && activeTab === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    setVasukiOpen(false);
                    setActiveTab(dept.id);
                  }}
                  className={`px-3 py-1.5 text-sm font-medium rounded-sm border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#00ffcc] border-[#00ffcc]'
                      : 'text-[#9eb3a2] border-transparent hover:text-[#d8e6da]'
                  }`}
                >
                  {dept.navLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Studio Switch + Primary Export */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setVasukiOpen((v) => !v)}
              className={`h-9 px-3 inline-flex items-center gap-1.5 rounded-sm text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                vasukiOpen
                  ? 'bg-[#2ea043] text-white border-[#3fb950]'
                  : 'bg-[#102416] text-[#3fb950] border-[#3fb950] hover:bg-[#238636] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Vasuki AI</span>
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#18281e] text-[#00ffcc] border border-[#00ffcc] rounded-sm text-xs font-semibold hover:bg-[#00ffcc] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export HTML</span>
            </button>
          </div>
        </div>

        {/* Mobile Scrollable Tab Strip */}
        <nav
          aria-label="Engineering Departments Mobile"
          className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto border-t border-[#1c2e22]"
        >
          {DEPARTMENTS.map((dept) => {
            const active = !vasukiOpen && activeTab === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => {
                  setVasukiOpen(false);
                  setActiveTab(dept.id);
                }}
                className={`px-3 py-2 text-xs font-medium rounded-sm border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#00ffcc] border-[#00ffcc]'
                    : 'text-[#9eb3a2] border-transparent'
                }`}
              >
                {dept.navLabel}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Engineering Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {vasukiOpen ? (
          <VasukiCanvasStudio onBack={() => setVasukiOpen(false)} />
        ) : (
          <>
            {/* Active Department Title Block & Trace Mode Shortcut */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1c2e22] pb-4">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#9eb3a2]">
                  <span>DWG NO: VC-2026-A1</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: currentDept.accentHex }}>{currentDept.dwgNo}</span>
                  <span aria-hidden="true">·</span>
                  <span>Tol. ±0.05 mm</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#d8e6da] text-balance">
                  {currentDept.title}
                </h1>
                <p className="text-sm text-[#9eb3a2] max-w-2xl">{currentDept.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => openTraceForSheet(currentDept.dwgNo)}
                className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#101d15] border border-[#3d5444] text-[#d8e6da] rounded-sm text-xs font-medium hover:border-[#00ffcc] hover:text-[#00ffcc] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Trace Sheet ({currentDept.dwgNo})</span>
              </button>
            </div>

            {/* Department Content */}
            {activeTab === 'optical' && (
              <OpticalTab
                lensOffsetMm={lensOffsetMm}
                onChangeLensOffset={setLensOffsetMm}
              />
            )}

            {activeTab === 'foundry' && <FoundryTab />}

            {activeTab === 'electronics' && <ElectronicsTab />}

            {activeTab === 'assembly' && (
              <AssemblyTab
                progress={assemblyProgress}
                onChangeProgress={setAssemblyProgress}
              />
            )}

            {activeTab === 'studio' && (
              <SketchQcTab
                sketches={sketches}
                onSaveSketch={handleSaveSketch}
                onRemoveSketch={handleRemoveSketch}
                overlayPrefs={overlayPrefs}
                onUpdateOverlayPrefs={handleUpdateOverlayPrefs}
                sheetNotes={sheetNotes}
                onUpdateNote={handleUpdateNote}
                qcChecks={qcChecks}
                onToggleQc={handleToggleQc}
                onResetQc={handleResetQc}
                onOpenTraceMode={openTraceForSheet}
              />
            )}
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1c2e22] bg-[#040a06] mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9eb3a2]">
          <span>
            Vageswari-Camera (DWG NO: VC-2026-A1) · Designed &amp; Engineered by Amit Nishanka Bhuyan
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => openTraceForSheet(currentDept.dwgNo)}
              className="hover:text-[#00ffcc] transition-colors cursor-pointer"
            >
              Print Trace Frames
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="hover:text-[#00ffcc] transition-colors cursor-pointer"
            >
              GitHub Pages Export
            </button>
          </div>
        </div>
      </footer>

      {/* Full-Screen High-Contrast White Trace / Print Mode */}
      <TraceModal
        isOpen={traceOpen}
        activeSheet={traceSheet}
        onSelectSheet={setTraceSheet}
        onClose={() => setTraceOpen(false)}
      />

      {/* Single-File GitHub Pages HTML & README Export Modal */}
      <ExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
