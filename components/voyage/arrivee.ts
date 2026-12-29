import { getLenis } from "@/lib/scroll";

const OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Va à l'accueil sans défilement visible. */
function saute(but: HTMLElement) {
  const haut = but.getBoundingClientRect().top + window.scrollY;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(haut, { immediate: true, force: true });
  else window.scrollTo({ top: haut, behavior: "instant" });
  but.focus({ preventScroll: true });
}

/** Les trois points tombent de `x, y`, rebondissent à leur place et font monter la page. */
function chute(but: HTMLElement, x: number, y: number, attente: number) {
  but.querySelectorAll<HTMLElement>("[data-trois-points] [data-p]").forEach((e, i) => {
    const r = e.getBoundingClientRect();
    const dx = x + i * 14 - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const passe = { duration: 1050, delay: attente + i * 110, fill: "backwards" } as const;
    // Deux mouvements séparés : le côté glisse, la hauteur tombe et rebondit.
    e.animate([{ transform: `translate3d(${dx}px,0,0)` }, { transform: "none" }], { ...passe, easing: "cubic-bezier(.2,.6,.4,1)" });
    e.firstElementChild?.animate(
      [
        { transform: `translate3d(0,${dy}px,0) scale(.3)`, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: "translate3d(0,0,0) scale(1.18,.8)", offset: 0.5, easing: "cubic-bezier(.1,.5,.4,1)" },
        { transform: "translate3d(0,-90%,0) scale(.95,1.06)", offset: 0.7, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: "translate3d(0,0,0) scale(1.1,.9)", offset: 0.88 },
        { transform: "none" },
      ],
      passe,
    );
  });
  but.querySelectorAll<HTMLElement>("[data-monte]").forEach((e, i) =>
    e.animate([{ transform: "translate3d(0,115%,0)" }, { transform: "none" }], { duration: 950, delay: attente + 480 + i * 110, easing: OUT, fill: "backwards" }),
  );
  but.querySelectorAll<HTMLElement>("[data-suit]").forEach((e, i) =>
    e.animate([{ opacity: 0, transform: "translate3d(0,40px,0)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: attente + 760 + i * 120, easing: OUT, fill: "backwards" }),
  );
}

let enCours = false;

/**
 * Du voyage à l'accueil. Avec `depuisLogo`, le grand logo de la fin rétrécit
 * jusqu'à sa place dans le menu, puis ses points tombent dans la page.
 */
export function arrivee(depuisLogo: boolean) {
  const but = document.getElementById("accueil");
  const logo = document.querySelector<SVGElement>(".entete a svg");
  const barre = document.querySelector<HTMLElement>(".entete");
  if (!but || enCours) return;
  if (!logo || !barre) return saute(but);

  // La barre est encore cachée au-dessus de l'écran : on calcule sa place finale.
  const b = barre.getBoundingClientRect();
  const r = logo.getBoundingClientRect();
  const x = r.left;
  const y = r.top - b.top;

  if (!depuisLogo) {
    saute(but);
    chute(but, x, y + r.height / 2, 120);
    return;
  }

  enCours = true;
  // Place du logo de la fin : même dessin, dans un cadre de 1920 × 1080 centré.
  const W = document.documentElement.clientWidth;
  const H = [...document.querySelectorAll<HTMLElement>(".voyage > div")].find((e) => e.clientHeight)?.clientHeight ?? window.innerHeight;
  const k = Math.min(W / 1920, H / 1080);
  const X = (W - 1920 * k) / 2 + 218.75 * k;
  const Y = (H - 1080 * k) / 2 + 397.5 * k;
  const taille = (1477.5 * k) / r.width;

  const voile = document.createElement("div");
  voile.setAttribute("aria-hidden", "true");
  voile.style.cssText = "position:fixed;inset:0;z-index:120;pointer-events:none;color:rgb(var(--encre))";
  const fond = document.createElement("div");
  fond.style.cssText = "position:absolute;inset:0;background:rgb(var(--papier))";
  const copie = logo.cloneNode(true) as SVGElement;
  copie.removeAttribute("class");
  copie.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${r.width}px;height:${r.height}px;transform-origin:0 0`;
  voile.append(fond, copie);
  document.body.append(voile);

  const vol = copie.animate([{ transform: `translate(${X - x}px,${Y - y}px) scale(${taille})` }, { transform: "none" }], { duration: 820, easing: "cubic-bezier(.75,0,.15,1)", fill: "both" });
  fond.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 560, fill: "both" });
  saute(but);
  chute(but, x, y + r.height / 2, 700);
  const fini = () => {
    voile.remove();
    enCours = false;
  };
  // Le vrai logo est exactement dessous quand la copie disparaît.
  vol.finished.then(() => setTimeout(fini, 120), fini);
}
