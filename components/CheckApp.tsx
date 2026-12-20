"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { IntakeResponse } from "@/lib/api";
import { analyze, usd } from "@/lib/engine";
import { MODELS, type Provider } from "@/lib/pricing";
import { SAMPLE } from "@/lib/sample";
import { LineSchema, type Line } from "@/lib/schema";
import { QUALITY, TASKS } from "@/lib/tiers";

const KEY = "downshift:workload:v1";
const EXAMPLE = "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";
const PROVIDERS: Record<Provider, string> = { openai: "OpenAI", anthropic: "Anthropic", google: "Google", mistral: "Mistral", deepseek: "DeepSeek", together: "Together AI (open-weight)" };
const TASK_LABEL: Record<Line["task"], string> = { chat: "Chat", classification: "Classification / extraction", summarization: "Summarisation", codegen: "Code generation", rag: "RAG / Q&A", agentic: "Agentic / multi-step" };
const QUALITY_LABEL: Record<Line["quality"], string> = { frontier: "Must stay frontier", good_enough: "Good enough is fine", cheapest: "Cheapest that works" };

type Inferred = Record<string, string[]>;
interface Saved { text: string; lines: Line[]; inferred: Inferred }

let seq = 0;
const blank = (): Line => ({ id: `n${Date.now().toString(36)}${seq++}`, label: "", modelId: "gpt-6.3-astra", requestsPerMonth: 10000, inTokens: 1500, outTokens: 300, task: "chat", quality: "good_enough", cachedShare: 0, batchShare: 0 });

function Badge() {
  return <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-800">inferred</span>;
}

export function CheckApp() {
  const router = useRouter();
  const [state, setState] = useState<Saved>({ text: "", lines: [], inferred: {} });
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"extract" | "save" | null>(null);
  const [notice, setNotice] = useState<{ tone: "info" | "warn" | "error"; text: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        const lines = (s.lines ?? []).filter((l) => LineSchema.safeParse(l).success);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage after hydration
        setState({ text: s.text ?? "", lines, inferred: s.inferred ?? {} });
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const valid = state.lines.length > 0 && state.lines.every((l) => LineSchema.safeParse(l).success);
  const preview = useMemo(() => (valid ? analyze({ lines: state.lines }) : null), [state.lines, valid]);

  const update = (id: string, field: keyof Line, value: Line[keyof Line]) =>
    setState((s) => ({
      ...s,
      lines: s.lines.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
      inferred: { ...s.inferred, [id]: (s.inferred[id] ?? []).filter((f) => f !== field) },
    }));

  async function onExtract() {
    setBusy("extract");
    setNotice(null);
    try {
      const res = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: state.text }) });
      const data = (await res.json()) as IntakeResponse;
      if (!data.ok) {
        setNotice({ tone: "warn", text: data.message });
        if (state.lines.length === 0) setState((s) => ({ ...s, lines: [blank()] }));
        return;
      }
      setState((s) => ({ ...s, lines: data.lines, inferred: data.inferred }));
      setNotice(data.message ? { tone: "warn", text: data.message } : { tone: "info", text: "Here's what we read. Values marked inferred are our estimates, so check them before you continue." });
    } catch {
      setNotice({ tone: "error", text: "Couldn't reach the AI helper. Use the form below; it works the same." });
      if (state.lines.length === 0) setState((s) => ({ ...s, lines: [blank()] }));
    } finally {
      setBusy(null);
    }
  }

  async function onSave() {
    setBusy("save");
    setNotice(null);
    try {
      const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: state.lines }) });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? "Could not create the report.");
      router.push(`/r/${data.id}`);
    } catch (e) {
      setNotice({ tone: "error", text: e instanceof Error ? e.message : "Could not create the report." });
      setBusy(null);
    }
  }

  const input = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm transition focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10";
  const label = "text-xs font-medium text-muted";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
      <div className="space-y-6">
        <section aria-labelledby="describe" className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h1 id="describe" className="text-2xl font-semibold tracking-tight">Describe your workload</h1>
          <p className="mt-1 text-sm text-muted">Which models, how many requests, what the jobs do. Plain English is fine.</p>
          <label htmlFor="desc" className="sr-only">Workload description</label>
          <textarea
            id="desc"
            value={state.text}
            maxLength={2000}
            rows={4}
            placeholder={EXAMPLE}
            onChange={(e) => setState((s) => ({ ...s, text: e.target.value }))}
            className={`${input} resize-y`}
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy !== null || state.text.trim().length < 10}
              onClick={onExtract}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy === "extract" ? "Reading…" : "Fill the form for me"}
            </button>
            <button type="button" onClick={() => setState((s) => ({ ...s, text: EXAMPLE }))} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
              Use the example
            </button>
            <span className="ml-auto font-mono text-xs text-muted">{state.text.length}/2000</span>
          </div>
        </section>

        {notice && (
          <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${notice.tone === "info" ? "border-save/30 bg-save-soft" : notice.tone === "warn" ? "border-amber-300 bg-amber-50" : "border-red-300 bg-red-50"}`}>
            {notice.text}
          </p>
        )}

        <section aria-labelledby="lines" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="lines" className="text-lg font-semibold">Workload lines</h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => setState((s) => ({ ...s, lines: SAMPLE.lines.map((l) => ({ ...l })), inferred: {} }))} className="rounded-full border border-line px-3 py-1.5 text-sm transition hover:border-ink">
                Load example
              </button>
              <button type="button" disabled={state.lines.length >= 20} onClick={() => setState((s) => ({ ...s, lines: [...s.lines, blank()] }))} className="rounded-full border border-line px-3 py-1.5 text-sm transition hover:border-ink disabled:opacity-40">
                + Add line
              </button>
            </div>
          </div>

          {loaded && state.lines.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">
              No lines yet. Describe your workload above, load the example, or add a line by hand.
            </div>
          )}

          {state.lines.map((l, i) => {
            const inf = new Set(state.inferred[l.id] ?? []);
            const err = LineSchema.safeParse(l);
            const id = (f: string) => `${l.id}-${f}`;
            return (
              <fieldset key={l.id} className="rise min-w-0 rounded-2xl border border-line bg-white p-5 transition hover:shadow-md">
                <legend className="sr-only">Line {i + 1}</legend>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-muted">#{i + 1}</span>
                  <label htmlFor={id("label")} className="sr-only">Name</label>
                  <input id={id("label")} value={l.label} placeholder="e.g. Support bot" maxLength={80} onChange={(e) => update(l.id, "label", e.target.value)} className="min-w-0 flex-1 border-b border-transparent bg-transparent text-base font-medium focus:border-ink focus:outline-none" />
                  <button type="button" onClick={() => setState((s) => ({ ...s, lines: s.lines.filter((x) => x.id !== l.id) }))} className="rounded-full px-2 text-sm text-muted transition hover:bg-red-50 hover:text-red-700" aria-label={`Remove line ${i + 1}`}>
                    Remove
                  </button>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={id("model")} className={label}>Current model{inf.has("modelId") && <Badge />}</label>
                    <select id={id("model")} value={l.modelId} onChange={(e) => update(l.id, "modelId", e.target.value)} className={input}>
                      {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
                        <optgroup key={p} label={PROVIDERS[p]}>
                          {MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={id("req")} className={label}>Requests per month{inf.has("requestsPerMonth") && <Badge />}</label>
                    <input id={id("req")} type="number" min={0} step={1000} inputMode="numeric" value={l.requestsPerMonth} onChange={(e) => update(l.id, "requestsPerMonth", Math.max(0, Math.round(Number(e.target.value))))} className={`${input} font-mono`} />
                  </div>
                  <div>
                    <label htmlFor={id("in")} className={label}>Avg input tokens{inf.has("inTokens") && <Badge />}</label>
                    <input id={id("in")} type="number" min={0} step={100} inputMode="numeric" value={l.inTokens} onChange={(e) => update(l.id, "inTokens", Math.max(0, Math.round(Number(e.target.value))))} className={`${input} font-mono`} />
                  </div>
                  <div>
                    <label htmlFor={id("out")} className={label}>Avg output tokens{inf.has("outTokens") && <Badge />}</label>
                    <input id={id("out")} type="number" min={0} step={50} inputMode="numeric" value={l.outTokens} onChange={(e) => update(l.id, "outTokens", Math.max(0, Math.round(Number(e.target.value))))} className={`${input} font-mono`} />
                  </div>
                  <div>
                    <label htmlFor={id("task")} className={label}>Task{inf.has("task") && <Badge />}</label>
                    <select id={id("task")} value={l.task} onChange={(e) => update(l.id, "task", e.target.value as Line["task"])} className={input}>
                      {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={id("q")} className={label}>Quality bar{inf.has("quality") && <Badge />}</label>
                    <select id={id("q")} value={l.quality} onChange={(e) => update(l.id, "quality", e.target.value as Line["quality"])} className={input}>
                      {QUALITY.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={id("cache")} className={label}>Input that is a repeated prefix: <span className="font-mono text-ink">{Math.round(l.cachedShare * 100)}%</span>{inf.has("cachedShare") && <Badge />}</label>
                    <input id={id("cache")} type="range" min={0} max={100} step={5} value={Math.round(l.cachedShare * 100)} onChange={(e) => update(l.id, "cachedShare", Number(e.target.value) / 100)} className="mt-3 w-full accent-[var(--color-save)]" />
                  </div>
                  <div>
                    <label htmlFor={id("batch")} className={label}>Requests that can wait 24 h: <span className="font-mono text-ink">{Math.round(l.batchShare * 100)}%</span>{inf.has("batchShare") && <Badge />}</label>
                    <input id={id("batch")} type="range" min={0} max={100} step={5} value={Math.round(l.batchShare * 100)} onChange={(e) => update(l.id, "batchShare", Number(e.target.value) / 100)} className="mt-3 w-full accent-[var(--color-save)]" />
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input type="checkbox" checked={l.alreadyCaching ?? false} onChange={(e) => update(l.id, "alreadyCaching", e.target.checked)} className="size-4 accent-[var(--color-save)]" />
                      We already use prompt caching
                    </label>
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input type="checkbox" checked={l.alreadyBatching ?? false} onChange={(e) => update(l.id, "alreadyBatching", e.target.checked)} className="size-4 accent-[var(--color-save)]" />
                      We already use the batch API
                    </label>
                  </div>
                </div>
                {!err.success && <p className="mt-3 text-sm text-red-700">Check this line: {err.error.issues[0]?.path.join(".")} {err.error.issues[0]?.message}</p>}
              </fieldset>
            );
          })}
        </section>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="text-xs uppercase tracking-wider text-muted">Live estimate</h2>
          {preview ? (
            <dl className="mt-3 space-y-3">
              <div><dt className="text-sm text-muted">Today</dt><dd className="font-mono text-2xl text-spend">{usd(preview.current)}<span className="text-sm text-muted">/mo</span></dd></div>
              <div><dt className="text-sm text-muted">Optimised</dt><dd className="font-mono text-2xl text-save">{usd(preview.optimized)}<span className="text-sm text-muted">/mo</span></dd></div>
              <div><dt className="text-sm text-muted">Savings a year</dt><dd className="font-mono text-lg">{usd(preview.annualSavings)}</dd></div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-muted">Add at least one complete line to see numbers.</p>
          )}
          <button type="button" disabled={!valid || busy !== null} onClick={onSave} className="mt-5 w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40">
            {busy === "save" ? "Building report…" : "See full report"}
          </button>
          <p className="mt-3 text-xs text-muted">Your form is saved in this browser. The report link is public but holds no email or company.</p>
        </div>
      </aside>
    </div>
  );
}
