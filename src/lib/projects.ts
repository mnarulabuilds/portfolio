import type { Project, ProjectCategory } from "../content/types";

export type CategoryFilter = ProjectCategory | "all";

export function filterProjects(
  projects: ReadonlyArray<Project>,
  category: CategoryFilter
): ReadonlyArray<Project> {
  if (category === "all") return projects;
  return projects.filter((project) => project.categories.includes(category));
}

export function countByCategory(
  projects: ReadonlyArray<Project>,
  categories: ReadonlyArray<CategoryFilter>
): Readonly<Record<string, number>> {
  return Object.fromEntries(
    categories.map((category) => [category, filterProjects(projects, category).length])
  );
}

export function isCategoryFilter(
  value: string,
  allowed: ReadonlyArray<CategoryFilter>
): value is CategoryFilter {
  return (allowed as ReadonlyArray<string>).includes(value);
}

/** Only allow navigation to http(s) URLs; anything else is rejected. */
export function isSafeExternalUrl(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
