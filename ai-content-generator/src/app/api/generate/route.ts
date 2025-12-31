import { NextResponse } from "next/server";
import OpenAI from "openai";

import { generationSchema } from "@/lib/schema";
import { templateLookup } from "@/lib/templates";

const defaultModel = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Configuração ausente: defina a variável OPENAI_API_KEY." },
      { status: 500 }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = generationSchema.safeParse(payload);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => issue.message).join(" ");
    return NextResponse.json({ error: issues }, { status: 400 });
  }

  const data = parsed.data;
  const template = templateLookup[data.template];

  if (!template) {
    return NextResponse.json({ error: "Template não encontrado." }, { status: 400 });
  }

  const creativity = Number.isFinite(data.creativity) ? data.creativity : 0.5;
  const temperature = Math.min(1.1, Math.max(0.15, 0.2 + creativity * 0.8));
  const presencePenalty = Math.min(1, Math.max(0, creativity * 0.6));

  const client = new OpenAI({ apiKey });

  const userBriefing = [
    `Briefing base: ${template.preset}`,
    data.prompt ? `Briefing do cliente: ${data.prompt}` : "Briefing do cliente: sem observações adicionais.",
    `Tom de voz: ${data.tone}`,
    `Formato solicitado: ${data.format}`,
    `Público-alvo prioritário: ${data.audience}`,
    `Idioma de entrega: ${data.language}`,
    "Entregue conteúdo pronto para uso, com estrutura clara e recomendações práticas quando relevante.",
  ].join("\n\n");

  try {
    const completion = await client.chat.completions.create({
      model: defaultModel,
      temperature,
      presence_penalty: presencePenalty,
      frequency_penalty: 0.1,
      max_tokens: 700,
      messages: [
        {
          role: "system",
          content: `${template.system} Responda sempre no idioma solicitado. Produza respostas factuais, claras e adaptadas ao público.`,
        },
        {
          role: "system",
          content:
            "Retorne somente um objeto JSON válido sem comentários ou texto adicional. Utilize as chaves 'summary' (título curto com até 80 caracteres) e 'content' (texto completo solicitado).",
        },
        { role: "user", content: userBriefing },
      ],
    });

    const message = completion.choices[0]?.message?.content?.trim() ?? "";

    if (!message) {
      throw new Error("Resposta vazia do modelo.");
    }

    let summary = template.summaryHint;
    let content = message;

    try {
      const parsedMessage = JSON.parse(message) as { summary?: string; content?: string };
      summary = parsedMessage.summary ? parsedMessage.summary.trim() : summary;
      content = parsedMessage.content ? parsedMessage.content.trim() : content;
    } catch {
      summary = message.split("\n")[0]?.slice(0, 80) || template.summaryHint;
    }

    if (!content) {
      throw new Error("Não foi possível extrair o conteúdo gerado.");
    }

    return NextResponse.json({ summary, content });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Falha desconhecida ao gerar conteúdo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
