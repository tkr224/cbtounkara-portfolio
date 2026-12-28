// Sans dépendance à React : importé par le layout serveur.

export const MOTION_KEY = "ct-motion";

/**
 * Script en ligne exécuté dans <head>, avant le rendu :
 * - classe `js` (les apparitions au scroll ne masquent rien sans JavaScript) ;
 * - préférence d'animation (choix mémorisé, sinon réglage de l'appareil) ;
 * - `data-voyage` sur l'accueil : le menu reste caché tant que le voyage est à l'écran.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');var r=false;try{var m=localStorage.getItem('${MOTION_KEY}');r=m?m==='reduced':matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}d.dataset.motion=r?'reduced':'full';if(/^\\/(fr|en)?\\/?$/.test(location.pathname)&&!location.hash)d.dataset.voyage='on'})()`;
