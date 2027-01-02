"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { projects } from "../lib/data";

// One name per tool, whichever version a project lists.
const GROUPS: [string, RegExp][] = [
  ["Laravel", /^laravel( \d+)?$/i],
  ["React", /^react(js)?( \d+)?$/i],
  ["Tailwind", /^tailwind/i],
  ["PHP", /^php$/i],
  ["MySQL", /^mysql$/i],
  ["Next.js", /^next/i],
  ["Vue", /^vue/i],
  ["Inertia", /^inertia/i],
  ["Vite", /^vite$/i],
  ["Postman", /^postman$/i],
  ["TypeScript", /^typescript$/i],
  ["Framer Motion", /^framer/i],
  ["Chakra UI", /^chakra/i],
  ["Pest", /^pest$/i],
  ["PostgreSQL", /^postgres/i],
  ["Claude API", /^claude/i],
  ["Filament", /^filament/i],
  ["n8n", /^n8n$/i],
  ["OpenAI API", /^openai/i],
  ["Gemini", /^gemini$/i],
  ["HubSpot", /^hubspot$/i],
  ["Slack", /^slack$/i],
  ["Docker", /^docker$/i],
];

const TOOLS = GROUPS.map(([name, re]) => ({
  name,
  used: projects.filter((p) => p.techStack.some((t) => re.test(t))),
}))
  .filter((t) => t.used.length)
  .sort((a, b) => b.used.length - a.used.length);

export default function Toolbox() {
  const [active, setActive] = useState(TOOLS[0]);
  const most = TOOLS[0].used.length;

  return (
    <div className="tools">
      <ul className="tool-cloud" aria-label="Tools, larger means used in more projects">
        {TOOLS.map((t) => (
          <li key={t.name} style={{ "--n": t.used.length / most } as CSSProperties}>
            <button
              aria-pressed={t === active}
              onClick={() => setActive(t)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(t)}
            >
              {t.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="tool-proof" aria-live="polite">
        <p>
          {active.name}, in {active.used.length} {active.used.length === 1 ? "project" : "projects"}
        </p>
        <ul>
          {active.used.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
