import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900">
          MindShelf
        </h1>
        <p className="text-lg text-gray-600">
          Dağınık bookmark çöplüğünü, yapay zekâ ile düzenlenen bir zihin rafına
          dönüştür. Linkleri kaydet, geri kalanını MindShelf halletsin.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          >
            Giriş Yap / Kayıt Ol
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-full border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition"
          >
            Rafıma Git
          </Link>
        </div>
        <p className="text-sm text-gray-400">
          Mobilde herhangi bir uygulamadan “Paylaş &gt; MindShelf” diyerek link
          ekleyebilirsin.
        </p>
      </div>
    </div>
  );
}


