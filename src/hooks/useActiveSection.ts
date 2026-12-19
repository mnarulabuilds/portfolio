import { useEffect, useState } from "react";

/**
 * Scroll-spy: returns the id of the section currently occupying the reading
 * line (a band ~35% from the top of the viewport), or `null` above the first.
 */
export function useActiveSection(ids: ReadonlyArray<string>): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const sectionIds = key.split("|").filter(Boolean);
    const visible = new Map<string, boolean>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        const current = sectionIds.find((id) => visible.get(id));
        setActive(current ?? null);
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 }
    );

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [key]);

  return active;
}
