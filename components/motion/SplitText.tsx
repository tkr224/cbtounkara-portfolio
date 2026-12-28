/**
 * Découpe un texte en mots masqués qui montent l'un après l'autre quand un
 * parent <InView> reçoit `is-in` (ou dès le chargement avec `onLoad`).
 * Les lecteurs d'écran lisent le texte entier.
 */
export function SplitText({
  text,
  delay = 0,
  offset = 0,
  after,
  onLoad = false,
}: {
  text: string;
  delay?: number;
  offset?: number;
  /** Ajouté au dernier mot, sans possibilité de retour à la ligne (ex. un point rouge). */
  after?: React.ReactNode;
  /**
   * Animation au chargement de la page, sans masque ni attente du JS :
   * pour les titres en haut de page, peints dès le premier affichage (LCP).
   */
  onLoad?: boolean;
}) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={i}>
            <span className={onLoad ? "inline-block" : "split-w"}>
              <span className={onLoad ? "split-load" : "split-i"} style={{ "--w": i + offset, "--d": `${delay}s` } as React.CSSProperties}>
                {word}
                {i === words.length - 1 && after}
              </span>
            </span>
            {i < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </>
  );
}
