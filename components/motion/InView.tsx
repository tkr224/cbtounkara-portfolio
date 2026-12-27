"use client";

import { useEffect, useRef } from "react";

type Props = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "ul" | "ol" | "header" | "li";
  children: React.ReactNode;
};

/**
 * Ajoute la classe `is-in` quand le bloc entre dans l'écran (une seule fois).
 * Les animations elles-mêmes sont en CSS (.rv, .split-i dans globals.css).
 */
export function InView({ as: Tag = "div", className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("is-in");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref as React.Ref<never>} className={className} {...rest}>
      {children}
    </Tag>
  );
}
