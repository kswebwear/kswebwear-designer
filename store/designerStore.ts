import { create } from "zustand";
import type { ActiveView, DesignerActions, DesignerState, Fit, Layer, LayerKind } from "@/types/designer";
import { DEFAULT_COLOR } from "@/lib/constants";
import { DEFAULT_LAYER } from "@/lib/printArea";

type DesignerStore = DesignerState & DesignerActions;

export const useDesignerStore = create<DesignerStore>((set, get) => {
  const setLayer = (side: ActiveView, kind: LayerKind, layer: Layer | undefined) => {
    const previous = get().layers[side][kind];
    if (previous && previous.url !== layer?.url) URL.revokeObjectURL(previous.url);
    set((s) => {
      const next = { ...s.layers[side] };
      if (layer) next[kind] = layer;
      else delete next[kind];
      return { layers: { ...s.layers, [side]: next } };
    });
  };

  return {
    baseColor: DEFAULT_COLOR,
    layers: { front: {}, back: {} },
    activeView: "front",
    isLoading: true,
    fit: "mens",
    sizes: {
      mens: { S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
      womens: { S: 0, M: 0, L: 0, XL: 0, "2XL": 0 },
    },

    setBaseColor: (color) => set({ baseColor: color }),

    setLayerImage: (side, kind, url, fileName) =>
      setLayer(side, kind, { url, fileName, full: false, ...DEFAULT_LAYER[kind][side] }),

    updateLayer: (side, kind, patch) => {
      const layer = get().layers[side][kind];
      if (layer) setLayer(side, kind, { ...layer, ...patch });
    },

    clearLayer: (side, kind) => setLayer(side, kind, undefined),

    setActiveView: (view) => set({ activeView: view }),

    setIsLoading: (loading) => set({ isLoading: loading }),

    setFit: (fit) => set({ fit }),

    setSize: (fit, size, qty) =>
      set((s) => ({ sizes: { ...s.sizes, [fit]: { ...s.sizes[fit], [size]: Math.max(0, qty) } } })),
  };
});

export const fitQty = (sizes: DesignerState["sizes"], fit: Fit) =>
  Object.values(sizes[fit]).reduce((sum, n) => sum + n, 0);

export const totalQty = (sizes: DesignerState["sizes"]) => fitQty(sizes, "mens") + fitQty(sizes, "womens");
