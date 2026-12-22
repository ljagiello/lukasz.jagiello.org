// The write-up on each side project's page (/projects/<slug>) lives in its own
// file here, named after the slug in site.ts, so each page gets its own
// last-changed date (see updated.ts). Plain JSX so it can carry inline links.
// The first paragraph is shown in full ink, the rest muted.

import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { type Project, projects } from "../site";
import { updated } from "../updated";
import { story as airdash } from "./airdash";
import { story as crateLabels } from "./crate-labels";
import { story as ctfSkills } from "./ctf-skills";
import { story as gitClone } from "./git-clone";
import { story as gopowerZ } from "./gopower-z";
import { story as icefinder } from "./icefinder";
import { story as lastwarClient } from "./lastwar-client";
import { story as pooMath } from "./poo-math";
import { story as totemCompass } from "./totem-compass";
import { story as yamahaCli } from "./yamaha-cli";

export type Story = {
  // A few words on what it is. Goes under the name and into the page title.
  tagline: string;
  // When the page went live, for the structured data.
  published: string;
  // Search result and link preview title, when it should carry the words
  // people search for. Defaults to "<name>: <tagline>". Not shown on the
  // page; keep it under 60 characters.
  searchTitle?: string;
  // Search result and link preview description, when the card's text is too
  // long for one. Defaults to the card's description. Not shown on the page;
  // keep it under 160 characters.
  searchDescription?: string;
  // A documentation site separate from `url`, if there is one.
  docs?: string;
  // A picture of the project, shown above the write-up and listed for image
  // search. It lives in public/img/, named after the slug.
  image?: {
    // A static import of that file, which gives its size.
    file: StaticImageData;
    // Its public URL, e.g. "/img/airdash.png": the structured data and the
    // sitemap use this one because it stays the same from build to build.
    path: string;
    // What it shows, for screen readers and image search.
    alt: string;
  };
  body: () => ReactNode;
};

// Each project's write-up, keyed by its slug. A new project's file goes here
// too.
export const stories: Record<string, Story> = {
  icefinder,
  "crate-labels": crateLabels,
  "gopower-z": gopowerZ,
  "lastwar-client": lastwarClient,
  "ctf-skills": ctfSkills,
  "totem-compass": totemCompass,
  "yamaha-cli": yamahaCli,
  "poo-math": pooMath,
  airdash,
  "git-clone": gitClone,
};

export type ProjectPage = Project &
  Story & {
    slug: string;
    // Site-relative, e.g. "/projects/ctf-skills".
    path: string;
    // When the page's content last changed (see updated.ts).
    modified: string;
  };

// The picture, if it's big enough for search results: Google asks for at least
// 50,000 pixels (width × height). A smaller one, such as airdash's menu bar
// strip, still shows on the page but stays out of the structured data and the
// sitemap.
export const searchImage = ({ image }: Story) =>
  image && image.file.width * image.file.height >= 50_000 ? image : undefined;

export const projectPath = (slug: string) => `/projects/${slug}`;

// The content-date workflow adds a new project's date after it lands on main;
// until then the page counts as unchanged since it went live.
const modified: Record<string, string | undefined> = updated.projects;

// Every project with a slug gets a page, in the same order as the cards. A
// slug without a story above fails the build rather than shipping an empty
// page.
export const projectPages: ProjectPage[] = projects.flatMap((project) => {
  if (!project.slug) {
    return [];
  }
  const story = stories[project.slug];
  if (!story) {
    throw new Error(
      `No write-up for "${project.slug}": add content/projects/${project.slug}.tsx and list it in content/projects/index.ts`,
    );
  }
  return [
    {
      ...project,
      ...story,
      slug: project.slug,
      path: projectPath(project.slug),
      modified: modified[project.slug] ?? story.published,
    },
  ];
});
