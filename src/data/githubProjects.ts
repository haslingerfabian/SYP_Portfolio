export type Project = {
  title: string;
  description: string;
  image?: string;
  technologies: string[];
  code: string;
  isCollab: boolean;
};

const STATIC_PROJECTS: Project[] = [
  {
    title: "HorrorGame",
    description: "First-Person-Horrorspiel in Unity: Im Wald tote Vögel sammeln, während ein Spinosaurus per NavMesh jagt. Prozedurale Laufanimation per Code, Ausdauer-Sprint, Jumpscares. Link zum Spiel: https://et3rnityraiden.itch.io/it-is-here",
    image: "/img-projects/HorrorGame.png",
    technologies: ["C#", "Unity"],
    code: "https://github.com/haslingerfabian/HorrorGame",
    isCollab: false,
  },
  {
    title: "SYP4_MBOT_G1",
    description: "Robotik-Projekt mit MBot im Team.",
    image: "/img-projects/SYP4_MBOT_G1.jpg",
    technologies: ["C#", "Robotik"],
    code: "https://github.com/jonasaberger/SYP4_MBOT_G1",
    isCollab: true,
  },
  {
    title: "EscapeThe2DBackrooms",
    description:
      "2D-Dungeon Game in Unity. Vorlage für das Design sind die Backrooms. Hier geht es zum Spiel: https://et3rnityraiden.itch.io/escape-the-2d-backrooms",
    image: "/img-projects/EscapeThe2DBackrooms.jpg",
    technologies: ["C#", "Unity"],
    code: "https://github.com/haslingerfabian/EscapeThe2DBackrooms",
    isCollab: false,
  },
  {
  title: "PV-Ertragssteuerung",
  description:
      "Diplomarbeit: Entwicklung einer mobile Applikation zur Verwaltung und Steuerung einer PV-Anlage.",
  image: "/img-projects/PV_Ertragssteuerung_Logo.png",
  technologies: ["React Native", "Expo", "TypeScript", "React Nativa Skia", "Victory Native", "Python", "Flask", "Docker", "InfluxDB", "Raspberry Pi", "REST API"],
  code: "https://github.com/jonasaberger/DIPL_Ertragssteuerung_PV",
  isCollab: true,
  },
];

const STATIC_TITLES = new Set(STATIC_PROJECTS.map((p) => p.title));

/**
 * Eigene Daten für Repos die automatisch von GitHub kommen
 * Key = Repo-Name 
 * -> description: überschreibt die GitHub-Beschreibung
 * -> image: Pfad zu Bild
 */
const PROJECT_OVERRIDES: Record<string, { description?: string; image?: string }> = {
  POS_SemesterProjekt: {
    description:
      "C# Programm zur Verwaltung von Flugzeugdaten. Zentrale REST-API in ASP.NET Core, an die mehrere Frontends wie Blazor oder WPF angebunden sind.",
   image: "/img-projects/planeAPI.jpg",
  },
  ClassNotes: {
    description:
      "Full-Stack-Notiz-App mit Frontend (React), Backend (ASP.NET Core Minimal API), Datenbank (SQLite) und einer CI/CD-Pipeline.",
  },
  AzureZahlenraten: {
    description:
      "Zahlen raten im Browser, automatisch als Azure Static Web App deployt.",
  },
  Graphen: {
    description: "Graph-Datenstruktur in Java mit Dijkstra-Algorithmus.",
  },
  GraphLabyrinth: {
    description: "Liest ein Labyrinth aus einer Datei ein, baut daraus einen Graphen und findet den Weg zum Ausgang.",
  },
  Threads: {
    description: "Übungen zu Multithreading in Java.",
  },
  Patient: {
    description: "REST-API mit Spring Boot zur Verwaltung von Patientendaten in einer Datenbank (Controller, Service, Repository).",
  },
  Tierklinik: {
    description: "Tierklinik-Verwaltung auf Basis von Spring PetClinic (Java, Spring Boot).",
    image: "/img-projects/petClinic.png"
  },
  Todo: {
    description: "Todo-REST-API mit NestJS und TypeScript",
  },
  TodoFrontend: {
    description: "Clients für die Todo-API in C#. WPF-Desktop-App und Konsolen-App zum Anzeigen, Bearbeiten & Löschen von Todos (mit Unit-Tests)",
  },
  picturedrop: {
    description:
      "Web-App mit Workspaces und Daten aus Datenbank. Angular-Frontend und NestJS-Backend in TypeScript.",
  },
  JokeAPI: {
    description: "React-App mit React Router, die Witze verschiedener Kategorien von einer öffentlichen Joke-API lädt.",
  },
  LocationFinder: {
    description: "Desktop-Anwendung in WPF (C#) zum Anzeigen des ungefähren Standorts",
  },
};

// Reihenfolge der Projekte
const TOP_PROJECTS = [
  "PV-Ertragssteuerung",
  "HorrorGame",
  "EscapeThe2DBackrooms",
  "POS_SemesterProjekt",
  "ClassNotes",
  "SYP_Portfolio",
  "Tierklinik",
  "picturedrop",
  "SYP4_MBOT_G1",
  "Elden-Ring-Chatbot",
];

const BOTTOM_PROJECTS = [
  "Patient",
  "Todo",
  "AzureZahlenraten",
  "Graphen",
  "Threads",
];

function sortProjects(projects: Project[]): Project[] {
  const rank = (title: string) => {
    const top = TOP_PROJECTS.indexOf(title);
    if (top !== -1) return top;
    const bottom = BOTTOM_PROJECTS.indexOf(title);
    if (bottom !== -1) return 10_000 + bottom;
    return 5_000; 
  };
  return [...projects].sort((a, b) => rank(a.title) - rank(b.title));
}

/** Repos, die gar nicht angezeigt werden sollen */
const HIDDEN_REPOS = new Set<string>(["haslingerfabian"]);

async function fetchLanguages(
  languagesUrl: string,
  headers: Record<string, string>
): Promise<string[]> {
  try {
    const res = await fetch(languagesUrl, { headers });
    if (!res.ok) return [];
    const langs = await res.json();
    return Object.keys(langs).slice(0, 3);
  } catch {
    return [];
  }
}

function shortenDescription(text: string | null | undefined, max = 250): string {
  const raw = text ?? "No description provided.";
  return raw.length > max ? raw.substring(0, max - 3) + "..." : raw;
}

export async function fetchGitHubProjects(): Promise<Project[]> {
  const username = "haslingerfabian";
  const token = import.meta.env.GITHUB_TOKEN;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&type=owner&sort=updated`,
      { headers }
    );

    if (!res.ok) {
      const normalizedStatic = STATIC_PROJECTS.map((p) => ({
        ...p,
        description: shortenDescription(p.description),
      }));
      return sortProjects(normalizedStatic);
    }

    const data = await res.json();
    if (!Array.isArray(data)) {
      const normalizedStatic = STATIC_PROJECTS.map((p) => ({
        ...p,
        description: shortenDescription(p.description),
      }));
      return sortProjects(normalizedStatic);
    }

    const githubProjects: Project[] = [];

    for (const repo of data) {
      if (repo.private) continue;
      if (repo.fork) continue;
      if (STATIC_TITLES.has(repo.name)) continue;
      if (HIDDEN_REPOS.has(repo.name)) continue;

      const technologies = await fetchLanguages(
        repo.languages_url,
        headers
      );

      if (!technologies.length && repo.language) {
        technologies.push(repo.language);
      }

      const override = PROJECT_OVERRIDES[repo.name] ?? {};
      const image = override.image ?? `/img-projects/${repo.name}.jpg`;
      const description = shortenDescription(override.description ?? repo.description);

      githubProjects.push({
        title: repo.name,
        description,
        image,
        technologies,
        code: repo.html_url,
        isCollab: false,
      });
    }

    const normalizedStatic = STATIC_PROJECTS.map((p) => ({
      ...p,
      description: shortenDescription(p.description),
    }));

    return sortProjects([...githubProjects, ...normalizedStatic]);
  } catch {
    const normalizedStatic = STATIC_PROJECTS.map((p) => ({
      ...p,
      description: shortenDescription(p.description),
    }));
    return sortProjects(normalizedStatic);
  }
}
