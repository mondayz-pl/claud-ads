import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl font-bold mb-4">Claud Ads</h1>
        <p className="text-lg text-gray-600 mb-8">
          Automatyczny audyt stron z ofertą reklam Google Ads i Meta Ads
          oparty na Claude AI
        </p>
        <Link
          href="/ads"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Rozpocznij audyt →
        </Link>
      </div>
    </main>
  );
}
