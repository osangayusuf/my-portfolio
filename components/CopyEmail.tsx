"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy address");
  return (
    <button
      className="btn btn-line"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setLabel("Copied");
        } catch {
          setLabel("Couldn't copy");
        }
        setTimeout(() => setLabel("Copy address"), 2000);
      }}
    >
      {label}
    </button>
  );
}
