import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  Clipboard,
  ClipboardCheck,
  GripVertical,
  Lightbulb,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { expandPrompt } from "@/lib/expand.functions";
import {
  ELEMENTS,
  STARTERS,
  assemblePrompt,
  auditPrompt,
  type AuditResult,
  type ElementId,
  type Values,
} from "@/lib/prompt-framework";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Question Architect: Turn a vague request into a precise AI prompt" },
      {
        name: "description",
        content:
          "Question Architect: Turn a vague request into a precise AI prompt",
      },
      { property: "og:title", content: "Question Architect: Turn a vague request into a precise AI prompt" },
      { property: "og:description", content: "Question Architect: Turn a vague request into a precise AI prompt" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://prompts.julianabuilds.app/" },
      { property: "og:image", content: "https://prompts.julianabuilds.app/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Question Architect: Turn a vague request into a precise AI prompt" },
      { name: "twitter:description", content: "Question Architect: Turn a vague request into a precise AI prompt" },
      { name: "twitter:image", content: "https://prompts.julianabuilds.app/og-image.png" },
    ],
    links: [{ rel: "canonical", href: "https://prompts.julianabuilds.app/" }],
  }),
  component: Index,
});

type Mode = "build" | "expand" | "audit" | "split";

function Index() {
  const [mode, setMode] = useState<Mode>("build");
  const [seededValues, setSeededValues] = useState<Values | null>(null);

  return (
    <div className="min-h-screen bg-surface text-foreground font-sans">
      <Header mode={mode} onMode={setMode} />
      <main className="max-w-screen-xl mx-auto px-5 py-8 md:py-12">
        {mode === "build" && (
          <Builder
            seed={seededValues}
            onSeedConsumed={() => setSeededValues(null)}
          />
        )}
        {mode === "expand" && (
          <Expand
            onUseInBuilder={(v) => {
              setSeededValues(v);
              setMode("build");
            }}
          />
        )}
        {mode === "audit" && <Audit />}
        {mode === "split" && <Splitter />}
      </main>
      <Footer />
    </div>
  );
}

/* ---------------------------------- Header --------------------------------- */

function Header({ mode, onMode }: { mode: Mode; onMode: (m: Mode) => void }) {
  const tabs: { id: Mode; label: string; sub?: string }[] = [
    { id: "build", label: "Build" },
    { id: "expand", label: "Expand", sub: "Grow a short question into a full prompt" },
    { id: "audit", label: "Audit", sub: "Check a prompt you already have" },
    { id: "split", label: "Split", sub: "Break a big ask into steps" },
  ];
  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <div className="size-6 bg-accent rounded-[3px] flex items-center justify-center">
            <div className="size-1.5 bg-surface rotate-45" />
          </div>
          <h1 className="text-sm font-semibold tracking-tight">Question Architect</h1>
        </div>
        <nav className="flex items-center gap-1 rounded-full bg-panel ring-1 ring-border p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onMode(t.id)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors text-center ${
                mode === t.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="block leading-tight">{t.label}</span>
              {t.sub && (
                <span
                  className={`block text-[9px] leading-tight mt-0.5 max-w-[16ch] ${
                    mode === t.id ? "text-accent-foreground/70" : "text-muted-foreground/70"
                  }`}
                >
                  {t.sub}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

/* ---------------------------------- Builder -------------------------------- */

function Builder({
  seed,
  onSeedConsumed,
}: {
  seed: Values | null;
  onSeedConsumed: () => void;
}) {
  const [values, setValues] = useState<Values>(seed ?? {});
  // Sample: a fully worked Product / Strategy example, shown on demand.
  const EXAMPLE: Values = {
    role: "senior product manager at a consumer fintech app with 8 years shipping payment and social-money features",
    context:
      "Our app has 2M monthly active users. Support tickets show groups of friends struggle to split rent, dinners, and trips. Competitors launched bill-splitting last year and we are losing younger users to them.",
    task: "Write a one-page brief for a bill-splitting feature that I can bring to our quarterly planning review.",
    specificity:
      "Focus on peer-to-peer splits between existing app users only. Scope to the US market. Assume a 2-person team and one quarter of build time.",
    tone: "Direct and executive, like an internal memo. No hype, no buzzwords.",
    constraints:
      "Don't propose blockchain or crypto rails. Don't assume new headcount. Do reference our existing P2P transfer infrastructure.",
    examples:
      "A brief I liked in the past opened with the user problem in two sentences, then a metric, then the proposal.",
    format:
      "One page: Problem, Evidence, Proposal, Success metrics, Risks. Use short headings and bullets, under 400 words total.",
    openEnded:
      "Include the strongest argument against building this now, and what evidence would change your mind.",
    iteration:
      "If any assumption about our infrastructure is uncertain, ask me up to 3 clarifying questions before drafting.",
  };
  const [activeId, setActiveId] = useState<ElementId>(ELEMENTS[0].id);
  const [openTipFor, setOpenTipFor] = useState<ElementId | null>(ELEMENTS[0].id);

  // If a seed arrives after mount (switching tabs), hydrate once.
  useEffect(() => {
    if (seed) {
      setValues(seed);
      const firstFilled = ELEMENTS.find((e) => seed[e.id])?.id ?? ELEMENTS[0].id;
      setActiveId(firstFilled);
      setOpenTipFor(null);
      onSeedConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);



  const setValue = (id: ElementId, v: string) =>
    setValues((prev) => ({ ...prev, [id]: v }));

  const assembled = useMemo(() => assemblePrompt(values), [values]);
  const filledCount = ELEMENTS.filter((e) => (values[e.id] ?? "").trim().length > 0).length;

  const applyStarter = (vals: Values) => {
    setValues(vals);
    const firstFilled = ELEMENTS.find((e) => vals[e.id])?.id ?? ELEMENTS[0].id;
    setActiveId(firstFilled);
    setOpenTipFor(null);
  };

  const reset = () => {
    setValues({});
    setActiveId(ELEMENTS[0].id);
    setOpenTipFor(ELEMENTS[0].id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left: builder */}
      <div className="lg:col-span-7 space-y-8">
        <section className="space-y-3">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-balance">
            Define the instrument.
          </h2>
          <p className="text-muted-foreground text-base max-w-[56ch] text-pretty">
            Move through the ten structural elements of a strong prompt. Fill what serves
            the task, skip what doesn&rsquo;t. Your prompt assembles in real time on the right.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => applyStarter(EXAMPLE)}
              className="text-[11px] px-3 py-1.5 bg-accent text-accent-foreground rounded-full font-medium hover:bg-accent-soft transition-colors"
              title="Sample: fill all ten elements with a worked Product / Strategy example"
            >
              Load an example
            </button>
            {STARTERS.map((s) => (
              <button
                key={s.id}
                onClick={() => applyStarter(s.values)}
                className="text-[11px] px-3 py-1.5 bg-panel text-muted-foreground rounded-full font-medium ring-1 ring-border hover:bg-secondary hover:text-foreground transition-colors"
                title={s.description}
              >
                {s.label}
              </button>
            ))}
            <button
              onClick={reset}
              className="text-[11px] px-3 py-1.5 text-muted-foreground rounded-full font-medium hover:text-foreground transition-colors inline-flex items-center gap-1"
            >
              <X className="size-3" /> Clear
            </button>
          </div>
        </section>

        <div className="space-y-3">
          {ELEMENTS.map((el, idx) => {
            const isActive = el.id === activeId;
            const value = values[el.id] ?? "";
            const isFilled = value.trim().length > 0;
            const showTip = openTipFor === el.id;

            if (isActive) {
              return (
                <div
                  key={el.id}
                  className="ring-1 ring-black/5 bg-panel rounded-xl overflow-hidden"
                >
                  <div className="px-5 py-4 flex items-center justify-between border-b border-border/60 bg-secondary/40">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono bg-accent text-accent-foreground size-5 flex items-center justify-center rounded-full">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-semibold">{el.label}</h3>
                    </div>
                    <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                      Active
                    </span>
                  </div>
                  <div className="p-5 space-y-4">
                    <label className="block text-xs font-medium text-muted-foreground">
                      {el.guide}
                    </label>
                    <textarea
                      value={value}
                      onChange={(e) => setValue(el.id, e.target.value)}
                      className="w-full bg-surface border-none ring-1 ring-border rounded-lg p-3 text-sm focus:outline-none focus:ring-accent transition-shadow placeholder:text-muted-foreground/50 min-h-[110px] resize-y leading-relaxed"
                      placeholder={el.placeholder}
                    />

                    {showTip ? (
                      <div className="bg-secondary/70 rounded-lg p-4 ring-1 ring-black/5">
                        <div className="flex items-start gap-3">
                          <div className="shrink-0 p-1 bg-panel rounded">
                            <Lightbulb className="size-4 text-muted-foreground" />
                          </div>
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold">Tip: {el.tipTitle}</h4>
                              <button
                                onClick={() => setOpenTipFor(null)}
                                className="text-muted-foreground hover:text-foreground"
                                aria-label="Hide tip"
                              >
                                <X className="size-3" />
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed text-pretty">
                              {el.tipBody}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setOpenTipFor(el.id)}
                        className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
                      >
                        <Lightbulb className="size-3" /> Show tip
                      </button>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={() => {
                          setValue(el.id, "");
                          const next = ELEMENTS[idx + 1];
                          if (next) {
                            setActiveId(next.id);
                            setOpenTipFor(next.id);
                          }
                        }}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        Skip
                      </button>
                      <button
                        onClick={() => {
                          const next = ELEMENTS[idx + 1];
                          if (next) {
                            setActiveId(next.id);
                            setOpenTipFor(next.id);
                          }
                        }}
                        className="text-xs font-medium px-3 py-1.5 bg-accent text-accent-foreground rounded-md inline-flex items-center gap-1.5 hover:bg-accent-soft transition-colors"
                      >
                        Next <ChevronRight className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={el.id}
                onClick={() => {
                  setActiveId(el.id);
                  setOpenTipFor(el.id);
                }}
                className="w-full ring-1 ring-black/5 bg-surface rounded-xl flex items-center justify-between px-5 py-4 group hover:bg-panel transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  {isFilled ? (
                    <div className="size-5 flex items-center justify-center rounded-full bg-accent">
                      <Check className="size-3 text-accent-foreground" strokeWidth={3} />
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-muted-foreground/60 size-5 flex items-center justify-center rounded-full border border-border">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  )}
                  <h3
                    className={`text-sm font-medium ${
                      isFilled ? "text-foreground" : "text-muted-foreground/70"
                    }`}
                  >
                    {el.label}
                  </h3>
                </div>
                <ChevronRight className="size-4 text-muted-foreground/40 group-hover:text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: live preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <PreviewPanel assembled={assembled} filledCount={filledCount} />
      </div>
    </div>
  );
}

/* ---------------------------------- Preview -------------------------------- */

function PreviewPanel({
  assembled,
  filledCount,
}: {
  assembled: string;
  filledCount: number;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!assembled) return;
    try {
      await navigator.clipboard.writeText(assembled);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: silent fail */
    }
  };

  return (
    <div className="ring-1 ring-black/5 rounded-xl bg-accent p-1 shadow-xl shadow-accent/10">
      <div className="bg-accent-soft rounded-lg p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
            Prompt Preview
          </h3>
          <span className="text-[10px] font-mono text-zinc-500">
            {filledCount}/{ELEMENTS.length} elements
          </span>
        </div>

        <div className="font-mono text-[13px] leading-relaxed text-zinc-300 min-h-[260px] max-h-[44vh] overflow-y-auto whitespace-pre-wrap">
          {assembled ? (
            <ColoredPreview text={assembled} />
          ) : (
            <span className="text-zinc-600 italic">
              Your assembled prompt will appear here as you fill in elements.
            </span>
          )}
        </div>

        <div className="pt-4 border-t border-zinc-800 flex flex-col gap-3">
          <button
            onClick={copy}
            disabled={!assembled}
            className="w-full bg-surface text-foreground text-sm font-semibold py-2.5 rounded-lg ring-1 ring-white/10 hover:bg-secondary transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {copied ? (
              <>
                <ClipboardCheck className="size-4" /> Copied
              </>
            ) : (
              <>
                <Clipboard className="size-4" /> Copy prompt
              </>
            )}
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? "Prompt copied to clipboard" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

function ColoredPreview({ text }: { text: string }) {
  // Color the [Label] tags lighter than the body, matching the prototype.
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) =>
        /^\[[^\]]+\]$/.test(p) ? (
          <span key={i} className="text-zinc-500">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/* ---------------------------------- Audit ---------------------------------- */

function Audit() {
  const [text, setText] = useState("");
  const [results, setResults] = useState<AuditResult[] | null>(null);
  const [openId, setOpenId] = useState<ElementId | null>(null);

  const run = () => {
    if (!text.trim()) return;
    setResults(auditPrompt(text));
    setOpenId(null);
  };

  const stats = useMemo(() => {
    if (!results) return null;
    const present = results.filter((r) => r.status === "present").length;
    const weak = results.filter((r) => r.status === "weak").length;
    const missing = results.filter((r) => r.status === "missing").length;
    return { present, weak, missing };
  }, [results]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section className="space-y-3">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-balance">
            Audit an existing prompt.
          </h2>
          <p className="text-muted-foreground text-base max-w-[56ch] text-pretty">
            Paste a prompt you&rsquo;ve drafted. We score it against the ten elements and
            highlight the additions that would most improve the output.
          </p>
        </section>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your draft prompt here..."
          className="w-full bg-panel border-none ring-1 ring-border rounded-xl p-4 text-sm font-mono focus:outline-none focus:ring-accent transition-shadow min-h-[280px] resize-y leading-relaxed"
        />

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-mono">
            {text.trim().split(/\s+/).filter(Boolean).length} words
          </p>
          <button
            onClick={run}
            disabled={!text.trim()}
            className="text-xs font-semibold px-4 py-2 bg-accent text-accent-foreground rounded-md inline-flex items-center gap-1.5 hover:bg-accent-soft transition-colors disabled:opacity-50"
          >
            <Sparkles className="size-3.5" /> Run audit
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <div className="ring-1 ring-border bg-panel rounded-xl p-6 space-y-5">
          <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
            Audit Report
          </h3>

          {!results && (
            <p className="text-sm text-muted-foreground italic">
              Paste a prompt and run the audit to see your element-by-element score.
            </p>
          )}

          {results && stats && (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat label="Present" value={stats.present} tone="present" />
                <Stat label="Weak" value={stats.weak} tone="weak" />
                <Stat label="Missing" value={stats.missing} tone="missing" />
              </div>

              <div className="space-y-2">
                {results.map((r) => {
                  const isOpen = openId === r.id;
                  return (
                    <div
                      key={r.id}
                      className="rounded-lg ring-1 ring-border bg-surface overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenId(isOpen ? null : r.id)}
                        className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-panel transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <StatusDot status={r.status} />
                          <span className="text-xs font-medium">{r.label}</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase">
                          {r.status}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="px-3 pb-3 pt-1 text-[11px] text-muted-foreground leading-relaxed border-t border-border">
                          {r.suggestion}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "present" | "weak" | "missing";
}) {
  const ring =
    tone === "present"
      ? "ring-accent/40"
      : tone === "weak"
        ? "ring-amber-400/50"
        : "ring-border";
  return (
    <div className={`rounded-lg bg-surface ring-1 ${ring} py-3`}>
      <div className="text-xl font-semibold font-mono">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
        {label}
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: "present" | "weak" | "missing" }) {
  const cls =
    status === "present"
      ? "bg-accent"
      : status === "weak"
        ? "bg-amber-400"
        : "bg-border";
  return <span className={`size-2 rounded-full ${cls} shrink-0`} aria-hidden />;
}

/* --------------------------------- Splitter -------------------------------- */

interface Step {
  id: string;
  text: string;
}

let stepCounter = 0;
const newStep = (text = ""): Step => ({ id: `s${++stepCounter}`, text });

function Splitter() {
  const [task, setTask] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [copied, setCopied] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const suggest = () => {
    const t = task.trim();
    if (!t) return;
    setSteps([
      newStep(`Frame the problem: restate ${shortRef(t)} in your own words, list the assumptions, and identify the audience.`),
      newStep(`Gather inputs: collect the relevant facts, prior work, and constraints needed to address ${shortRef(t)}.`),
      newStep(`Generate options: produce 3 to 5 candidate approaches with their trade-offs.`),
      newStep(`Pressure-test: surface the strongest objection to each option and what would change your mind.`),
      newStep(`Synthesize: recommend one path and outline the first concrete step.`),
    ]);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const remove = (id: string) =>
    setSteps((prev) => prev.filter((s) => s.id !== id));

  const add = () => setSteps((prev) => [...prev, newStep("")]);

  const update = (id: string, text: string) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, text } : s)));

  const fullText = useMemo(() => {
    if (!steps.length) return "";
    return steps
      .map((s, i) => `Step ${i + 1}:\n${s.text.trim()}`)
      .filter((s) => s.split("\n")[1])
      .join("\n\n---\n\n");
  }, [steps]);

  const copyAll = async () => {
    if (!fullText) return;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section className="space-y-3">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-balance">
            Split a complex task into a sequence.
          </h2>
          <p className="text-muted-foreground text-base max-w-[56ch] text-pretty">
            Big questions produce mediocre answers. Break your task into 2 to 5
            ordered sub-prompts that you can run, review, and chain.
          </p>
        </section>

        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Describe the overall task you're trying to accomplish..."
          className="w-full bg-panel border-none ring-1 ring-border rounded-xl p-4 text-sm focus:outline-none focus:ring-accent transition-shadow min-h-[120px] resize-y leading-relaxed"
        />
        <div className="flex justify-end">
          <button
            onClick={suggest}
            disabled={!task.trim()}
            className="text-xs font-semibold px-4 py-2 bg-accent text-accent-foreground rounded-md inline-flex items-center gap-1.5 hover:bg-accent-soft transition-colors disabled:opacity-50"
          >
            <Sparkles className="size-3.5" /> Suggest sequence
          </button>
        </div>

        {steps.length > 0 && (
          <div className="space-y-2">
            {steps.map((s, i) => (
              <div
                key={s.id}
                draggable
                onDragStart={() => setDragId(s.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (!dragId) return;
                  const from = steps.findIndex((x) => x.id === dragId);
                  if (from !== -1) move(from, i);
                  setDragId(null);
                }}
                className="ring-1 ring-border bg-surface rounded-xl p-3 flex items-start gap-2 group"
              >
                <button
                  className="mt-1 text-muted-foreground/50 hover:text-muted-foreground cursor-grab active:cursor-grabbing"
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="size-4" />
                </button>
                <span className="text-[10px] font-mono mt-1.5 text-muted-foreground w-6 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <textarea
                  value={s.text}
                  onChange={(e) => update(s.id, e.target.value)}
                  className="flex-1 bg-transparent border-none focus:outline-none text-sm leading-relaxed resize-y min-h-[48px]"
                  placeholder="Describe this step..."
                />
                <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => move(i, i + 1)}
                    disabled={i === steps.length - 1}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-30 text-xs"
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                </div>
                <button
                  onClick={() => remove(s.id)}
                  className="text-muted-foreground/50 hover:text-destructive mt-1.5"
                  aria-label="Remove step"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}

            <button
              onClick={add}
              className="w-full text-xs font-medium text-muted-foreground hover:text-foreground border border-dashed border-border rounded-xl py-3 inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="size-3.5" /> Add step
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <div className="ring-1 ring-black/5 rounded-xl bg-accent p-1 shadow-xl shadow-accent/10">
          <div className="bg-accent-soft rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
                Sequence Preview
              </h3>
              <span className="text-[10px] font-mono text-zinc-500">
                {steps.length} steps
              </span>
            </div>
            <div className="font-mono text-[13px] leading-relaxed text-zinc-300 min-h-[260px] max-h-[44vh] overflow-y-auto whitespace-pre-wrap">
              {fullText || (
                <span className="text-zinc-600 italic">
                  Your ordered sub-prompts will appear here.
                </span>
              )}
            </div>
            <button
              onClick={copyAll}
              disabled={!fullText}
              className="w-full bg-surface text-foreground text-sm font-semibold py-2.5 rounded-lg ring-1 ring-white/10 hover:bg-secondary transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="size-4" /> Copied
                </>
              ) : (
                <>
                  <Clipboard className="size-4" /> Copy sequence
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function shortRef(task: string) {
  const trimmed = task.trim().replace(/\.$/, "");
  if (trimmed.length <= 80) return `"${trimmed}"`;
  return `"${trimmed.slice(0, 77)}…"`;
}

/* ---------------------------------- Expand --------------------------------- */

function Expand({ onUseInBuilder }: { onUseInBuilder: (v: Values) => void }) {
  const expand = useServerFn(expandPrompt);
  const [seed, setSeed] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Values | null>(null);
  const [copied, setCopied] = useState(false);

  const assembled = useMemo(
    () => (values ? assemblePrompt(values) : ""),
    [values],
  );
  const filledCount = values
    ? ELEMENTS.filter((e) => (values[e.id] ?? "").trim().length > 0).length
    : 0;

  const run = async () => {
    if (!seed.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await expand({ data: { seed: seed.trim() } });
      setValues(res.values);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!assembled) return;
    try {
      await navigator.clipboard.writeText(assembled);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  const update = (id: ElementId, v: string) =>
    setValues((prev) => ({ ...(prev ?? {}), [id]: v }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <div className="lg:col-span-7 space-y-6">
        <section className="space-y-3">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-balance">
            Expand a rough question.
          </h2>
          <p className="text-muted-foreground text-base max-w-[56ch] text-pretty">
            Paste a half-formed prompt or question. We expand it into all ten
            elements so you can edit, copy, or push it into the builder.
          </p>
        </section>

        <textarea
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
          placeholder="e.g. Help me write a cold email to a VC..."
          className="w-full bg-panel border-none ring-1 ring-border rounded-xl p-4 text-sm focus:outline-none focus:ring-accent transition-shadow min-h-[140px] resize-y leading-relaxed"
        />

        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-mono">
            {seed.trim().split(/\s+/).filter(Boolean).length} words
          </p>
          <button
            onClick={run}
            disabled={!seed.trim() || loading}
            className="text-xs font-semibold px-4 py-2 bg-accent text-accent-foreground rounded-md inline-flex items-center gap-1.5 hover:bg-accent-soft transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" /> Expanding…
              </>
            ) : (
              <>
                <Wand2 className="size-3.5" /> Expand into 10 elements
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="text-xs text-destructive bg-destructive/10 ring-1 ring-destructive/20 rounded-lg p-3">
            {error}
          </div>
        )}

        {values && (
          <div className="space-y-2 pt-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground pb-1">
              Expanded elements
            </h3>
            {ELEMENTS.map((el, idx) => {
              const v = values[el.id] ?? "";
              return (
                <div
                  key={el.id}
                  className="ring-1 ring-border bg-surface rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono bg-secondary text-muted-foreground size-5 flex items-center justify-center rounded-full">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h4 className="text-xs font-semibold">{el.label}</h4>
                  </div>
                  <textarea
                    value={v}
                    onChange={(e) => update(el.id, e.target.value)}
                    placeholder={el.placeholder}
                    className="w-full bg-transparent border-none focus:outline-none text-sm leading-relaxed resize-y min-h-[56px] placeholder:text-muted-foreground/40"
                  />
                </div>
              );
            })}
            <button
              onClick={() => onUseInBuilder(values)}
              className="w-full text-xs font-medium text-muted-foreground hover:text-foreground border border-dashed border-border rounded-xl py-3 inline-flex items-center justify-center gap-1.5"
            >
              <ChevronRight className="size-3.5" /> Open in Builder
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
        <div className="ring-1 ring-black/5 rounded-xl bg-accent p-1 shadow-xl shadow-accent/10">
          <div className="bg-accent-soft rounded-lg p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">
                Expanded Prompt
              </h3>
              <span className="text-[10px] font-mono text-zinc-500">
                {filledCount}/{ELEMENTS.length} elements
              </span>
            </div>
            <div className="font-mono text-[13px] leading-relaxed text-zinc-300 min-h-[260px] max-h-[44vh] overflow-y-auto whitespace-pre-wrap">
              {assembled ? (
                <ColoredPreview text={assembled} />
              ) : (
                <span className="text-zinc-600 italic">
                  Drop a rough question on the left and we&rsquo;ll architect the
                  full prompt here.
                </span>
              )}
            </div>
            <button
              onClick={copy}
              disabled={!assembled}
              className="w-full bg-surface text-foreground text-sm font-semibold py-2.5 rounded-lg ring-1 ring-white/10 hover:bg-secondary transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copied ? (
                <>
                  <ClipboardCheck className="size-4" /> Copied
                </>
              ) : (
                <>
                  <Clipboard className="size-4" /> Copy prompt
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Footer --------------------------------- */


function Footer() {
  return (
    <footer className="border-t border-border mt-24 py-12 bg-panel/60">
      <div className="max-w-screen-xl mx-auto px-5 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            The methodology
          </h4>
          <p className="text-sm text-muted-foreground max-w-[32ch] leading-relaxed">
            Built on the precision-questioning method from Columbia Business School's AI
            leadership course.
          </p>
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            What this is
          </h4>
          <p className="text-sm text-muted-foreground max-w-[32ch] leading-relaxed">
            A thinking tool, not a chat interface. We help you build the question. You
            run it in any AI you trust.
          </p>
        </div>
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Reference
          </h4>
          <p className="text-sm text-muted-foreground italic">
            &ldquo;The quality of the answer is bound by the specificity of the inquiry.&rdquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
