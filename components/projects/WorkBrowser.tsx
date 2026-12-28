import { ProjectChapter, type ChapterLabels } from "./ProjectChapter";
import type { TileData } from "./toTile";

type Props = {
  projects: (TileData & { slogan?: string })[];
  labels: { title: string; intro: string; chapter: ChapterLabels };
};

/** Page Projets : un titre, puis un chapitre par projet du studio. */
export function WorkBrowser({ projects, labels }: Props) {
  return (
    <>
      <header data-nav="light" className="bg-papier text-encre">
        <div className="container-x pb-14 pt-14 md:pb-20 md:pt-20">
          <h1 className="hero-fade text-[clamp(3rem,9vw,8.5rem)] font-bold leading-[0.95] tracking-[-0.035em]">{labels.title}</h1>
          <p className="hero-fade mt-6 max-w-[46ch] text-[clamp(1.125rem,1.6vw,1.375rem)] leading-snug text-encre/80">{labels.intro}</p>
        </div>
      </header>
      {projects.map((project, i) => (
        <ProjectChapter key={project.slug} project={project} index={i} labels={labels.chapter} />
      ))}
    </>
  );
}
