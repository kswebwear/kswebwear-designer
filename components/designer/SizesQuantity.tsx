"use client";

import { Minus, Plus } from "lucide-react";
import { fitQty, useDesignerStore } from "@/store/designerStore";
import { FITS } from "@/lib/constants";

const stepper = "flex min-h-ks-tap flex-1 items-center justify-center bg-transparent text-ks-ink hover:bg-ks-fog";

export function SizesQuantity() {
  const fit = useDesignerStore((s) => s.fit);
  const sizes = useDesignerStore((s) => s.sizes);
  const setFit = useDesignerStore((s) => s.setFit);
  const setSize = useDesignerStore((s) => s.setSize);

  const { label: fitLabel, sizes: fitSizes } = FITS.find((f) => f.id === fit) ?? FITS[0];

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Shirt fit" className="flex border border-ks-line bg-ks-paper p-1">
        {FITS.map(({ id, label }) => {
          const count = fitQty(sizes, id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => setFit(id)}
              aria-pressed={fit === id}
              className={[
                "min-h-ks-tap flex-1 px-2 text-[15px] font-bold",
                fit === id ? "bg-ks-ink text-ks-paper" : "bg-transparent text-ks-ink hover:bg-ks-fog",
              ].join(" ")}
            >
              {label}
              {count > 0 && ` · ${count}`}
            </button>
          );
        })}
      </div>
      <div className={`grid gap-1.5 ${fitSizes.length === 6 ? "grid-cols-6" : "grid-cols-5"}`}>
        {fitSizes.map((size) => {
          const count = sizes[fit][size] ?? 0;
          return (
            <div key={size} className="flex flex-col items-center border border-ks-line">
              <span className="ks-label pt-2 text-ks-muted">{size}</span>
              <span
                className="py-0.5 text-xl font-extrabold"
                aria-live="polite"
                aria-label={`${fitLabel} ${size} quantity`}
              >
                {count}
              </span>
              <div className="flex w-full border-t border-ks-line">
                <button
                  type="button"
                  onClick={() => setSize(fit, size, count - 1)}
                  aria-label={`One fewer ${fitLabel} ${size}`}
                  className={`${stepper} border-r border-ks-line`}
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSize(fit, size, count + 1)}
                  aria-label={`One more ${fitLabel} ${size}`}
                  className={stepper}
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-[13px] leading-normal text-ks-muted">
        Mixed order? Add sizes under each fit. They all go in the one message. Youth sizes are kids&apos; 4 to 14.
      </p>
    </div>
  );
}
