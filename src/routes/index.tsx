import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BlankLogo } from "@/components/BlankLogo";
import lookBlack from "@/assets/blank_look.jpg.asset.json";
import lookWhite from "@/assets/blank_look_white.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Blank — bitta style, oq va qora" },
      { name: "description", content: "Futbolka, sport shim va krossovka — o'z Blank obrazingizni yig'ing." },
      { property: "og:title", content: "Blank — bitta style, oq va qora" },
      { property: "og:description", content: "Futbolka, sport shim va krossovka — o'z Blank obrazingizni yig'ing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Kind = "tee" | "pants" | "shoes";
type Color = "black" | "white";
const KINDS: { kind: Kind; name: string; note: string; price: number; from: number; to: number; sizes: string[] }[] = [
  { kind: "tee", name: "futbolka", note: "Oversize, og'ir paxta", price: 189000, from: 0, to: 47, sizes: ["S", "M", "L", "XL", "XXL"] },
  { kind: "pants", name: "sport shim", note: "Toraygan bichim", price: 279000, from: 47, to: 86, sizes: ["S", "M", "L", "XL", "XXL"] },
  { kind: "shoes", name: "krossovka", note: "Toza charm", price: 549000, from: 86, to: 100, sizes: ["39", "40", "41", "42", "43", "44", "45"] },
];
const FULL = 899000;
// Cut lines between items; the pants/shoes cut steps because the two cuffs end at different heights.
type Edge = [number, number][];
const CUT1: Edge = [[0, 47], [100, 47]];
const CUT2: Edge = [[0, 84.8], [50, 84.8], [50, 86.8], [100, 86.8]];
const EDGES: Record<Kind, [Edge, Edge]> = {
  tee: [[[0, 0], [100, 0]], CUT1],
  pants: [CUT1, CUT2],
  shoes: [CUT2, [[0, 100], [100, 100]]],
};
const shape = (k: Kind) => {
  const [top, bot] = EDGES[k];
  const pts = [...top.map(([x, y]) => [x, y - 0.15]), ...[...bot].reverse().map(([x, y]) => [x, y + 0.15])];
  return `polygon(${pts.map(([x, y]) => `${x}% ${y}%`).join(", ")})`;
};
const IMG: Record<Color, string> = { black: lookBlack.url, white: lookWhite.url };
const cName = (c: Color) => (c === "black" ? "Qora" : "Oq");
const looks: { color: Color; code: string; title: string; dark: boolean }[] = [
  { color: "black", code: "001", title: "Qora obraz", dark: false },
  { color: "white", code: "002", title: "Oq obraz", dark: true },
];

type Pick = { kind: Kind; color: Color };
type BagItem = Pick & { size: string };

const sum = (p: number) => Math.round(p).toLocaleString("ru-RU").replace(/,/g, " ").replace(/\u00a0/g, " ") + " so'm";
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const backOut = (t: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function useScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / (r.height - window.innerHeight)));
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return { ref, p };
}

function LookSplit({ look, onPick }: { look: (typeof looks)[number]; onPick: (p: Pick[]) => void }) {
  const { ref, p } = useScrollProgress();
  const intro = 1 - clamp(p / 0.12);
  // seam flash before the burst
  const flash = clamp((p - 0.08) / 0.08) * (1 - clamp((p - 0.2) / 0.08));
  const tone = look.dark ? "bg-ink text-ink-foreground" : "bg-background text-foreground";
  const sub = look.dark ? "text-ink-foreground/55" : "text-muted-foreground";
  const shift = [-1, 1, -1];

  return (
    <section ref={ref} className={`relative h-[360vh] ${tone}`} aria-label={look.title}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden" style={{ perspective: "1400px" }}>
        <span
          aria-hidden
          className="pointer-events-none absolute select-none font-medium leading-none"
          style={{ fontSize: "42vw", opacity: 0.05 + flash * 0.08, transform: `translateY(${(p - 0.5) * -30}vh) scale(${1 + p * 0.25})` }}
        >
          {look.code}
        </span>
        <p className={`absolute left-6 top-24 text-xs tracking-[0.4em] md:left-12 ${sub}`}>TO'LIQ OBRAZ · {look.code}</p>

        <div className="relative aspect-[1152/1440] h-[74vh] max-w-[64vw]" style={{ transformStyle: "preserve-3d" }}>
          {KINDS.map((k, i) => {
            const t = clamp((p - 0.16 - i * 0.04) / 0.34);
            const s = backOut(t);
            const dir = shift[i] ?? 1;
            const blur = Math.sin(Math.PI * clamp(t * 1.4)) * 6;
            const labels = easeOut(clamp((p - 0.46 - i * 0.05) / 0.16));
            const shake = flash > 0.2 && t === 0 ? Math.sin(p * 900 + i) * 3 * flash : 0;
            return (
              <div
                key={k.kind}
                className="absolute inset-0 will-change-transform"
                style={{
                  transform: `translate3d(${dir * s * 24 + shake}%, ${(i - 1) * s * 6}vh, ${Math.sin(Math.PI * t) * 160}px) rotateZ(${dir * Math.sin(Math.PI * clamp(t)) * 7}deg) rotateY(${dir * Math.sin(Math.PI * t) * 18}deg) scale(${1 - s * 0.04 + Math.sin(Math.PI * t) * 0.06})`,
                  filter: t > 0 ? `blur(${blur}px) drop-shadow(0 ${30 * s}px ${40 * s}px rgba(0,0,0,${0.25 * s}))` : "none",
                  zIndex: 3 - i,
                }}
              >
                <img
                  src={IMG[look.color]}
                  alt={i === 0 ? `${look.title}: futbolka, sport shim, krossovka` : ""}
                  fetchPriority={look.color === "black" ? "high" : undefined}
                  className="h-full w-full object-cover"
                  style={{ clipPath: shape(k.kind) }}
                />
                {i > 0 && (
                  <div
                    aria-hidden
                    className="absolute inset-x-[-10%] h-px"
                    style={{ top: `${k.from}%`, background: look.dark ? "white" : "black", boxShadow: `0 0 ${24 * flash}px ${6 * flash}px ${look.dark ? "rgba(255,255,255,.8)" : "rgba(0,0,0,.5)"}`, transform: `scaleX(${flash})`, opacity: flash }}
                  />
                )}
                <div
                  className={`absolute w-max max-w-[38vw] ${dir < 0 ? "left-full pl-4 md:pl-10" : "right-full pr-4 text-right md:pr-10"}`}
                  style={{ top: `${(k.from + k.to) / 2}%`, transform: `translateY(-50%) translateX(${(1 - labels) * dir * -60}px)`, opacity: labels, clipPath: `inset(0 ${dir < 0 ? (1 - labels) * 100 : 0}% 0 ${dir > 0 ? (1 - labels) * 100 : 0}%)` }}
                >
                  <p className={`text-[10px] tracking-[0.4em] ${sub}`}>0{i + 1} / 03</p>
                  <p className="mt-1 text-lg font-light md:text-3xl">{cName(look.color)} {k.name}</p>
                  <p className={`hidden text-sm md:block ${sub}`}>{k.note}</p>
                  <p className="mt-1 text-base font-medium tabular-nums md:text-2xl">{sum(Math.round((k.price * labels) / 1000) * 1000)}</p>
                  <button
                    onClick={() => onPick([{ kind: k.kind, color: look.color }])}
                    tabIndex={labels > 0.5 ? 0 : -1}
                    className="mt-2 border-b border-current pb-0.5 text-[10px] tracking-[0.3em] transition-all hover:tracking-[0.45em]"
                  >
                    SAVATGA +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="absolute bottom-8 left-6 right-6 flex flex-wrap items-end justify-between gap-6 md:bottom-12 md:left-12 md:right-12"
          style={{ opacity: intro, transform: `translateY(${(1 - intro) * 30}px)`, pointerEvents: intro > 0.5 ? "auto" : "none" }}
        >
          <div className={`p-4 -m-4 ${look.dark ? "bg-ink/70" : "bg-background/70"} backdrop-blur-md`}>
            <h2 className="text-4xl font-light leading-none md:text-6xl">{look.title}</h2>
            <p className={`mt-3 text-sm line-through ${sub}`}>{sum(KINDS.reduce((a, x) => a + x.price, 0))}</p>
            <p className="text-3xl font-medium">{sum(FULL)}</p>
          </div>
          <div className={`flex flex-col items-end gap-3 p-4 -m-4 ${look.dark ? "bg-ink/70" : "bg-background/70"} backdrop-blur-md`}>
            <FillButton dark={look.dark} onClick={() => onPick(KINDS.map((k) => ({ kind: k.kind, color: look.color })))}>OBRAZNI OLISH →</FillButton>
            <p className={`text-[10px] tracking-[0.3em] ${sub}`}>↓ QISMLARGA BO'LISH</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FillButton({ dark, onClick, children }: { dark: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`group relative overflow-hidden border px-8 py-4 text-xs tracking-[0.3em] transition-colors ${dark ? "border-ink-foreground/40 hover:text-ink" : "border-foreground/40 hover:text-background"}`}
    >
      <span className={`absolute inset-0 -translate-x-full transition-transform duration-500 group-hover:translate-x-0 ${dark ? "bg-ink-foreground" : "bg-foreground"}`} />
      <span className="relative">{children}</span>
    </button>
  );
}

function ColorSwitch({ value, onChange, label }: { value: Color; onChange: (c: Color) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="relative grid grid-cols-2 border border-current/30 text-[10px] tracking-[0.3em]">
      <span className="absolute inset-y-0 w-1/2 bg-current transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)]" style={{ transform: `translateX(${value === "white" ? 100 : 0}%)` }} />
      {(["black", "white"] as Color[]).map((c) => (
        <button key={c} role="radio" aria-checked={value === c} onClick={() => onChange(c)} className="relative px-5 py-3">
          <span className={`transition-colors duration-500 ${value === c ? "text-background" : ""}`}>{c === "black" ? "QORA" : "OQ"}</span>
        </button>
      ))}
    </div>
  );
}

function Builder({ onPick }: { onPick: (p: Pick[]) => void }) {
  const [combo, setCombo] = useState<Record<Kind, Color>>({ tee: "white", pants: "black", shoes: "white" });
  const [bump, setBump] = useState<Kind | null>(null);
  const set = (k: Kind, c: Color) => { setCombo((x) => ({ ...x, [k]: c })); setBump(k); setTimeout(() => setBump(null), 500); };
  return (
    <section aria-label="O'z obrazingiz" className="relative bg-background px-6 py-24 text-foreground md:px-12">
      <p className="text-xs tracking-[0.4em] text-muted-foreground">O'Z OBRAZING · 003</p>
      <h2 className="mt-4 max-w-xl text-4xl font-light leading-tight md:text-6xl">O'zingiz yig'ing.</h2>
      <div className="mt-12 grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative mx-auto aspect-[1152/1440] w-full max-w-md">
          {KINDS.map((k) =>
            (["black", "white"] as Color[]).map((c) => (
              <div key={k.kind + c} className="absolute inset-0" style={{ clipPath: shape(k.kind), transform: bump === k.kind && combo[k.kind] === c ? "scale(1.02)" : "none", transition: "transform .7s" }}>
                <img
                  src={IMG[c]}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)]"
                  style={{ clipPath: combo[k.kind] === c ? "inset(0)" : `inset(0 ${c === "white" ? 0 : 100}% 0 ${c === "white" ? 100 : 0}%)` }}
                />
              </div>
            )),
          )}
          <span className="sr-only">{KINDS.map((k) => `${cName(combo[k.kind])} ${k.name}`).join(", ")}</span>
        </div>
        <div className="flex flex-col gap-8">
          {KINDS.map((k, i) => (
            <div key={k.kind} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-foreground/15 pb-6">
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.4em] text-muted-foreground">0{i + 1} / 03</p>
                <p className="mt-1 text-xl font-light md:text-2xl">{cName(combo[k.kind])} {k.name}</p>
                <p className="text-sm text-muted-foreground">{sum(k.price)}</p>
              </div>
              <ColorSwitch label={k.name} value={combo[k.kind]} onChange={(c) => set(k.kind, c)} />
            </div>
          ))}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm text-muted-foreground line-through">{sum(KINDS.reduce((a, x) => a + x.price, 0))}</p>
              <p className="text-3xl font-medium">{sum(FULL)}</p>
            </div>
            <FillButton dark={false} onClick={() => onPick(KINDS.map((k) => ({ kind: k.kind, color: combo[k.kind] })))}>OBRAZNI OLISH →</FillButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function PickSheet({ picks, onClose, onConfirm }: { picks: Pick[]; onClose: () => void; onConfirm: (items: BagItem[]) => void }) {
  const [items, setItems] = useState<(Pick & { size: string | null })[]>(picks.map((p) => ({ ...p, size: null })));
  const ready = items.every((x) => x.size);
  const [zoom, setZoom] = useState<Pick | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && (zoom ? setZoom(null) : onClose());
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose, zoom]);
  const upd = (i: number, v: Partial<Pick & { size: string | null }>) => setItems((a) => a.map((x, j) => (j === i ? { ...x, ...v } : x)));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center" role="dialog" aria-modal="true" aria-label="Rang va razmer tanlash">
      <button aria-label="Yopish" className="absolute inset-0 bg-ink/60 backdrop-blur-sm animate-in fade-in" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-background p-6 text-foreground animate-in slide-in-from-bottom-10 fade-in duration-500 md:p-10">
        <div className="flex items-center justify-between">
          <p className="text-xs tracking-[0.4em] text-muted-foreground">RANG · RAZMER</p>
          <button onClick={onClose} className="text-xs tracking-[0.3em]">YOPISH ✕</button>
        </div>
        {items.map((it, i) => {
          const k = KINDS.find((x) => x.kind === it.kind)!;
          return (
            <div key={k.kind} className="mt-8 border-b border-foreground/15 pb-8">
              <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4">
                <button type="button" aria-label={`${cName(it.color)} ${k.name} rasmini kattalashtirish`} onClick={() => setZoom({ kind: k.kind, color: it.color })} className="group relative h-20 w-16 overflow-hidden bg-muted">
                  <PartImage kind={k.kind} color={it.color} className="transition-transform duration-500 group-hover:scale-110" />
                </button>
                <div className="min-w-0">
                  <p className="text-xl font-light">{cName(it.color)} {k.name}</p>
                  <p className="text-sm text-muted-foreground">{sum(k.price)}</p>
                </div>
              </div>
              <p className="mt-5 text-[10px] tracking-[0.4em] text-muted-foreground">RANG</p>
              <div className="mt-2 w-fit"><ColorSwitch label={`${k.name} rangi`} value={it.color} onChange={(c) => upd(i, { color: c })} /></div>
              <p className="mt-5 text-[10px] tracking-[0.4em] text-muted-foreground">RAZMER</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`${k.name} razmeri`}>
                {k.sizes.map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={it.size === s}
                    onClick={() => upd(i, { size: s })}
                    className={`h-11 min-w-11 border px-3 text-sm transition-all duration-300 ${it.size === s ? "scale-110 border-foreground bg-foreground text-background" : "border-foreground/25 hover:border-foreground"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-2xl font-medium">{sum(items.length === 3 ? FULL : KINDS.find((x) => x.kind === items[0]?.kind)!.price)}</p>
          <button
            disabled={!ready}
            onClick={() => onConfirm(items.map((x) => ({ ...x, size: x.size! })))}
            className="bg-foreground px-8 py-4 text-xs tracking-[0.3em] text-background transition-opacity disabled:opacity-30"
          >
            {ready ? "SAVATGA QO'SHISH" : "RAZMERNI TANLANG"}
          </button>
        </div>
      </div>
      {zoom && (
        <button type="button" aria-label="Kattalashtirishni yopish" onClick={() => setZoom(null)} className="absolute inset-0 z-10 flex items-center justify-center bg-ink/90 p-6 animate-in fade-in zoom-in-95 duration-300">
          <span className="relative block h-[80vh] w-[min(80vw,60vh)] overflow-hidden bg-background">
            <PartImage kind={zoom.kind} color={zoom.color} />
          </span>
          <span className="absolute right-6 top-6 text-xs tracking-[0.3em] text-ink-foreground">YOPISH ✕</span>
        </button>
      )}
    </div>
  );
}

// Shows only one item from the look photo, centred in its box.
function PartImage({ kind, color, className = "" }: { kind: Kind; color: Color; className?: string }) {
  const k = KINDS.find((x) => x.kind === kind)!;
  const span = k.to - k.from;
  return (
    <span className={`absolute inset-0 flex items-center justify-center ${className}`}>
      <span className="relative block w-full" style={{ aspectRatio: `1152 / ${1440 * (span / 100)}`, overflow: "hidden", maxHeight: "100%" }}>
        <img src={IMG[color]} alt={`${cName(color)} ${k.name}`} className="absolute left-0 w-full" style={{ height: `${10000 / span}%`, top: `${(-k.from * 100) / span}%`, clipPath: shape(kind), objectFit: "cover" }} />
      </span>
    </span>
  );
}

function Index() {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [pulse, setPulse] = useState(0);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 text-ink-foreground mix-blend-difference md:px-12">
        <div className="flex items-center gap-3"><BlankLogo className="h-7 w-7" /><span className="text-sm font-medium tracking-[0.4em]">BLANK</span></div>
        <span key={pulse} className={`text-xs tracking-[0.3em] ${pulse ? "animate-in zoom-in-150 duration-500" : ""}`}>SAVAT · {bag.length}</span>
      </header>

      {looks.map((l) => <LookSplit key={l.color} look={l} onPick={setPicks} />)}
      <Builder onPick={setPicks} />

      <footer className="flex items-center justify-between bg-ink px-6 py-10 text-xs tracking-[0.3em] text-ink-foreground/60 md:px-12">
        <div className="flex items-center gap-3"><BlankLogo className="h-5 w-5" /> BLANK</div>
        <span>OQ · QORA</span>
      </footer>

      {picks && (
        <PickSheet
          key={picks.map((x) => x.kind + x.color).join()}
          picks={picks}
          onClose={() => setPicks(null)}
          onConfirm={(items) => { setBag((b) => [...b, ...items]); setPicks(null); setPulse((n) => n + 1); }}
        />
      )}
    </div>
  );
}
