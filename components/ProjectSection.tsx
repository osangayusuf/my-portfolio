import Image from "next/image";
import Link from "next/link";
import type { Project } from "../lib/data";
import { scene, type Scene } from "../lib/scenes";

export default function ProjectSection({
  project,
  side,
  at,
}: {
  project: Project;
  side: "left" | "right";
  at: Scene;
}) {
  return (
    <section
      id={project.slug}
      className={`project text-${side}`}
      data-scene={scene(at)}
      data-bg={project.theme.bg}
      data-ink={project.theme.ink}
      aria-labelledby={`${project.slug}-title`}
    >
      <div className="project-text copy">
        <h3 id={`${project.slug}-title`}>{project.title}</h3>
        <p className="project-what">{project.description}</p>
        <p className="project-meta">
          {project.role}, {project.timeline}
          <br />
          {project.techStack.join(", ")}
        </p>
        <div className="actions">
          <Link className="btn" href={`/projects/${project.slug}`}>
            Read the case study
          </Link>
          {project.liveSite && (
            <a className="btn btn-line" href={project.liveSite} target="_blank" rel="noreferrer">
              Visit site
            </a>
          )}
        </div>
      </div>
      {project.imageUrl && (
        <Image
          className="fallback"
          src={project.imageUrl}
          alt={project.imageAlt}
          width={1200}
          height={Math.round(1200 / (project.imageAspect ?? 1.6))}
          sizes="(max-width: 800px) 90vw, 50vw"
        />
      )}
    </section>
  );
}
