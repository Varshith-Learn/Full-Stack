const FALLBACK_PROJECTS = [
  {
    id: "portfolio-platform",
    title: "Full-Stack Developer Portfolio",
    summary:
      "Responsive portfolio web app powered by a custom Python HTTP server and SQLite contact-message persistence.",
    category: "full-stack",
    tech_stack: ["HTML5", "CSS3", "JavaScript", "Python", "SQLite"],
    repo_url: "https://github.com/Varshith-Learn/Full-Stack",
  },
  {
    id: "task-tracker-api",
    title: "RESTful Task Tracker API",
    summary:
      "Lightweight task management service with filtering, status updates, and structured JSON validation.",
    category: "backend",
    tech_stack: ["Python", "SQLite", "REST", "Unittest"],
    repo_url: "https://github.com/Varshith-Learn/Full-Stack",
  },
  {
    id: "analytics-dashboard-ui",
    title: "Metrics Dashboard Interface",
    summary:
      "Accessible multi-card dashboard featuring CSS Grid layouts, theme switching, and live filtering.",
    category: "frontend",
    tech_stack: ["HTML5", "CSS Grid", "JavaScript", "ARIA"],
    repo_url: "https://github.com/Varshith-Learn/Full-Stack",
  },
  {
    id: "expense-ledger",
    title: "Personal Expense Ledger",
    summary:
      "End-to-end budget tracker supporting categorized transactions, monthly summaries, and CSV export.",
    category: "full-stack",
    tech_stack: ["JavaScript", "Python", "SQLite", "CSS3"],
    repo_url: "https://github.com/Varshith-Learn/Full-Stack",
  },
];

const FALLBACK_SKILLS = [
  {
    group: "Frontend",
    items: ["Semantic HTML5", "Modern CSS3", "Responsive Grid", "JavaScript (ES2023)", "Accessibility"],
  },
  {
    group: "Backend",
    items: ["Python", "REST API Design", "HTTP Semantics", "Input Validation", "Authentication"],
  },
  {
    group: "Data & Tooling",
    items: ["SQLite", "SQL Queries", "Git & GitHub", "Unit Testing", "CI Workflows"],
  },
];

function createElement(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== undefined) el.textContent = textContent;
  return el;
}

function renderSkills(skills) {
  const container = document.getElementById("skills-container");
  if (!container) return;
  container.replaceChildren();

  for (const group of skills) {
    const card = createElement("article", "skill-group");
    const heading = createElement("h3", "", group.group);
    const list = createElement("ul", "tag-list");

    for (const item of group.items) {
      list.appendChild(createElement("li", "tag", item));
    }

    card.append(heading, list);
    container.appendChild(card);
  }
}

function renderProjects(projects) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;
  grid.replaceChildren();

  if (!projects.length) {
    grid.appendChild(createElement("p", "section-intro", "No projects match this category yet."));
    return;
  }

  for (const project of projects) {
    const card = createElement("article", "project-card");
    const badge = createElement("p", "eyebrow", project.category);
    const title = createElement("h3", "", project.title);
    const summary = createElement("p", "section-intro", project.summary);

    const stackList = createElement("ul", "tag-list");
    for (const tech of project.tech_stack) {
      stackList.appendChild(createElement("li", "tag", tech));
    }

    const linkWrap = createElement("p", "project-links");
    const repoLink = createElement("a", "project-link", "View Repository");
    repoLink.href = project.repo_url;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    linkWrap.appendChild(repoLink);

    card.append(badge, title, summary, stackList, linkWrap);
    grid.appendChild(card);
  }
}

async function fetchJsonWithFallback(url, fallback) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch {
    return fallback;
  }
}

async function loadPortfolioData() {
  const [skillsPayload, projectsPayload] = await Promise.all([
    fetchJsonWithFallback("/api/skills", { skills: FALLBACK_SKILLS }),
    fetchJsonWithFallback("/api/projects", { projects: FALLBACK_PROJECTS }),
  ]);

  renderSkills(skillsPayload.skills || FALLBACK_SKILLS);
  renderProjects(projectsPayload.projects || FALLBACK_PROJECTS);
}

document.addEventListener("DOMContentLoaded", () => {
  loadPortfolioData();
});
