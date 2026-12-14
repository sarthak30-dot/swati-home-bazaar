/**
 * Shared "title + view all" row — the one place a catalogue section header
 * is laid out, used by every homepage shelf (and any future grid section)
 * so the title size, weight and link styling never drift between them.
 *
 * `viewAllHref` is a plain string rather than a typed `<Link search={...}>`:
 * callers link with literal `?brand=`/`?maxPrice=` query strings that aren't
 * part of /shop's own validated search schema, which alias-resolves them on
 * load (see ProductShelf's own note on this).
 */
export function SectionHeader({
  title,
  viewAllHref,
  className,
}: {
  title: string;
  viewAllHref?: string;
  className?: string;
}) {
  return (
    <div
      className={
        className ??
        "flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3"
      }
    >
      <h2 className="font-display text-base font-bold text-ink-primary sm:text-lg">{title}</h2>
      {viewAllHref && (
        <a
          href={viewAllHref}
          className="shrink-0 text-xs font-bold tracking-wide text-brand-primary hover:underline"
        >
          VIEW ALL
        </a>
      )}
    </div>
  );
}
