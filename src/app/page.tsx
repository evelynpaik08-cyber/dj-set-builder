import { SongDataCredit } from "@/frontend/SongDataCredit";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-10 sm:py-8">
      <main className="flex flex-1 flex-col justify-center">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
          Segwave
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-balance text-ink-soft">
          Turns a playlist into a DJ set: which song goes next, and how to mix
          into it. Still being built.
        </p>
      </main>
      <footer>
        <SongDataCredit />
      </footer>
    </div>
  );
}
