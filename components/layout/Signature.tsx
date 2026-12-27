/** « DESIGN. CODE. CREATE. » avec les points en lime (à utiliser sur fond sombre). */
export function Signature({ text, className = "", style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const words = text.split(" ");
  return (
    <span className={className} style={style}>
      {words.map((word, i) => {
        const dot = word.endsWith(".");
        return (
          <span key={i}>
            {dot ? word.slice(0, -1) : word}
            {dot && <span className="text-lime">.</span>}
            {i < words.length - 1 && " "}
          </span>
        );
      })}
    </span>
  );
}
