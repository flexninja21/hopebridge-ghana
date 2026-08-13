export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ol-gold)]">
          {eyebrow}
        </p>
      )}
      <h1 className="display mt-2 text-3xl text-[var(--ol-ink)] md:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-3xl text-[var(--ol-muted)]">{children}</div>}
    </div>
  );
}
