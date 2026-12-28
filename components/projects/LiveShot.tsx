"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Film } from "@/data/projects";
import { useReducedMotion } from "@/lib/motion";

type Props = {
  /** Première image du film : affichée tout de suite, et seule en mode réduit. */
  cover: string;
  film?: Partial<Film>;
  alt?: string;
  sizes: string;
  priority?: boolean;
  position?: string;
  /** Force la lecture ou l'arrêt (aperçu au survol). Absent : selon la visibilité. */
  active?: boolean;
};

type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * Le site du projet en mouvement : une image, puis un film muet en boucle.
 * Le film ne se télécharge qu'à l'approche de l'écran et se met en pause dès
 * qu'il en sort. Animations réduites, économie de données ou réseau très
 * lent : l'image reste seule.
 */
export function LiveShot({ cover, film, alt = "", sizes, priority, position = "object-left-top", active }: Props) {
  const { src, small } = film ?? {};
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const c = (navigator as Navigator & { connection?: Connection }).connection;
    setAllowed(!reduced && !c?.saveData && !/2g/.test(c?.effectiveType ?? ""));
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !src || !small || !allowed) return;
    const load = () => {
      if (video.src) return;
      const wide = video.clientWidth * Math.min(window.devicePixelRatio, 2) > 1000 && window.innerWidth >= 768;
      video.src = wide ? src : small;
    };
    const play = () => {
      load();
      video.play().catch(() => {}); // lecture refusée : l'image reste
    };
    if (active !== undefined) {
      if (active) play();
      else video.pause();
      return;
    }
    const near = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "300px 0px" });
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : video.pause()), { threshold: 0.25 });
    near.observe(video);
    seen.observe(video);
    return () => {
      near.disconnect();
      seen.disconnect();
    };
  }, [src, small, allowed, active]);

  return (
    <>
      <Image src={cover} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${position}`} />
      {src && allowed && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover ${position} transition-opacity duration-300 ${playing ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </>
  );
}
