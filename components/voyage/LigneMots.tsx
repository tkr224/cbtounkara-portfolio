/** Une phrase découpée en mots et en lettres. Le point final (ou celui du « ? ») n'est pas écrit : c'est le point rouge. */
export function Mots({ texte }: { texte: string }) {
  const question = texte.endsWith("?");
  const mots = (question ? texte : texte.replace(/\.$/, "")).split(" ");
  return (
    <>
      {mots.map((mot, w) => (
        <span key={w}>
          <span data-mot className="mot">
            {[...mot].map((c, j) => (
              <span key={j} data-l className="lettre">
                {c === "?" ? <span className="sans-rond">?</span> : c}
                {c === "?" && <i data-fin className="dessous" />}
              </span>
            ))}
            {!question && w === mots.length - 1 && <i data-fin className="final" />}
          </span>{" "}
        </span>
      ))}
    </>
  );
}
