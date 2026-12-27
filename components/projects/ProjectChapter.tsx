import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { TileData } from "./ProjectTile";
import { LiveShot } from "./LiveShot";
import { PlaceholderLabel, ProjectPlaceholder } from "./ProjectPlaceholder";

export type ChapterLabels = { view: string; open: string; placeholder: string; stack: string; chapter: string };

type Props = { project: TileData & { slogan?: string }; index: number; labels: ChapterLabels };

const n2 = (i: number) => String(i + 1).padStart(2, "0");

/** Visuel d'un projet (capture ou emplacement neutre), avec zoom au survol. */
function Visual({
  project,
  sizes,
  className = "",
  position = "object-left-top",
  label,
  showName = true,
  shot = "wide",
}: {
  project: TileData;
  sizes: string;
  className?: string;
  position?: string;
  label: string;
  showName?: boolean;
  /** Cadre large, vertical (film mobile si le projet en a un) ou détail fixe. */
  shot?: "wide" | "portrait" | "detail";
}) {
  const media = shot === "portrait" && project.portrait ? { cover: project.portrait.cover, film: project.portrait } : { cover: project.cover, film: project.film };
  return (
    <div className={`relative overflow-hidden bg-navy ${className}`}>
      <div className="tile-img absolute inset-0">
        {media.cover ? (
          shot === "detail" ? (
            <Image src={project.detail ?? media.cover} alt="" fill sizes={sizes} className={`object-cover ${position}`} />
          ) : (
            <LiveShot cover={media.cover} film={media.film} sizes={sizes} position={position} />
          )
        ) : (
          <ProjectPlaceholder name={project.name} showName={showName} />
        )}
      </div>
      {!project.cover && (
        <span aria-hidden="true">
          <PlaceholderLabel label={label} />
        </span>
      )}
    </div>
  );
}

function Meta({ project, labels, dark }: { project: TileData; labels: ChapterLabels; dark?: boolean }) {
  return (
    <>
      <p className={`mt-4 max-w-[46ch] text-[16px] leading-relaxed ${dark ? "text-cloud/80" : "text-navy/80"}`}>{project.summary}</p>
      {project.stack.length > 0 && (
        <ul aria-label={labels.stack} className={`mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[13px] font-medium ${dark ? "text-cloud/70" : "text-navy/70"}`}>
          {project.stack.slice(0, 6).map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      )}
    </>
  );
}

function OpenLink({ slug, label, dark }: { slug: string; label: string; dark?: boolean }) {
  return (
    <Link href={`/realisations/${slug}`} className={`mt-7 ${dark ? "btn-lime" : "btn-navy"}`}>
      {label} <span aria-hidden="true" className="btn-arrow">→</span>
    </Link>
  );
}

/**
 * Un vrai projet présenté comme un chapitre. Quatre compositions qui
 * alternent (bord à bord, partage, nom autour du visuel, collage) : aucune
 * carte répétée.
 */
export function ProjectChapter({ project, index, labels }: Props) {
  const variant = index % 4;
  const chapter = labels.chapter.replace("{n}", n2(index));
  const label = (dark?: boolean) => (
    <p className={`eyebrow flex items-center gap-3 ${dark ? "text-cloud/70" : "text-navy/70"}`}>
      <span aria-hidden="true" className={`block h-2.5 w-2.5 ${dark ? "bg-lime" : "bg-navy"}`} />
      {chapter} — {project.domain}
    </p>
  );
  const visualLink = (children: React.ReactNode, className = "") => (
    <Link
      href={`/realisations/${project.slug}`}
      data-cursor="view"
      data-cursor-label={labels.view}
      className={`tile group block focus-visible:outline-offset-8 ${className}`}
    >
      <span className="sr-only">
        {labels.open} : {project.name}
      </span>
      {children}
    </Link>
  );

  // A. Bord à bord : visuel plein écran, nom posé sur une bande navy.
  if (variant === 0) {
    return (
      <article data-nav="dark" className="theme-dark bg-navy text-cloud">
        {visualLink(<Visual project={project} sizes="100vw" className="aspect-[16/10] md:aspect-[2/1]" label={labels.placeholder} />)}
        <div className="container-x py-10 md:py-14">
          {label(true)}
          <h3 className="mt-4 font-display text-[clamp(2.5rem,11vw,10.5rem)] font-black uppercase leading-[0.85] tracking-[-0.045em]" style={{ fontStretch: "78%" }}>
            {project.name}
          </h3>
          <div className="mt-8 grid gap-6 border-t border-cloud/15 pt-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Meta project={project} labels={labels} dark />
            </div>
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <OpenLink slug={project.slug} label={labels.open} dark />
            </div>
          </div>
        </div>
      </article>
    );
  }

  // B. Partage : texte et slogan à gauche, visuel vertical à droite.
  if (variant === 1) {
    return (
      <article data-nav="light" className="bg-cloud py-20 text-navy md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            {label()}
            <h3 className="mt-4 font-display text-[clamp(2.75rem,7vw,6.5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em]" style={{ fontStretch: "85%" }}>
              {project.name}
            </h3>
            {project.slogan && (
              <p className="mt-8 border-l-[3px] border-navy pl-5 font-display text-[clamp(1.5rem,2.8vw,2.5rem)] font-extrabold uppercase leading-[1] tracking-[-0.02em]" style={{ fontStretch: "88%" }}>
                « {project.slogan} »
              </p>
            )}
            <Meta project={project} labels={labels} />
            <OpenLink slug={project.slug} label={labels.open} />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            {visualLink(<Visual project={project} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5]" shot="portrait" label={labels.placeholder} />)}
          </div>
        </div>
      </article>
    );
  }

  // C. Le nom en lettres géantes en contour, de part et d'autre du visuel.
  if (variant === 2) {
    const cut = Math.ceil(project.name.length / 2);
    const [left, right] = [project.name.slice(0, cut), project.name.slice(cut)];
    return (
      <article data-nav="dark" className="theme-dark overflow-hidden bg-navy py-20 text-cloud md:py-28">
        <div className="container-x">
          {label(true)}
          {/* Mobile : nom lisible au-dessus du visuel. */}
          <h3 className="mt-4 font-display text-[clamp(2.75rem,12vw,5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] lg:sr-only" style={{ fontStretch: "85%" }}>
            {project.name}
          </h3>
          <div className="mt-8 lg:mt-12 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-6">
            <span aria-hidden="true" className="watermark hidden text-right font-display text-[13vw] font-black uppercase leading-none tracking-[-0.05em] text-cloud/70 lg:block" style={{ fontStretch: "80%" }}>
              {left}
            </span>
            {visualLink(<Visual project={project} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/5] lg:w-[30vw]" shot="portrait" label={labels.placeholder} showName={false} />)}
            <span aria-hidden="true" className="watermark hidden font-display text-[13vw] font-black uppercase leading-none tracking-[-0.05em] text-cloud/70 lg:block" style={{ fontStretch: "80%" }}>
              {right}
            </span>
          </div>
          <div className="mx-auto mt-8 max-w-xl lg:text-center [&_ul]:lg:justify-center [&>p]:lg:mx-auto">
            <Meta project={project} labels={labels} dark />
            <OpenLink slug={project.slug} label={labels.open} dark />
          </div>
        </div>
      </article>
    );
  }

  // D. Collage : grande image, petit cadre décalé (détail), texte en marge.
  return (
    <article data-nav="light" className="bg-cloud py-20 text-navy md:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="relative lg:col-span-8">
          {visualLink(<Visual project={project} sizes="(min-width: 1024px) 62vw, 100vw" className="aspect-[16/10]" label={labels.placeholder} />)}
          <div aria-hidden="true" className="relative -mt-16 ml-auto w-[46%] border-[6px] border-cloud shadow-[0_30px_60px_-30px_rgb(var(--navy)/0.5)] md:-mt-28 md:w-[38%] lg:absolute lg:-bottom-16 lg:-right-14 lg:mt-0 lg:w-[34%]">
            <Visual project={project} sizes="(min-width: 1024px) 22vw, 46vw" className="aspect-square" position="object-left-top" shot="detail" label={labels.placeholder} />
          </div>
        </div>
        <div className="lg:col-span-4 lg:pl-10 lg:pt-6">
          {label()}
          <h3 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] font-black uppercase leading-[0.9] tracking-[-0.04em]" style={{ fontStretch: "85%" }}>
            {project.name}
          </h3>
          <Meta project={project} labels={labels} />
          <OpenLink slug={project.slug} label={labels.open} />
        </div>
      </div>
    </article>
  );
}
