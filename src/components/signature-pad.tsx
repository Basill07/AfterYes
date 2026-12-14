"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

export type SignatureInput = { method: "drawn"; image: string } | { method: "typed"; name: string };

const signFont = () => getComputedStyle(document.documentElement).getPropertyValue("--font-sign").trim() || "cursive";

/** Draws a typed name in the signature font and returns a transparent PNG data URL. */
export async function renderTypedSignature(name: string): Promise<string> {
  const family = signFont();
  try {
    await document.fonts.load(`80px ${family}`);
  } catch {}
  const c = document.createElement("canvas");
  c.width = 900;
  c.height = 240;
  const g = c.getContext("2d")!;
  g.fillStyle = "#111113";
  g.textBaseline = "middle";
  let size = 110;
  g.font = `${size}px ${family}`;
  while (g.measureText(name).width > 820 && size > 40) g.font = `${(size -= 6)}px ${family}`;
  g.fillText(name, 40, 130);
  return c.toDataURL("image/png");
}

/** Signature in the typed font, used where no drawn image exists. */
export function SignatureMark({ name, image, className }: { name: string; image?: string; className?: string }) {
  if (image)
    // eslint-disable-next-line @next/next/no-img-element -- signature is a data URL
    return <img src={image} alt={`Signature of ${name}`} className={cx("h-16 w-auto max-w-full", className)} />;
  return <span className={cx("block font-signature text-[44px] leading-none text-ink", className)}>{name}</span>;
}

/** E-signature input: draw with a finger, pen or mouse, or type your name. */
export function SignaturePad({ name, onChange }: { name: string; onChange: (v: SignatureInput | null) => void }) {
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [typed, setTyped] = useState(name);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [inked, setInked] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    if (!c || mode !== "draw") return;
    const ratio = window.devicePixelRatio || 1;
    const { width, height } = c.getBoundingClientRect();
    c.width = width * ratio;
    c.height = height * ratio;
    const g = c.getContext("2d")!;
    g.scale(ratio, ratio);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#111113";
    g.lineWidth = 2.4;
  }, [mode]);

  useEffect(() => {
    if (mode === "type") onChange(typed.trim() ? { method: "typed", name: typed.trim() } : null);
    else onChange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the mode or typed name changes
  }, [mode, typed]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  function clear() {
    const c = canvas.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setInked(false);
    onChange(null);
  }

  const tab = (on: boolean) => cx("rounded-full px-3 py-1 text-[12px]", on ? "bg-ink font-semibold text-bg" : "text-mute hover:text-ink");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex rounded-full border border-line2 p-[3px]" role="tablist" aria-label="Signature method">
          <button type="button" role="tab" aria-selected={mode === "draw"} className={tab(mode === "draw")} onClick={() => setMode("draw")}>Draw</button>
          <button type="button" role="tab" aria-selected={mode === "type"} className={tab(mode === "type")} onClick={() => { setMode("type"); setInked(false); }}>Type</button>
        </div>
        {mode === "draw" && inked && <button type="button" onClick={clear} className="text-[12px] text-mute underline underline-offset-4 hover:text-ink">Clear</button>}
      </div>
      {mode === "draw" ? (
        <div className="relative">
          <canvas
            ref={canvas}
            aria-label="Draw your signature"
            className="h-36 w-full touch-none rounded-lg border border-dashed border-line2 bg-white"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              const g = e.currentTarget.getContext("2d")!;
              const [x, y] = pos(e);
              g.beginPath();
              g.moveTo(x, y);
              g.lineTo(x + 0.1, y + 0.1);
              g.stroke();
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const g = e.currentTarget.getContext("2d")!;
              const [x, y] = pos(e);
              g.lineTo(x, y);
              g.stroke();
            }}
            onPointerUp={(e) => {
              if (!drawing.current) return;
              drawing.current = false;
              setInked(true);
              onChange({ method: "drawn", image: e.currentTarget.toDataURL("image/png") });
            }}
          />
          {!inked && <span className="pointer-events-none absolute inset-0 grid place-items-center text-[13px] text-faint">Sign here with your mouse, finger or pen</span>}
          <span className="pointer-events-none absolute right-6 bottom-8 left-6 border-b border-line2" />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor="typed-sign" className="sr-only">Type your full name</label>
          <input id="typed-sign" value={typed} onChange={(e) => setTyped(e.target.value)} className="min-h-10 rounded-lg border border-line2 bg-white px-3 text-base text-ink" />
          <div className="grid h-24 place-items-center overflow-hidden rounded-lg border border-dashed border-line2 bg-white px-4">
            <SignatureMark name={typed || " "} />
          </div>
        </div>
      )}
    </div>
  );
}
