import { SheetId } from '../data/engineeringData';

const STORAGE_KEYS = {
  qcChecks: 'vc2026_qc_checks_v1',
  sketches: 'vc2026_sketches_v1',
  sheetNotes: 'vc2026_sheet_notes_v1',
  overlayPrefs: 'vc2026_overlay_prefs_v1',
} as const;

export type QcState = Record<string, boolean>;
export type SketchMap = Partial<Record<SheetId, string>>;
export type SheetNotesMap = Partial<Record<SheetId, string>>;

export interface OverlayPrefs {
  visible: boolean;
  opacity: number;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadQcChecks(): QcState {
  return safeParse<QcState>(localStorage.getItem(STORAGE_KEYS.qcChecks), {});
}

export function saveQcChecks(checks: QcState): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.qcChecks, JSON.stringify(checks));
    return true;
  } catch {
    return false;
  }
}

export function loadSketches(): SketchMap {
  return safeParse<SketchMap>(localStorage.getItem(STORAGE_KEYS.sketches), {});
}

export function saveSketches(sketches: SketchMap): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEYS.sketches, JSON.stringify(sketches));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage limit reached. Try a smaller photo or remove an older sheet sketch.',
    };
  }
}

export function loadSheetNotes(): SheetNotesMap {
  return safeParse<SheetNotesMap>(localStorage.getItem(STORAGE_KEYS.sheetNotes), {});
}

export function saveSheetNotes(notes: SheetNotesMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.sheetNotes, JSON.stringify(notes));
  } catch {
    // Ignore quota failure on small notes
  }
}

export function loadOverlayPrefs(): OverlayPrefs {
  return safeParse<OverlayPrefs>(localStorage.getItem(STORAGE_KEYS.overlayPrefs), {
    visible: true,
    opacity: 85,
  });
}

export function saveOverlayPrefs(prefs: OverlayPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEYS.overlayPrefs, JSON.stringify(prefs));
  } catch {
    // Ignore storage error
  }
}

/**
 * Resizes and compresses an uploaded sketch photo to keep localStorage quota-safe
 * while preserving crisp pencil strokes and uppercase callout lettering.
 */
export function compressSketchImage(file: File, maxDimension = 1280, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('The selected image could not be decoded.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
