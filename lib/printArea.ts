import type { ActiveView, LayerKind } from "@/types/designer";

/**
 * Real-world scale of the shirt model. The body is ~0.87 model units across the
 * chest, which is roughly the visible front of an adult M/L tee (~42 cm), so
 * 1 model unit ≈ 48 cm. Used to keep print areas to sizes we can actually press.
 */
export const CM_PER_UNIT = 48;

/** Largest print we press as standard on an adult tee (A3-ish), and the oversize option */
export const PRINT_MAX_CM = { width: 30, height: 40 };
export const OVERSIZE_MAX_CM = { width: 35, height: 45 };
/** A logo is a small chest or sleeve mark, so it tops out well below the print area */
export const LOGO_MAX_CM = { width: 15, height: 15 };

// Top of the print area sits a few cm below the neckline
const PRINT_TOP = 0.6;
const OVERSIZE_TOP = 0.62;

const areaFromCm = (cm: { width: number; height: number }, top: number) => {
  const halfW = cm.width / 2 / CM_PER_UNIT;
  return { left: -halfW, right: halfW, bottom: top - cm.height / CM_PER_UNIT, top };
};

// Printable rectangle on the shirt, in model units (shirt is ~1.8 wide incl. sleeves, ~1.9 tall)
export const PRINT_AREA = areaFromCm(PRINT_MAX_CM, PRINT_TOP);

// Oversize print: bigger than standard but still pressable in one go (not the whole panel)
export const FULL_AREA = areaFromCm(OVERSIZE_MAX_CM, OVERSIZE_TOP);

export type Area = typeof PRINT_AREA;
export const areaOf = (full: boolean): Area => (full ? FULL_AREA : PRINT_AREA);

// Extra size cap for a layer kind, in model units, on top of fitting the print area
export type Limit = { width: number; height: number };
const LOGO_LIMIT: Limit = { width: LOGO_MAX_CM.width / CM_PER_UNIT, height: LOGO_MAX_CM.height / CM_PER_UNIT };
export const limitOf = (kind: LayerKind): Limit | undefined => (kind === "logo" ? LOGO_LIMIT : undefined);

export const areaCenter = (a: Area) => ({ x: (a.left + a.right) / 2, y: (a.bottom + a.top) / 2 });

export const MIN_LAYER_SIZE = 0.1;

export const DEFAULT_LAYER: Record<LayerKind, Record<ActiveView, { size: number; x: number; y: number }>> = {
  design: {
    front: { size: 0.7, x: 0, y: 0.175 },
    back: { size: 0.7, x: 0, y: 0.175 },
  },
  logo: {
    front: { size: 0.6, x: 0.18, y: 0.45 },
    back: { size: 0.6, x: 0, y: 0.45 },
  },
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Width at size = 1: the biggest the image can be while fitting the print area (and the limit, if any) */
export function maxFitWidth(aspect: number, area: Area = PRINT_AREA, limit?: Limit) {
  const fit = Math.min(area.right - area.left, (area.top - area.bottom) * aspect);
  return limit ? Math.min(fit, limit.width, limit.height * aspect) : fit;
}

export function layerWidth(size: number, aspect: number, area: Area = PRINT_AREA, limit?: Limit) {
  return clamp(size, MIN_LAYER_SIZE, 1) * maxFitWidth(aspect, area, limit);
}

/** Keep a w×h box centred near (x, y) fully inside the print area */
export function clampCenter(x: number, y: number, w: number, h: number, area: Area = PRINT_AREA) {
  return {
    x: clamp(x, area.left + w / 2, area.right - w / 2),
    y: clamp(y, area.bottom + h / 2, area.top - h / 2),
  };
}

/** Widest the layer can grow around (x, y) without leaving the print area */
export function maxWidthAround(x: number, y: number, aspect: number, area: Area = PRINT_AREA) {
  const halfW = Math.min(area.right - x, x - area.left);
  const halfH = Math.min(area.top - y, y - area.bottom);
  return Math.max(0, Math.min(2 * halfW, 2 * halfH * aspect));
}

/** Printed size in cm (rounded) for a layer of this size and image aspect */
export function printSizeCm(size: number, aspect: number, area: Area = PRINT_AREA, limit?: Limit) {
  const w = layerWidth(size, aspect, area, limit);
  return { width: Math.round(w * CM_PER_UNIT), height: Math.round((w / aspect) * CM_PER_UNIT) };
}
