/**
 * « CELSO TOUNKARA® » dans sa forme logo. Partagé par le menu et l'intro :
 * les deux doivent avoir exactement la même typographie pour que le nom de
 * l'intro se pose sur le logo sans saut.
 */
export const BRAND_LETTERS = "CELSO TOUNKARA";

export const brandClass = "font-display font-extrabold uppercase leading-none tracking-[-0.01em] whitespace-nowrap";
export const brandStyle: React.CSSProperties = { fontStretch: "100%" };

export function BrandName({ className = "", ...rest }: React.HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string | boolean>) {
  return (
    <span {...rest} className={`inline-block ${brandClass} ${className}`} style={brandStyle}>
      {BRAND_LETTERS}
      <span className="reg">®</span>
    </span>
  );
}
