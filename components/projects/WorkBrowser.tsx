"use client";

import { useEffect, useState } from "react";
import { refreshScrollTriggers } from "@/lib/gsap";
import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";
import type { TileData } from "./ProjectTile";
import { ProjectChapter, type ChapterLabels } from "./ProjectChapter";
import { DemoIndex } from "./DemoIndex";

type Filter = "all" | "projects" | "demos";
const FILTERS: Filter[] = ["all", "projects", "demos"];
const PARAM = "type";

type Props = {
  projects: (TileData & { slogan?: string })[];
  demos: TileData[];
  labels: {
    eyebrow: string;
    title: string;
    intro: string;
    countText: string;
    filterLabel: string;
    all: string;
    projects: string;
    demos: string;
    projectsTitle: string;
    projectsIntro: string;
    demosTitle: string;
    demosIntro: string;
    colProject: string;
    colDomain: string;
    chapter: ChapterLabels;
  };
};

const count = (n: number) => String(n).padStart(2, "0");

/**
 * Page Réalisations : en-tête avec les filtres (Tous / Projets / Démos, gardés
 * dans l'adresse ?type=…), les vrais projets en chapitres, puis l'index des démos.
 */
export function WorkBrowser({ projects, demos, labels }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get(PARAM);
    if (value === "projects" || value === "demos") setFilter(value);
  }, []);

  const choose = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  };

  useEffect(() => refreshScrollTriggers(50), [filter]);

  const totals: Record<Filter, number> = { all: projects.length + demos.length, projects: projects.length, demos: demos.length };
  const showProjects = filter !== "demos";
  const showDemos = filter !== "projects";

  return (
    <>
      {/* En-tête : titre géant, compteur, filtres en texte. */}
      <header data-nav="light" className="relative overflow-hidden bg-cloud text-navy">
        <div className="container-x pb-10 pt-14 md:pb-14 md:pt-20">
          <div className="hero-fade flex items-center justify-between gap-6 text-navy/70" style={{ "--d": "-0.3s" } as React.CSSProperties}>
            <p className="eyebrow flex items-center gap-3">
              <span aria-hidden="true" className="block h-2.5 w-2.5 bg-navy" />
              {labels.eyebrow}
            </p>
            <p className="eyebrow">{labels.countText}</p>
          </div>
          <h1
            className="mt-8 font-display text-[clamp(2.75rem,12.4vw,12.5rem)] font-black uppercase leading-[0.82] tracking-[-0.05em] [overflow-wrap:anywhere]"
            style={{ fontStretch: "80%" }}
          >
            <SplitText text={labels.title.replace(/\.$/, "")} after={<span>.</span>} onLoad />
          </h1>
          <div className="mt-10 grid gap-8 border-t-2 border-navy pt-6 lg:grid-cols-12 lg:items-start">
            <p className="hero-fade text-[clamp(1.0625rem,1.5vw,1.3rem)] leading-snug text-navy/80 lg:col-span-6" style={{ "--d": "-0.1s" } as React.CSSProperties}>
              {labels.intro}
            </p>
            <div role="group" aria-label={labels.filterLabel} className="hero-fade flex flex-wrap gap-x-6 gap-y-2 lg:col-span-6 lg:justify-end" style={{ "--d": "0s" } as React.CSSProperties}>
              {FILTERS.map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => choose(f)}
                    className={`group flex min-h-[44px] items-baseline gap-2 font-display text-[clamp(1.4rem,2.4vw,2rem)] font-black uppercase tracking-[-0.02em] transition-colors ${
                      active ? "text-navy" : "text-navy/50 hover:text-navy"
                    }`}
                    style={{ fontStretch: "85%" }}
                  >
                    <span className={active ? "underline decoration-[3px] underline-offset-[0.18em]" : ""}>{labels[f]}</span>
                    <sup aria-hidden="true" className="text-[12px] font-bold">
                      {count(totals[f])}
                    </sup>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Vrais projets : un chapitre chacun. */}
      <section hidden={!showProjects} aria-label={labels.projectsTitle}>
        <div data-nav="light" className="bg-cloud text-navy">
          <InView as="div" className="container-x flex flex-col gap-3 pb-10 md:flex-row md:items-baseline md:justify-between md:pb-14">
            <h2 className="rv font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-black uppercase tracking-[-0.02em]" style={{ fontStretch: "85%" }}>
              {labels.projectsTitle}
            </h2>
            <p className="rv max-w-md text-[16px] leading-relaxed text-navy/75 md:text-right">{labels.projectsIntro}</p>
          </InView>
        </div>
        {projects.map((project, i) => (
          <ProjectChapter key={project.slug} project={project} index={i} labels={labels.chapter} />
        ))}
      </section>

      {/* Démos : index en tableau. */}
      <section hidden={!showDemos} data-nav="light" aria-labelledby="demos-title" className="border-t-2 border-navy bg-cloud py-20 text-navy md:py-28">
        <div className="container-x">
          <InView as="header" className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end">
            <h2
              id="demos-title"
              className="font-display text-[clamp(2.75rem,8vw,7rem)] font-black uppercase leading-[0.86] tracking-[-0.045em] lg:col-span-6"
              style={{ fontStretch: "80%" }}
            >
              <SplitText text={labels.demosTitle} />
            </h2>
            <p className="rv max-w-xl text-[16px] leading-relaxed text-navy/80 lg:col-span-5 lg:col-start-8">{labels.demosIntro}</p>
          </InView>
          <DemoIndex demos={demos} startIndex={projects.length} labels={{ view: labels.chapter.view, project: labels.colProject, domain: labels.colDomain }} />
        </div>
      </section>
    </>
  );
}
