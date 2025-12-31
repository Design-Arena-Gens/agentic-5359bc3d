"use client";

import { useMemo, useState } from "react";
import {
  Award,
  Check,
  Clipboard,
  ClipboardCheck,
  Loader2,
  MessageCircle,
  Palette,
  Sparkles,
  Target,
} from "lucide-react";
import { contentTemplates, ContentTemplate } from "@/lib/templates";

type GenerationHistory = {
  id: number;
  title: string;
  content: string;
  context: string;
};

const tones = [
  "Profissional",
  "Amigável",
  "Inspirador",
  "Descontraído",
  "Formal",
];

const languages = ["Português", "Inglês", "Espanhol"];

const formats = [
  "Texto corrido",
  "Lista passo a passo",
  "Resumo em tópicos",
  "Script de vídeo",
  "E-mail completo",
];

const audiences = ["Clientes", "Leads", "Estudantes", "Equipe interna", "Público geral"];

const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");

export default function Home() {
  const [selectedTemplate, setSelectedTemplate] = useState<ContentTemplate>(
    contentTemplates[0]
  );
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [tone, setTone] = useState<string>(tones[0]);
  const [language, setLanguage] = useState<string>(languages[0]);
  const [format, setFormat] = useState<string>(formats[0]);
  const [audience, setAudience] = useState<string>(audiences[0]);
  const [creativity, setCreativity] = useState<number>(60);
  const [result, setResult] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<GenerationHistory[]>([]);

  const promptPreview = useMemo(() => {
    const blocks = [
      selectedTemplate?.preset ?? "",
      customPrompt.trim(),
      `Tom de voz: ${tone}.`,
      `Formato: ${format}.`,
      `Público-alvo: ${audience}.`,
      `Idioma: ${language}.`,
      `Grau de originalidade: ${creativity}%.`,
    ]
      .map((block) => block.trim())
      .filter(Boolean);

    return blocks.join("\n\n");
  }, [audience, creativity, customPrompt, format, language, selectedTemplate, tone]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setResult("");
    setCopied(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          template: selectedTemplate.id,
          prompt: customPrompt,
          tone,
          language,
          format,
          audience,
          creativity: creativity / 100,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload?.error ?? "Não foi possível gerar o conteúdo.");
      }

      const payload = (await response.json()) as {
        content: string;
        summary: string;
      };

      setResult(payload.content);

      const summary = payload.summary || selectedTemplate.summaryHint;

      setHistory((prev) => {
        const next: GenerationHistory[] = [
          {
            id: Date.now(),
            title: summary,
            content: payload.content,
            context: `${selectedTemplate.label} • ${tone} • ${language}`,
          },
          ...prev,
        ];
        return next.slice(0, 4);
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro inesperado ao gerar conteúdo.";
      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-zinc-100">
      <header className="border-b border-white/10 bg-black/40 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.3em] text-white/60">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <span>Agentic Studio</span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
              Plataforma inteligente para conteúdos sob demanda
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/70 sm:text-lg">
              Gere textos criativos, respostas personalizadas e descrições de produtos em
              segundos. Ajuste tom, idioma e formato para entregar comunicações impecáveis
              em qualquer contexto.
            </p>
          </div>
          <div className="grid w-full gap-4 rounded-2xl bg-white/[0.04] p-6 shadow-lg shadow-emerald-500/10 sm:max-w-xs">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1 h-5 w-5 text-emerald-400" />
              <p className="text-sm text-white/80">
                Precisa acelerar a produção? Selecione um template, detalhe seu objetivo e
                deixe a IA lapidar a mensagem perfeita.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Palette className="mt-1 h-5 w-5 text-sky-400" />
              <p className="text-sm text-white/80">
                Ajuste tom, formato e nível criativo para alinhar o conteúdo à identidade
                da sua marca.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Target className="mt-1 h-5 w-5 text-violet-400" />
              <p className="text-sm text-white/80">
                Exporte, salve e reutilize resultados para campanhas, suporte ou estudos.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <section className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-xl shadow-zinc-900/30"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-[0.4em] text-emerald-300">
                  Configuração
                </span>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Personalize seu conteúdo
                </h2>
              </div>
              <div className="hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/60 md:flex">
                <Sparkles className="h-4 w-4 text-emerald-300" />
                <span>Qualidade premium</span>
              </div>
            </div>

            <div className="mt-8 space-y-8">
              <div>
                <p className="text-sm font-medium text-white/80">Selecione um template</p>
                <p className="text-sm text-white/50">
                  Comece escolhendo o tipo de conteúdo que deseja gerar.
                </p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {contentTemplates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedTemplate(template)}
                      className={cn(
                        "group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-left transition",
                        selectedTemplate.id === template.id
                          ? "border-emerald-400/70 bg-emerald-400/10 shadow-emerald-500/25"
                          : "hover:border-white/30 hover:bg-white/[0.06]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {template.label}
                        </span>
                        {selectedTemplate.id === template.id ? (
                          <Check className="h-5 w-5 text-emerald-300" />
                        ) : (
                          <MessageCircle className="h-5 w-5 text-white/40 group-hover:text-white/70" />
                        )}
                      </div>
                      <p className="mt-2 text-sm text-white/60">{template.helper}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-white/80" htmlFor="customPrompt">
                  O que você precisa comunicar?
                </label>
                <textarea
                  id="customPrompt"
                  value={customPrompt}
                  onChange={(event) => setCustomPrompt(event.target.value)}
                  placeholder="Explique detalhes como objetivo, contexto, informações que não podem faltar ou restrições."
                  rows={4}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white placeholder:text-white/30 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80" htmlFor="tone">
                    Tom de voz
                  </label>
                  <select
                    id="tone"
                    value={tone}
                    onChange={(event) => setTone(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {tones.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80" htmlFor="language">
                    Idioma
                  </label>
                  <select
                    id="language"
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {languages.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80" htmlFor="format">
                    Formato de entrega
                  </label>
                  <select
                    id="format"
                    value={format}
                    onChange={(event) => setFormat(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {formats.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80" htmlFor="audience">
                    Público-alvo
                  </label>
                  <select
                    id="audience"
                    value={audience}
                    onChange={(event) => setAudience(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {audiences.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-white/70">
                  <div>
                    <p className="font-medium text-white/80">Originalidade</p>
                    <p className="text-xs text-white/50">
                      Ajuste entre precisão (0%) e criatividade (100%).
                    </p>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {creativity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={creativity}
                  onChange={(event) => setCreativity(Number(event.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                  <Palette className="h-4 w-4 text-sky-400" />
                  Pré-visualização do briefing
                </div>
                <pre className="whitespace-pre-wrap rounded-xl bg-black/40 p-4 text-sm text-white/70">
                  {promptPreview || "Adicione detalhes para guiar a IA."}
                </pre>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gerando conteúdo
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 transition duration-300 group-hover:scale-110" />
                    Criar com IA
                  </>
                )}
              </button>

              {error ? (
                <div className="rounded-xl border border-red-500/60 bg-red-500/10 p-4 text-sm text-red-200">
                  {error}
                </div>
              ) : null}
            </div>
          </form>

          <aside className="space-y-8">
            <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-6 shadow-lg shadow-emerald-500/20">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-200">
                    Resultado
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    Conteúdo pronto para publicar
                  </h3>
                </div>
              </div>
              <div className="mt-4 h-[420px] overflow-hidden rounded-2xl bg-black/50">
                <div className="h-full overflow-y-auto p-5 text-sm leading-relaxed text-white/80">
                  {result ? (
                    result.split("\n").map((paragraph, index) => (
                      <p key={index} className="mb-3 whitespace-pre-wrap">
                        {paragraph}
                      </p>
                    ))
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-white/40">
                      <Sparkles className="h-8 w-8" />
                      <p>
                        Sua criação aparece aqui. Combine templates e instruções para
                        liberar novas ideias em segundos.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!result}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-black/30 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:border-emerald-200 hover:text-emerald-50 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/30"
              >
                {copied ? (
                  <>
                    <ClipboardCheck className="h-4 w-4" />
                    Copiado para a área de transferência
                  </>
                ) : (
                  <>
                    <Clipboard className="h-4 w-4" />
                    Copiar resultado
                  </>
                )}
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-violet-300" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                    Histórico
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    Últimas criações
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                {history.length === 0 ? (
                  <p className="rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white/50">
                    Assim que gerar conteúdos eles ficarão disponíveis aqui para uso rápido
                    em campanhas, e-mails ou estudos.
                  </p>
                ) : (
                  history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setResult(item.content)}
                      className="w-full rounded-2xl border border-white/10 bg-black/40 p-4 text-left transition hover:border-emerald-300/50 hover:bg-emerald-400/5"
                    >
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-xs text-white/50">{item.context}</p>
                      <p className="mt-3 max-h-20 overflow-hidden text-sm text-white/60">
                        {item.content}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
