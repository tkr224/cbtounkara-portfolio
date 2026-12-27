// Sans dépendance à React : importé par le layout serveur.

export const MOTION_KEY = "ct-motion";
export const INTRO_KEY = "ct-intro";

/**
 * Script en ligne exécuté dans <head>, avant le rendu :
 * - classe `js` (les apparitions au scroll ne masquent rien sans JavaScript) ;
 * - préférence d'animation (choix mémorisé, sinon réglage de l'appareil) ;
 * - classe `intro` à la première page vue de la visite (sessionStorage).
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');var r=false;try{var m=localStorage.getItem('${MOTION_KEY}');r=m?m==='reduced':matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}d.dataset.motion=r?'reduced':'full';try{if(!sessionStorage.getItem('${INTRO_KEY}')){sessionStorage.setItem('${INTRO_KEY}','1');d.classList.add('intro')}}catch(e){}})()`;
