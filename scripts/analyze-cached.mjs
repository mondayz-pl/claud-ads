/**
 * Demo analysis of sadlowskimarketing.pl using pre-fetched content
 * (DNS not available in sandbox — content gathered via WebFetch)
 */
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const url = "https://sadlowskimarketing.pl";

// Content gathered from actual website fetch + web search research
const pageContent = `
Maciej Sadłowski - Kursy Marketingowe Online
sadlowskimarketing.pl

Tworzę kursy, które skupiają się na praktycznych aspektach marketingu internetowego.
Nie szukaj u mnie kursów motywacyjnych.

Specializations:
- Facebook & Instagram advertising campaigns (Meta Ads)
- YouTube advertising
- TikTok marketing
- Google Ads
- Social media client acquisition strategies

== OFERTA AUDYTU ==

🔥 Audyt Twojego konta reklamowego

Pakiet ZAAWANSOWANY VIP - 799 zł (promocja z 1399 zł)

Zawiera:
- Kurs Facebook/Instagram ads
- Certyfikat ukończenia
- Bonus: ChatGPT w reklamach
- Bonus: Jak promować lokalną firmę na Facebooku i Instagramie
- Bonus: Canva dla reklamodawców
- 🔥 Audyt Twojego konta reklamowego (wartość 399 PLN)
- Bonus: Google Ads – czy warto wykorzystać i jakie są możliwości (wartość 399 PLN)

Kontakt: hello@sadlowskimarketing.pl

== BLOG / ARTYKUŁY ==
- Budżet Meta Ads – jak optymalizować wydatki przy rosnących kosztach kliknięć?
- Jak połączyć formularze Meta Ads z Google Sheets [PORADNIK]
- Jak połączyć konto reklamowe Meta Ads z Google Analytics?
- Jak wybrać cel kampanii w Meta Ads, żeby reklamy naprawdę działały
- Dlaczego FB ucina zasięgi postów?
- Jak zmienić nazwę strony na Facebooku
- Wideo: Jak promować lokalną firmę na Facebooku i Instagramie

== O AUTORZE ==
Maciej Sadłowski – założyciel firmy 3Mindset.
Platforma skupia się na współpracy ze specjalistami z różnych dziedzin marketingu cyfrowego:
SEO, reklam w mediach społecznościowych, content marketingu i analityki internetowej.
Szkolenia dotyczące efektywnych reklam na Facebooku i Instagramie,
obejmujące konfigurację konta reklamowego, projektowanie kampanii oraz tworzenie angażujących zestawów reklam.

== KURSY ==
- Kurs Meta Ads (Facebook/Instagram)
- Materiały wideo i tekstowe
- Certyfikaty ukończenia
`;

console.log(`\nAnalizuję: ${url}\nPrzez Claude Opus...\n`);
console.log("─".repeat(60) + "\n");

const stream = client.messages.stream({
  model: "claude-opus-4-6",
  max_tokens: 4096,
  system: `Jesteś ekspertem od marketingu cyfrowego i reklam Google Ads / Meta Ads.
Analizujesz strony internetowe agencji marketingowych i freelancerów oferujących usługi audytu reklam.
Twoje analizy są konkretne, oparte na faktach ze strony i skupiają się na:
- Ofercie usług audytu reklam
- Cenniku i przejrzystości kosztów
- Wiarygodności i social proof
- UX strony ofertowej
- Pozycjonowaniu rynkowym i konkurencyjności

Odpowiadasz WYŁĄCZNIE w formacie JSON bez żadnego dodatkowego tekstu.`,
  messages: [
    {
      role: "user",
      content: `Przeanalizuj poniższą stronę pod kątem oferty audytu reklam (Google Ads, Meta Ads).

URL: ${url}

TREŚĆ STRONY:
${pageContent}

Zwróć kompletną analizę TYLKO jako JSON w formacie:
{
  "url": "${url}",
  "companyName": "nazwa firmy lub osoby",
  "overallScore": <liczba 0-100>,
  "summary": "2-3 zdania podsumowania",
  "sections": [
    {
      "title": "Oferta audytu",
      "score": <0-100>,
      "findings": ["obserwacja 1", "obserwacja 2", "obserwacja 3"],
      "recommendations": ["rekomendacja 1", "rekomendacja 2"]
    },
    {
      "title": "Cennik",
      "score": <0-100>,
      "findings": ["obserwacja 1", "obserwacja 2"],
      "recommendations": ["rekomendacja 1", "rekomendacja 2"]
    },
    {
      "title": "Social proof i wiarygodność",
      "score": <0-100>,
      "findings": ["obserwacja 1", "obserwacja 2"],
      "recommendations": ["rekomendacja 1", "rekomendacja 2"]
    },
    {
      "title": "UX i konwersja",
      "score": <0-100>,
      "findings": ["obserwacja 1", "obserwacja 2"],
      "recommendations": ["rekomendacja 1", "rekomendacja 2"]
    }
  ],
  "pricing": {
    "found": true,
    "details": "Szczegółowy opis znalezionego cennika",
    "competitiveness": "Ocena konkurencyjności cenowej na rynku polskim (1-2 zdania)"
  },
  "strengths": ["mocna strona 1", "mocna strona 2", "mocna strona 3"],
  "weaknesses": ["słaba strona 1", "słaba strona 2", "słaba strona 3"],
  "topRecommendations": [
    "Najważniejsza rekomendacja",
    "Druga rekomendacja",
    "Trzecia rekomendacja"
  ]
}`,
    },
  ],
});

let fullText = "";
stream.on("text", (text) => {
  process.stdout.write(text);
  fullText += text;
});

const finalMsg = await stream.finalMessage();

console.log("\n\n" + "─".repeat(60));
console.log("Analiza zakończona.");
console.log(
  `Tokeny: input=${finalMsg.usage.input_tokens}, output=${finalMsg.usage.output_tokens}`
);
