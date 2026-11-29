"use client";

import { MessageCircle } from "lucide-react";
import Button from "@/components/ks/Button";
import { fitQty, totalQty, useDesignerStore } from "@/store/designerStore";
import { FITS, TSHIRT_COLOR_PRESETS, WHATSAPP_NUMBER } from "@/lib/constants";
import { estimate, estimateBreakdown, estimateTotal } from "@/lib/pricing";
import { areaOf, limitOf, printSizeCm } from "@/lib/printArea";
import type { Layer, LayerKind } from "@/types/designer";

const sizeText = (side: string, kind: LayerKind, layer?: Layer) => {
  if (!layer?.aspect) return null;
  const cm = printSizeCm(layer.size, layer.aspect, areaOf(layer.full), limitOf(kind));
  return `${side} ${kind} ${cm.width} × ${cm.height} cm`;
};

export function OrderSummary() {
  const baseColor = useDesignerStore((s) => s.baseColor);
  const sizes = useDesignerStore((s) => s.sizes);
  const layers = useDesignerStore((s) => s.layers);

  const qty = totalQty(sizes);
  // A removed layer can leave an empty slot behind, so count layers, not keys
  const hasFront = Object.values(layers.front).some(Boolean);
  const hasBack = Object.values(layers.back).some(Boolean);
  // Front + back price only when both sides are printed; a back-only shirt is one side
  const result = estimate(qty, hasFront && hasBack);

  const printSizes = (["front", "back"] as const).flatMap((side) =>
    [sizeText(side, "design", layers[side].design), sizeText(side, "logo", layers[side].logo)].filter(
      (t): t is string => t !== null
    )
  );

  const colourName = TSHIRT_COLOR_PRESETS.find((c) => c.hex === baseColor)?.label ?? baseColor;
  // One line per fit that has shirts, e.g. "Men's sizes: M × 2, L × 1"
  const sizeLines = FITS.filter(({ id }) => fitQty(sizes, id) > 0).map(
    ({ id, label, sizes: fitSizes }) =>
      `${label} sizes: ` +
      fitSizes
        .filter((size) => (sizes[id][size] ?? 0) > 0)
        .map((size) => `${size} × ${sizes[id][size]}`)
        .join(", ")
  );
  const sidesLine = hasFront && hasBack ? "front and back" : hasBack ? "back only" : "front only";

  const message = [
    "Hi! I used the KS Web & Wear designer and I'd like to order.",
    `Shirt colour: ${colourName}`,
    ...(sizeLines.length ? sizeLines : ["Sizes: not chosen yet"]),
    `Print: ${sidesLine}`,
    ...(printSizes.length ? [`Print size (approx.): ${printSizes.join(", ")}`] : []),
    `Estimate: ${estimateTotal(result)} (${estimateBreakdown(result)})`,
    "I confirm I own or have permission to use this artwork.",
  ].join("\n");
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-col gap-4 bg-ks-fog p-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="ks-label text-ks-muted">Estimate</span>
          <span className="text-sm text-ks-body">{estimateBreakdown(result)}</span>
        </div>
        <span className="ks-display text-4xl leading-none" aria-live="polite">
          {estimateTotal(result)}
        </span>
      </div>
      <Button href={href} size="lg" className="w-full" icon={<MessageCircle size={20} aria-hidden="true" />}>
        Send order on WhatsApp
      </Button>
      <p className="text-center text-[13px] leading-normal text-ks-muted">
        Your design stays on your device until you send it. We reply with a proof before printing.
      </p>
      <p className="text-center text-[13px] leading-normal text-ks-muted">
        By sending an order you confirm you own or have permission to use the artwork, including any logos, club
        badges or trademarks. Licences are your responsibility.
      </p>
    </div>
  );
}
