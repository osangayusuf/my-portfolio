import CopyEmail from "../components/CopyEmail";
import Jumble from "../components/Jumble";
import ProjectSection from "../components/ProjectSection";
import SiteNav from "../components/SiteNav";
import TileStage from "../components/TileStage";
import WorkHistory from "../components/WorkHistory";
import Toolbox from "../components/Toolbox";
import { projects, type Project } from "../lib/data";
import { CV, EMAIL } from "../lib/links";
import { SHAPE, scene, type Scene } from "../lib/scenes";

const DAY = { "data-bg": "#dfe5e8", "data-ink": "#101417" };
const NIGHT = { "data-bg": "#08150f", "data-ink": "#eef5ef" };

const websites = projects.filter((p) => p.kind === "website");
const machines = projects.filter((p) => p.kind === "ai");

const PHONE = { x: 0, y: 0.42, w: 0.88, rx: 0, ry: 0 };

// Where each screenshot sits. Distance and side change from one to the next.
const SPOTS: Scene[] = [
  { shape: 0, x: 0.36, y: -0.02, w: 0.56, ry: -0.2 },
  { shape: 0, x: -0.44, y: 0, w: 0.68, ry: 0.34, rx: 0.05 },
  { shape: 0, x: 0.42, y: 0, w: 0.64, ry: -0.1 },
  { shape: 0, x: -0.4, y: 0, w: 0.5, ry: 0.22 },
  { shape: 0, x: 0.44, y: 0, w: 0.74, ry: -0.32, rx: 0.06 },
  { shape: 0, x: -0.4, y: 0, w: 0.56, ry: 0.14 },
  { shape: 0, x: 0.4, y: 0, w: 0.4, ry: -0.3 },
  { shape: 0, x: -0.38, y: 0, w: 0.54, ry: 0.2 },
];

function spot(project: Project, i: number, at?: Partial<Scene>): Scene {
  const base = { ...SPOTS[i % SPOTS.length], m: PHONE, ...at };
  return project.imageUrl
    ? { ...base, layer: project.tileLayer, aspect: project.imageAspect }
    : { ...base, shape: SHAPE.skut, w: 0.52, m: { ...PHONE, y: 0.4 } };
}

const inList = { x: 0.46, y: 0, w: 0.5, ry: -0.18, rx: 0 };
const WALL: Scene = { shape: SHAPE.wall, x: 0.6, w: 0.33, ry: -0.35, m: { x: 0, y: 0.52, w: 0.44, ry: 0 } };
const SORT: Scene = { shape: SHAPE.sort, x: 0, y: 0.3, w: 0.42, ry: -0.12, rx: 0.16, m: { x: 0, y: 0.38, w: 0.5 } };

// What each system looks like at work, before you see its screen.
const WORKINGS: Record<string, { text: string; scene: Scene }> = {
  "farm-monitor": {
    text: "Data comes in from farms spread across the map. The platform turns it into a live view of how each field is doing.",
    scene: { shape: SHAPE.field, x: 0.34, y: -0.3, w: 0.46, rx: 0.5, ry: -0.5, m: { x: 0, y: 0.38, w: 0.62, rx: 0.6 } },
  },
  "thc-rdi-portal": {
    text: "Finish a course and the portal marks the work, makes the certificate and registers it. Nobody fills in a template.",
    scene: { shape: SHAPE.papers, x: -0.06, y: -0.37, w: 0.43, rx: 0.1, ry: 0.1, m: { x: 0, y: 0.42, w: 0.5, ry: 0 } },
  },
};

export default function Home() {
  return (
    <>
      <TileStage />
      <SiteNav />
      <main>
        <section
          className="hero"
          {...DAY}
          data-scene={scene({ shape: SHAPE.ring, x: 0.66, y: 0, w: 0.36, rx: -0.45, ry: -0.5, m: { x: 0.3, y: 0.5, w: 0.49 } })}
        >
          <h1>
            <span>You bring</span> <span>the <Jumble broken>problem.</Jumble></span>{" "}
            <span>I build</span> <span>the <Jumble>solution.</Jumble></span>
          </h1>
          <p className="lead">
            I&apos;m Osanga Yusuf, a Solution Engineer. I find what&apos;s getting in your way and build the website,
            platform or automation that fixes it.
          </p>
          <div className="actions">
            <a className="btn" href="#websites" data-preview={scene({ ...WALL, x: 0.6, w: 0.33 })}>
              Websites
            </a>
            <a className="btn" href="#ai" data-preview={scene({ ...SORT, x: 0.8, y: 0, w: 0.24, ry: 0 })}>
              AI &amp; automation
            </a>
          </div>
          <p className="hint">Press and hold an empty spot to break it. Let go and it fixes itself.</p>
        </section>

        <section id="websites" className="chapter" {...DAY} data-scene={scene(WALL)}>
          <h2>Websites</h2>
          <ul className="names">
            {websites.map((p, i) => (
              <li key={p.slug}>
                <a href={`#${p.slug}`} data-preview={scene(spot(p, i, inList))}>
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
        {websites.map((p, i) => (
          <ProjectSection key={p.slug} project={p} side={i % 2 ? "right" : "left"} at={spot(p, i)} />
        ))}

        <section id="ai" className="chapter chapter-ai" {...NIGHT} data-scene={scene(SORT)}>
          <h2>AI &amp; automation</h2>
          <p className="lead">Mess goes in, order comes out. These are the systems that do work people used to do by hand.</p>
        </section>
        {machines.map((p, i) => {
          const how = WORKINGS[p.slug];
          const side = i % 2 ? "right" : "left";
          return (
            <div key={p.slug}>
              {how && (
                <section
                  className={`working text-${side}`}
                  data-scene={scene(how.scene)}
                  data-bg={p.theme.bg}
                  data-ink={p.theme.ink}
                >
                  <p>{how.text}</p>
                </section>
              )}
              <ProjectSection project={p} side={side} at={spot(p, i)} />
            </div>
          );
        })}

        <section id="tools" className="plain" {...DAY} data-scene={scene({ shape: SHAPE.away })}>
          <h2>What I build with</h2>
          <p className="lead">The bigger the name, the more of these projects it&apos;s in.</p>
          <Toolbox />
          <p className="also">I also work with Nuxt, Postgres, MongoDB, Docker and Azure.</p>
        </section>

        <section id="experience" className="plain" data-bg="#1c2a6b" data-ink="#ffffff" data-scene={scene({ shape: SHAPE.away })}>
          <h2>Where I&apos;ve worked</h2>
          <WorkHistory />
        </section>

        <section
          id="contact"
          className="contact"
          data-bg="#ff5a1f"
          data-ink="#1a0a03"
          data-scene={scene({ shape: SHAPE.hi, x: 0, y: 0.2, w: 0.78, ry: -0.3, rx: 0.06, m: { x: 0, y: 0.34, w: 1.3, ry: -0.15 } })}
        >
          <h2>Got a problem to solve?</h2>
          <a className="email" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <div className="actions">
            <a className="btn" href={`mailto:${EMAIL}`}>
              Write to me
            </a>
            <CopyEmail email={EMAIL} />
          </div>
          <footer>
            <a href="https://github.com/osangayusuf" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/osanga-yusuf-78a4331aa/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://x.com/the_osanga" target="_blank" rel="noreferrer">X</a>
            <a href={CV} download="OSANGA YUSUF CV.pdf">Résumé</a>
            <span>© {new Date().getFullYear()} Osanga Yusuf</span>
          </footer>
        </section>
      </main>
    </>
  );
}
