"use client";

import { useEffect, useState } from "react";
import { BookOpenText, MapPin, MessagesSquare, Scale } from "lucide-react";

const steps = [
  { id: "cena-do-crime", label: "Cena", icon: MapPin },
  { id: "depoimentos", label: "Depoimentos", icon: MessagesSquare },
  { id: "caderno", label: "Caderno", icon: BookOpenText },
  { id: "teoria", label: "Teoria", icon: Scale },
] as const;

export function CaseNav() {
  const [activeId, setActiveId] = useState<string>(steps[0].id);

  useEffect(() => {
    const targets = steps
      .map(({ id }) => document.getElementById(id))
      .filter((target): target is HTMLElement => target !== null);

    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-72px 0px -55% 0px" },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="mobile-nav" aria-label="Etapas da investigação">
      {steps.map(({ id, label, icon: Icon }) => (
        <a className={id === activeId ? "mobile-nav-item active" : "mobile-nav-item"} href={`#${id}`} key={id} aria-current={id === activeId ? "true" : undefined}>
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
