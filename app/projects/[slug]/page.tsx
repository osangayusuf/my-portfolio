import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "../../../components/SiteNav";
import { projects } from "../../../lib/data";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project ? { title: `${project.title}, by Osanga Yusuf`, description: project.description } : {};
}

export default async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const group = projects.filter((p) => p.kind === project.kind);
  const next = group[(group.indexOf(project) + 1) % group.length];
  const tall = (project.imageAspect ?? 1.6) < 1;

  return (
    <div
      className="case"
      style={{ "--bg": project.theme.bg, "--ink": project.theme.ink } as React.CSSProperties}
    >
      <SiteNav />
      <main>
        <div className="case-head">
          <h1>{project.title}</h1>
          <div>
            <p className="lead">{project.description}</p>
            <div className="actions">
              {project.liveSite && (
                <a className="btn" href={project.liveSite} target="_blank" rel="noreferrer">
                  Visit site
                </a>
              )}
              <Link className="btn btn-line" href={project.kind === "ai" ? "/#ai" : "/#websites"}>
                {project.kind === "ai" ? "All AI & automation" : "All websites"}
              </Link>
            </div>
          </div>
        </div>

        {project.imageUrl && (
          <Image
            className={tall ? "case-shot case-shot-tall" : "case-shot"}
            src={project.imageUrl}
            alt={project.imageAlt}
            width={2000}
            height={Math.round(2000 / (project.imageAspect ?? 1.6))}
            sizes={tall ? "420px" : "100vw"}
            loading="eager"
          />
        )}

        <div className="case-body">
          <dl className="case-facts">
            {project.role && (<div><dt>Role</dt><dd>{project.role}</dd></div>)}
            {project.timeline && (<div><dt>Timeline</dt><dd>{project.timeline}</dd></div>)}
            {project.status && (<div><dt>Status</dt><dd>{project.status}</dd></div>)}
            <div><dt>Built with</dt><dd>{project.techStack.join(", ")}</dd></div>
          </dl>
          <div className="case-story">
            {project.challenge && (<><h2>The challenge</h2><p>{project.challenge}</p></>)}
            {project.solution && (<><h2>The solution</h2><p>{project.solution}</p></>)}
          </div>
        </div>

        {!!project.metrics?.length && (
          <ul className="case-results">
            {project.metrics.map((m) => (
              <li key={m.label}>
                <strong>{m.value}</strong>
                <h3>{m.label}</h3>
                <p>{m.description}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Link
        className="case-next"
        href={`/projects/${next.slug}`}
        style={{ "--bg": next.theme.bg, "--ink": next.theme.ink } as React.CSSProperties}
      >
        <span>Next project</span>
        <strong>{next.title}</strong>
      </Link>
    </div>
  );
}
