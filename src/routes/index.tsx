import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BlankLogo } from "@/components/BlankLogo";
import look from "@/assets/blank_look.jpg.asset.json";
import tee from "@/assets/blank_tee.jpg.asset.json";
import pants from "@/assets/blank_pants.jpg.asset.json";
import shoes from "@/assets/blank_shoes.jpg.asset.json";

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

const items = [
  { n: "01", name: "Oversize futbolka", note: "Og'ir paxta, 240 g/m². Qora.", price: 189000, img: tee.url },
  { n: "02", name: "Sport shim", note: "Toraygan bichim, yumshoq trikotaj. Qora.", price: 279000, img: pants.url },
  { n: "03", name: "Oq krossovka", note: "Toza charm, minimal shakl. Oq.", price: 549000, img: shoes.url },
];
const sum = (p: number) => p.toLocaleString("ru-RU").replace(/,/g, " ") + " so'm";
const full = 899000;

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setIn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${inView ? "in" : ""}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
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

      <section className="relative grid min-h-screen bg-ink text-ink-foreground md:grid-cols-2">
        <img src={look.url} alt="Blank to'liq obrazi: qora futbolka, qora sport shim va oq krossovka" fetchPriority="high" className="h-[70vh] w-full object-cover md:h-screen" />
        <div className="flex flex-col justify-end gap-8 p-8 pb-14 md:p-16">
          <p className="rise text-xs tracking-[0.4em] text-ink-foreground/60">TO'LIQ OBRAZ · 001</p>
          <h1 className="rise text-5xl font-light leading-[0.95] md:text-7xl" style={{ animationDelay: "120ms" }}>Bitta style.<br />Ikki rang.</h1>
          <p className="rise max-w-sm text-ink-foreground/70" style={{ animationDelay: "240ms" }}>Qora futbolka, qora sport shim va oq krossovka — hammasi bir to'plamda.</p>
          <div className="rise flex flex-wrap items-end gap-6" style={{ animationDelay: "360ms" }}>
            <div>
              <p className="text-sm text-ink-foreground/50 line-through">{sum(items.reduce((a, i) => a + i.price, 0))}</p>
              <p className="text-3xl font-medium">{sum(full)}</p>
            </div>
            <button onClick={() => add("look")} className="group relative overflow-hidden border border-ink-foreground/40 px-8 py-4 text-xs tracking-[0.3em] transition-colors hover:text-ink">
              <span className="absolute inset-0 -translate-x-full bg-ink-foreground transition-transform duration-500 group-hover:translate-x-0" />
              <span className="relative">OBRAZNI OLISH →</span>
            </button>
          </div>
          <p className="text-xs tracking-[0.3em] text-ink-foreground/40">↓ ALOHIDA KO'RISH</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24 md:px-12">
        <Reveal><h2 className="mb-20 text-3xl font-light md:text-5xl">Obraz qismlari</h2></Reveal>
        <div className="space-y-28">
          {items.map((it, i) => (
            <Reveal key={it.n} delay={80}>
              <article className={`grid items-center gap-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                <div className="overflow-hidden bg-card"><img src={it.img} alt={it.name} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-[1.2s] hover:scale-105" /></div>
                <div className="space-y-5">
                  <p className="text-xs tracking-[0.4em] text-muted-foreground">{it.n} / 03</p>
                  <h3 className="text-4xl font-light">{it.name}</h3>
                  <p className="text-muted-foreground">{it.note}</p>
                  <p className="text-2xl font-medium">{sum(it.price)}</p>
                  <button onClick={() => add(it.n)} className="border-b border-foreground pb-1 text-xs tracking-[0.3em] transition-all hover:tracking-[0.45em]">SAVATGA QO'SHISH</button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <footer className="flex items-center justify-between bg-ink px-6 py-10 text-xs tracking-[0.3em] text-ink-foreground/60 md:px-12">
        <div className="flex items-center gap-3"><BlankLogo className="h-5 w-5" /> BLANK</div>
        <span>OQ · QORA</span>
      </footer>
    </div>
  );
}
