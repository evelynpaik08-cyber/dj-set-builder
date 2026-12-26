"use client";

import { forgetSaved } from "@/frontend/saved";

/**
 * Shows when something breaks. The set comes back on every visit, so if the set
 * itself is what breaks the app, clearing it is the only way out.
 */
export default function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-4">
      <h1 className="text-[26px] leading-8 font-bold tracking-tight">Something broke</h1>
      <p className="mt-1.5 text-pretty text-ink-soft">
        Try again first. If it keeps happening, start over. That clears the set, ratings and edits saved in this
        browser.
      </p>
      <div className="mt-6 flex gap-1.5">
        <button type="button" onClick={retry} className="h-12 cursor-pointer rounded bg-ink px-6 text-[17px] font-bold text-black">
          Try again
        </button>
        <button
          type="button"
          onClick={() => {
            forgetSaved();
            window.location.reload();
          }}
          className="key h-12 rounded px-6 text-[17px]"
        >
          Start over
        </button>
      </div>
    </main>
  );
}
