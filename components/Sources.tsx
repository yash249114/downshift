import { CHECKED, MODELS, type Provider } from "@/lib/pricing";

const LABEL: Record<Provider, string> = { openai: "OpenAI", anthropic: "Anthropic", google: "Google", mistral: "Mistral", deepseek: "DeepSeek", together: "Together AI" };

export function Sources() {
  const providers = [...new Map(MODELS.map((m) => [m.provider, m.source])).entries()];
  return (
    <section id="sources" className="scroll-mt-20 border-t border-line bg-white/60">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">Every price has a source</h2>
        <p className="mt-2 text-muted">{MODELS.length} models across {providers.length} providers, checked {CHECKED}.</p>
        <ul className="mt-6 flex flex-wrap gap-3 text-sm">
          {providers.map(([p, url]) => (
            <li key={p}>
              <a href={url} className="inline-block rounded-full border border-line px-4 py-2 transition hover:border-ink hover:bg-white" rel="noopener noreferrer" target="_blank">
                {LABEL[p]} pricing ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
