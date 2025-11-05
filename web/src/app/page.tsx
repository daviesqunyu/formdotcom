import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="p-4 border-b flex items-center gap-3">
        <Image src="/logo.svg" alt="form.com" width={36} height={36} />
        <div className="text-xl font-semibold">form.com</div>
      </header>
      <main className="max-w-5xl mx-auto p-6 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Find vibes now in Nairobi</h1>
          <p className="text-neutral-600 mb-6">Live map of events and chill spots — updated in real-time.</p>
          <div className="flex gap-3">
            <a href="/map" className="px-4 py-2 rounded bg-neutral-900 text-white">Open Map</a>
            <a href="https://supabase.com" target="_blank" className="px-4 py-2 rounded border">How it works</a>
          </div>
        </div>
        <div className="rounded-2xl border p-4 bg-neutral-50">
          <div className="aspect-video w-full rounded-lg bg-[url('/logo.svg')] bg-center bg-no-repeat bg-contain" />
        </div>
      </main>
      <footer className="p-4 border-t text-xs text-neutral-500 text-center">Nairobi, Kenya · Beta</footer>
    </div>
  );
}
