// GetSongBPM is free, but suspends accounts whose site doesn't link back.
// Keep this visible for as long as Segwave uses its data, and keep it a
// normal link (no "nofollow").
export function SongDataCredit() {
  return (
    <p className="text-sm text-ink-soft">
      Song data from{" "}
      <a
        href="https://getsongbpm.com"
        className="inline-block py-3 focus-visible:-outline-offset-1 text-ink underline decoration-ink-soft underline-offset-4 transition-colors hover:decoration-accent"
      >
        GetSongBPM
      </a>
    </p>
  );
}
