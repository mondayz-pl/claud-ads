import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; ClaudAds/1.0)",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "pl,en;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  });
  const html = await res.text();
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s{3,}/g, "\n\n")
    .trim()
    .slice(0, 8000);
}

const url = "https://sadlowskimarketing.pl";
console.log(`\nPobieram stronę: ${url}\n`);
const content = await fetchPage(url);
console.log("Treść strony (pierwsze 500 znaków):");
console.log(content.slice(0, 500));
console.log("\n---\nAnalizuję przez Claude...\n");

const stream = client.messages.stream({
  model: "claude-opus-4-6",
  max_tokens: 4096,
  system: `Jesteś ekspertem od marketingu cyfrowego i reklam Google Ads / Meta Ads.
Analizujesz strony internetowe agencji marketingowych oferujących usługi audytu reklam.
Odpowiadasz WYŁĄCZNIE w formacie JSON bez żadnego dodatkowego tekstu.`,
  messages: [
    {
      role: "user",
      content: `Przeanalizuj poniższą stronę pod kątem oferty audytu reklam (Google Ads, Meta Ads).

URL: ${url}

TREŚĆ STRONY:
${content}

Zwróć analizę TYLKO jako JSON:
{
  "url": "${url}",
  "companyName": "nazwa",
  "overallScore": 75,
  "summary": "2-3 zdaniowe podsumowanie",
  "sections": [
    {"title": "Oferta audytu", "score": 80, "findings": ["..."], "recommendations": ["..."]},
    {"title": "Cennik", "score": 60, "findings": ["..."], "recommendations": ["..."]},
    {"title": "Social proof i wiarygodność", "score": 70, "findings": ["..."], "recommendations": ["..."]},
    {"title": "UX i konwersja", "score": 65, "findings": ["..."], "recommendations": ["..."]}
  ],
  "pricing": {
    "found": true,
    "details": "opis cennika",
    "competitiveness": "ocena ceny na rynku polskim"
  },
  "strengths": ["mocna strona 1", "mocna strona 2", "mocna strona 3"],
  "weaknesses": ["słaba strona 1", "słaba strona 2", "słaba strona 3"],
  "topRecommendations": ["rekomendacja 1", "rekomendacja 2", "rekomendacja 3"]
}`,
    },
  ],
});

let fullText = "";
stream.on("text", (text) => {
  process.stdout.write(text);
  fullText += text;
});

await stream.finalMessage();
console.log("\n\n--- ANALIZA ZAKOŃCZONA ---");
