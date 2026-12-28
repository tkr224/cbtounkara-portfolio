/**
 * Emplacement neutre aux couleurs du site, en attendant une vraie capture.
 * Aucune image de stock : le nom du projet en grand, une trame, une étiquette.
 */
export function ProjectPlaceholder({ name, label, showName = true }: { name: string; label?: string; showName?: boolean }) {
  return (
    <div className="theme-dark absolute inset-0 overflow-hidden bg-encre text-papier">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(var(--papier) / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--papier) / 0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {showName && (
      <p
        aria-hidden="true"
        className="absolute -bottom-[0.12em] left-[0.06em] whitespace-nowrap font-display text-[clamp(4rem,13vw,11rem)] font-bold leading-none tracking-[-0.03em] text-transparent"
        style={{ WebkitTextStroke: "1px rgb(var(--papier) / 0.28)", fontStretch: "75%" }}
      >
        {name}
      </p>
      )}
      {label && <PlaceholderLabel label={label} />}
    </div>
  );
}

/** Étiquette « Capture à venir », posée sur le cadre. */
export function PlaceholderLabel({ label }: { label: string }) {
  return (
    <p className="eyebrow absolute left-5 top-5 flex items-center gap-2 text-papier/70">
      <span aria-hidden="true" className="block h-2 w-2 bg-rouge" />
      {label}
    </p>
  );
}
