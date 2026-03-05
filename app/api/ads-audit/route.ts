import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function fetchPageContent(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; ClaudAds/1.0; +https://github.com/claud-ads)",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "pl,en;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Nie można pobrać strony: ${response.status}`);
  }

  const html = await response.text();

  // Strip HTML tags and extract readable text
  const text = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s{3,}/g, "\n\n")
    .trim();

  // Limit to ~8000 chars to stay within token budget
  return text.slice(0, 8000);
}

const AUDIT_SYSTEM_PROMPT = `Jesteś ekspertem od marketingu cyfrowego i reklam Google Ads / Meta Ads.
Analizujesz strony internetowe agencji marketingowych, freelancerów i firm oferujących usługi audytu reklam.
Twoje analizy są konkretne, oparte na faktach ze strony i skupiają się na:
- Ofercie usług audytu reklam
- Cenniku i przejrzystości kosztów
- Wiarygodności i social proof
- UX strony ofertowej
- Pozycjonowaniu rynkowym

Zawsze odpowiadasz WYŁĄCZNIE w formacie JSON — bez żadnego dodatkowego tekstu.`;

const AUDIT_USER_PROMPT = (url: string, content: string) => `
Przeanalizuj poniższą stronę internetową pod kątem oferty audytu reklam (Google Ads, Meta Ads lub podobnych).

URL: ${url}

TREŚĆ STRONY:
${content}

Zwróć analizę TYLKO jako JSON w następującym formacie (bez żadnego tekstu przed/po JSON):
{
  "url": "${url}",
  "companyName": "nazwa firmy/osoby",
  "overallScore": 75,
  "summary": "Krótkie podsumowanie (2-3 zdania)",
  "sections": [
    {
      "title": "Oferta audytu",
      "score": 80,
      "findings": ["obserwacja 1", "obserwacja 2"],
      "recommendations": ["rekomendacja 1"]
    },
    {
      "title": "Cennik",
      "score": 60,
      "findings": ["obserwacja 1"],
      "recommendations": ["rekomendacja 1"]
    },
    {
      "title": "Social proof i wiarygodność",
      "score": 70,
      "findings": ["obserwacja 1"],
      "recommendations": ["rekomendacja 1"]
    },
    {
      "title": "UX i konwersja",
      "score": 65,
      "findings": ["obserwacja 1"],
      "recommendations": ["rekomendacja 1"]
    }
  ],
  "pricing": {
    "found": true,
    "details": "Opis znalezionego cennika",
    "competitiveness": "Ocena konkurencyjności ceny na rynku polskim"
  },
  "strengths": ["mocna strona 1", "mocna strona 2", "mocna strona 3"],
  "weaknesses": ["słaba strona 1", "słaba strona 2", "słaba strona 3"],
  "topRecommendations": [
    "Najważniejsza rekomendacja",
    "Druga rekomendacja",
    "Trzecia rekomendacja"
  ]
}
`;

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "Brak URL" }, { status: 400 });
    }

    // Validate URL
    const parsedUrl = new URL(url);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "Nieprawidłowy URL" },
        { status: 400 }
      );
    }

    // Fetch page content
    let pageContent: string;
    try {
      pageContent = await fetchPageContent(url);
    } catch (err) {
      return NextResponse.json(
        {
          error: `Nie można pobrać strony: ${err instanceof Error ? err.message : String(err)}`,
        },
        { status: 422 }
      );
    }

    // Stream response from Claude
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const claudeStream = client.messages.stream({
            model: "claude-opus-4-6",
            max_tokens: 4096,
            thinking: { type: "enabled", budget_tokens: 2048 },
            system: AUDIT_SYSTEM_PROMPT,
            messages: [
              {
                role: "user",
                content: AUDIT_USER_PROMPT(url, pageContent),
              },
            ],
          });

          // Stream text deltas to the client
          claudeStream.on("text", (text) => {
            controller.enqueue(encoder.encode(text));
          });

          // Wait for completion and get final message
          const finalMessage = await claudeStream.finalMessage();

          // Extract the text content (JSON)
          const textBlock = finalMessage.content.find(
            (b) => b.type === "text"
          );
          if (textBlock && textBlock.type === "text") {
            // The text was already streamed chunk by chunk above.
            // We don't re-send it — just close the stream.
          }

          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error("Ads audit error:", err);
    return NextResponse.json(
      { error: "Wewnętrzny błąd serwera" },
      { status: 500 }
    );
  }
}
