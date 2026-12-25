import { useEffect, useMemo, useState } from 'react';
import { Download, Copy, Check, X, FileText } from 'lucide-react';
import { README_MARKDOWN } from '../data/engineeringData';
import { buildStandaloneIndexHtml } from '../utils/exportSingleFile';
import { buildStandaloneVasukiCanvasHtml } from '../utils/exportVasukiCanvas';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedVasuki, setCopiedVasuki] = useState(false);
  const [copiedReadme, setCopiedReadme] = useState(false);

  const htmlBundle = useMemo(() => (isOpen ? buildStandaloneIndexHtml() : ''), [isOpen]);
  const vasukiBundle = useMemo(() => (isOpen ? buildStandaloneVasukiCanvasHtml() : ''), [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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

  const handleDownloadHtml = () => {
    const blob = new Blob([htmlBundle], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadVasuki = () => {
    const blob = new Blob([vasukiBundle], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vasuki-canvas.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadReadme = () => {
    const blob = new Blob([README_MARKDOWN], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#040a06]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export Single-File HTML for GitHub Pages"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0b1610] border border-[#3d5444] rounded-sm flex flex-col">
        <div className="border-b border-[#1c2e22] bg-[#040a06] px-5 py-3.5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#d8e6da]">
              Export for GitHub Pages (Vageswari-camera)
            </h2>
            <p className="text-xs text-[#9eb3a2]">
              Zero-dependency single-file <span className="font-mono text-[#00ffcc]">index.html</span> ready to commit into your repository root.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="h-8 w-8 inline-flex items-center justify-center border border-[#3d5444] rounded-sm text-[#9eb3a2] hover:text-[#d8e6da] hover:border-[#9eb3a2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Primary Single-File index.html Actions */}
          <div className="border border-[#1c2e22] bg-[#101d15] rounded-sm p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#d8e6da]">
                Standalone index.html (All 5 Departments + Trace Mode + BOM/QC)
              </span>
              <span className="font-mono text-[11px] text-[#9eb3a2] tabular-nums">
                {(htmlBundle.length / 1024).toFixed(1)} KB
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#00ffcc] text-[#040a06] rounded-sm text-xs font-semibold hover:brightness-105 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download index.html</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyText(htmlBundle, () => {
                    setCopiedHtml(true);
                    window.setTimeout(() => setCopiedHtml(false), 2000);
                  })
                }
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#18281e] border border-[#00ffcc] text-[#00ffcc] rounded-sm text-xs font-medium hover:bg-[#00ffcc] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedHtml ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedHtml ? 'Copied HTML' : 'Copy HTML Code'}</span>
              </button>
            </div>
          </div>

          {/* Standalone vasuki-canvas.html Export */}
          <div className="border border-[#1c2e22] bg-[#101d15] rounded-sm p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#d8e6da]">
                Vasuki Indicus AI Studio — vasuki-canvas.html (Linked with Back Button)
              </span>
              <span className="font-mono text-[11px] text-[#9eb3a2] tabular-nums">
                {(vasukiBundle.length / 1024).toFixed(1)} KB
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadVasuki}
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#238636] text-white border border-[#3fb950] rounded-sm text-xs font-semibold hover:bg-[#2ea043] transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download vasuki-canvas.html</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyText(vasukiBundle, () => {
                    setCopiedVasuki(true);
                    window.setTimeout(() => setCopiedVasuki(false), 2000);
                  })
                }
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#18281e] border border-[#3fb950] text-[#3fb950] rounded-sm text-xs font-medium hover:bg-[#3fb950] hover:text-[#040a06] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedVasuki ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedVasuki ? 'Copied Vasuki HTML' : 'Copy vasuki-canvas.html'}</span>
              </button>
            </div>
          </div>

          {/* README.md Export */}
          <div className="border border-[#1c2e22] bg-[#101d15] rounded-sm p-4 flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#d8e6da]">
              Repository Presentation README.md (Includes Portfolio Pitch)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadReadme}
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#18281e] border border-[#3d5444] text-[#d8e6da] rounded-sm text-xs font-medium hover:border-[#9eb3a2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download README.md</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void copyText(README_MARKDOWN, () => {
                    setCopiedReadme(true);
                    window.setTimeout(() => setCopiedReadme(false), 2000);
                  })
                }
                className="h-9 px-4 inline-flex items-center gap-2 bg-[#101d15] border border-[#3d5444] text-[#9eb3a2] rounded-sm text-xs font-medium hover:text-[#d8e6da] hover:border-[#9eb3a2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedReadme ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedReadme ? 'Copied README' : 'Copy README.md'}</span>
              </button>
            </div>
          </div>

          {/* Quick GitHub Pages Steps */}
          <div className="text-xs text-[#9eb3a2] leading-relaxed space-y-1 border-t border-[#1c2e22] pt-3">
            <p className="text-[#d8e6da] font-medium">Publish to GitHub Pages</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Place both <span className="font-mono text-[#d8e6da]">index.html</span> and <span className="font-mono text-[#3fb950]">vasuki-canvas.html</span> (plus <span className="font-mono text-[#d8e6da]">README.md</span>) in the root of <span className="font-mono text-[#58a6ff]">Vageswari-camera</span> and commit changes.</li>
              <li>In repository <strong className="text-[#d8e6da]">Settings → Pages</strong>, select branch <span className="font-mono text-[#d8e6da]">main</span> and folder <span className="font-mono text-[#d8e6da]">/ (root)</span>, then save.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
