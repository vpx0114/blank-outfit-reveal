import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BlankLogo } from "@/components/BlankLogo";
import lookBlack from "@/assets/blank_look.jpg.asset.json";
import lookWhite from "@/assets/blank_look_white.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Blank — bitta style, oq va qora" },
      { name: "description", content: "Futbolka, sport shim va krossovka — bitta to'liq Blank obrazi." },
      { property: "og:title", content: "Blank — bitta style, oq va qora" },
      { property: "og:description", content: "Futbolka, sport shim va krossovka — bitta to'liq Blank obrazi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Part = { key: string; name: string; note: string; price: number; from: number; to: number };
type Look = { id: string; code: string; title: string; img: string; full: number; dark: boolean; parts: Part[] };

// from/to = vertical slice of the photo (percent) that shows this item
const looks: Look[] = [
  {
    id: "black", code: "001", title: "Qora obraz", img: lookBlack.url, full: 899000, dark: false,
    parts: [
      { key: "b-tee", name: "Qora futbolka", note: "Oversize, og'ir paxta", price: 189000, from: 0, to: 46 },
      { key: "b-pants", name: "Qora sport shim", note: "Toraygan bichim", price: 279000, from: 46, to: 84 },
      { key: "b-shoes", name: "Oq krossovka", note: "Toza charm", price: 549000, from: 84, to: 100 },
    ],
  },
  {
    id: "white", code: "002", title: "Oq obraz", img: lookWhite.url, full: 899000, dark: true,
    parts: [
      { key: "w-tee", name: "Oq futbolka", note: "Oversize, og'ir paxta", price: 189000, from: 0, to: 46 },
      { key: "w-pants", name: "Oq sport shim", note: "Toraygan bichim", price: 279000, from: 46, to: 84 },
      { key: "w-shoes", name: "Qora krossovka", note: "Toza charm", price: 549000, from: 84, to: 100 },
    ],
  },
];

const sum = (p: number) => p.toLocaleString("ru-RU").replace(/,/g, " ").replace(/\u00a0/g, " ") + " so'm";
const clamp = (v: number) => Math.min(1, Math.max(0, v));
// slight overshoot so the pieces "burst" apart and settle
const backOut = (t: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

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

function LookSplit({ look, onAdd }: { look: Look; onAdd: (k: string) => void }) {
  const { ref, p } = useScrollProgress();
  const split = backOut(clamp((p - 0.12) / 0.4));
  const labels = clamp((p - 0.42) / 0.2);
  const intro = 1 - clamp(p / 0.15);
  const shift = [-1, 1, -1];
  const tone = look.dark ? "bg-ink text-ink-foreground" : "bg-background text-foreground";
  const sub = look.dark ? "text-ink-foreground/55" : "text-muted-foreground";

  return (
    <section ref={ref} className={`relative h-[320vh] ${tone}`} aria-label={look.title}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <p className={`absolute left-6 top-24 text-xs tracking-[0.4em] md:left-12 ${sub}`}>TO'LIQ OBRAZ · {look.code}</p>

        <div className="relative aspect-[1152/1440] h-[78vh] max-w-[70vw]">
          {look.parts.map((part, i) => {
            const dir = shift[i] ?? 1;
            const x = dir * split * 22;
            const y = (i - 1) * split * 5;
            return (
              <div key={part.key} className="absolute inset-0" style={{ transform: `translate(${x}%, ${y}vh)`, zIndex: 3 - i }}>
                <img
                  src={look.img}
                  alt={i === 0 ? `${look.title}: ${look.parts.map((x) => x.name).join(", ")}` : ""}
                  fetchPriority={look.id === "black" ? "high" : undefined}
                  className="h-full w-full object-cover"
                  style={{ clipPath: `inset(${part.from}% 0 ${100 - part.to}% 0)`, boxShadow: "none" }}
                />
                <div
                  className={`absolute w-max max-w-[38vw] ${dir < 0 ? "left-full pl-4 md:pl-10" : "right-full pr-4 text-right md:pr-10"}`}
                  style={{ top: `${(part.from + part.to) / 2}%`, transform: `translateY(-50%) translateX(${(1 - labels) * dir * -24}px)`, opacity: labels }}
                >
                  <p className={`text-[10px] tracking-[0.4em] ${sub}`}>0{i + 1} / 03</p>
                  <p className="mt-1 text-lg font-light md:text-3xl">{part.name}</p>
                  <p className={`hidden text-sm md:block ${sub}`}>{part.note}</p>
                  <p className="mt-1 text-base font-medium md:text-2xl">{sum(part.price)}</p>
                  <button
                    onClick={() => onAdd(part.key)}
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
          <div>
            <h2 className="text-4xl font-light leading-none md:text-6xl">{look.title}</h2>
            <p className={`mt-3 text-sm line-through ${sub}`}>{sum(look.parts.reduce((a, x) => a + x.price, 0))}</p>
            <p className="text-3xl font-medium">{sum(look.full)}</p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <button
              onClick={() => onAdd(look.id)}
              className={`group relative overflow-hidden border px-8 py-4 text-xs tracking-[0.3em] transition-colors ${look.dark ? "border-ink-foreground/40 hover:text-ink" : "border-foreground/40 hover:text-background"}`}
            >
              <span className={`absolute inset-0 -translate-x-full transition-transform duration-500 group-hover:translate-x-0 ${look.dark ? "bg-ink-foreground" : "bg-foreground"}`} />
              <span className="relative">OBRAZNI OLISH →</span>
            </button>
            <p className={`text-[10px] tracking-[0.3em] ${sub}`}>↓ QISMLARGA BO'LISH</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const [bag, setBag] = useState<string[]>([]);
  const add = (k: string) => setBag((b) => [...b, k]);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 text-ink-foreground mix-blend-difference md:px-12">
        <div className="flex items-center gap-3"><BlankLogo className="h-7 w-7" /><span className="text-sm font-medium tracking-[0.4em]">BLANK</span></div>
        <span className="text-xs tracking-[0.3em]">SAVAT · {bag.length}</span>
      </header>

      {looks.map((l) => <LookSplit key={l.id} look={l} onAdd={add} />)}

      <footer className="flex items-center justify-between bg-ink px-6 py-10 text-xs tracking-[0.3em] text-ink-foreground/60 md:px-12">
        <div className="flex items-center gap-3"><BlankLogo className="h-5 w-5" /> BLANK</div>
        <span>OQ · QORA</span>
      </footer>
    </div>
  );
}
