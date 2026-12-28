"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { lockScroll } from "@/lib/scroll";

/** Bouton « Voir le film » : la vidéo ne se charge qu'à l'ouverture. */
export function Film() {
  const t = useTranslations("film");
  const boite = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const ouvrir = () => {
    boite.current?.showModal();
    lockScroll(true);
    video.current?.play().catch(() => {}); // lecture refusée : les commandes restent là
  };

  return (
    <>
      <button type="button" onClick={ouvrir} className="btn-rouge">
        <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
          <path d="M1 1l14 8-14 8z" fill="currentColor" />
        </svg>
        {t("open")}
      </button>
      <dialog
        ref={boite}
        aria-label={t("title")}
        data-lenis-prevent
        onClose={() => {
          video.current?.pause();
          lockScroll(false);
        }}
        onClick={(e) => e.target === e.currentTarget && boite.current?.close()}
        className="film m-auto w-[min(94vw,1200px,150svh)] max-w-none overflow-visible bg-transparent p-0"
      >
        <video ref={video} controls playsInline preload="none" poster="/film/cb-tounkara.webp" className="block aspect-video w-full rounded-[18px] bg-papier">
          <source src="/film/cb-tounkara.mp4" type="video/mp4" />
        </video>
        <button type="button" onClick={() => boite.current?.close()} className="btn-rouge mt-4 w-full sm:w-auto">
          {t("close")}
        </button>
      </dialog>
    </>
  );
}
