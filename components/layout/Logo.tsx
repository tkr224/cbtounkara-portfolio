import { CB, NOM } from "@/lib/marque";

type Props = { className?: string; /** Le symbole seul, sans « Tounkara ». */ seul?: boolean };

/** Logo CB Tounkara. Il prend la couleur du texte autour de lui. */
export function Logo({ className = "", seul = false }: Props) {
  return (
    <svg viewBox={seul ? "9 15 75 70" : "9 12 394 78"} className={className} role="img" aria-label="CB Tounkara" fill="currentColor">
      {CB.map((d) => (
        <path key={d.slice(0, 24)} d={d} transform="translate(0 100)" />
      ))}
      {!seul && (
        <g transform="translate(108 78) scale(.98)" fill="none" stroke="currentColor" strokeWidth={10.6} strokeLinecap="round" strokeLinejoin="round">
          {NOM.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
    </svg>
  );
}
