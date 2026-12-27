"use client";

import { useEffect, useState } from "react";

/** Heure de Conakry (GMT), mise à jour chaque minute. Vide au rendu serveur. */
export function LocalTime({ locale }: { locale: string }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
      timeZone: "Africa/Conakry",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [locale]);

  return (
    <time suppressHydrationWarning className="tabular-nums">
      {time || "--:--"} GMT
    </time>
  );
}
