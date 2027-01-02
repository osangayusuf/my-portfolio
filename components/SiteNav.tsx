"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CV } from "../lib/links";

const LINKS = [
  ["/#ai", "AI & automation"],
  ["/#websites", "Websites"],
  ["/#experience", "Experience"],
  ["/#contact", "Contact"],
] as const;

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="nav" data-open={open}>
      <Link href="/" className="nav-name" onClick={() => setOpen(false)}>
        Osanga Yusuf
      </Link>
      <button
        ref={button}
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav id="site-menu" className="nav-links" aria-label="Main">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
        <a href={CV} download="OSANGA YUSUF CV.pdf">
          Résumé
        </a>
      </nav>
    </header>
  );
}
