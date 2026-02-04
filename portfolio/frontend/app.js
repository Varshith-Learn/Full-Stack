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

let allProjects = [...FALLBACK_PROJECTS];

function applyTheme(theme) {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const isDark = theme === "dark";
  root.setAttribute("data-theme", isDark ? "dark" : "light");
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.textContent = isDark ? "Light Mode" : "Dark Mode";
  }
}

function setupThemeToggle() {
  const saved = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem("portfolio-theme", next);
    applyTheme(next);
  });
}

function setupMobileNav() {
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!navToggle || !nav) return;

  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupProjectFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      const category = btn.dataset.category || "all";
      const localFiltered =
        category === "all" ? allProjects : allProjects.filter((p) => p.category === category);
      const url = category === "all" ? "/api/projects" : `/api/projects?category=${encodeURIComponent(category)}`;
      const payload = await fetchJsonWithFallback(url, { projects: localFiltered });
      renderProjects(payload.projects || localFiltered);
    });
  });
}

async function loadPortfolioData() {
  const [skillsPayload, projectsPayload] = await Promise.all([
    fetchJsonWithFallback("/api/skills", { skills: FALLBACK_SKILLS }),
    fetchJsonWithFallback("/api/projects", { projects: FALLBACK_PROJECTS }),
  ]);

  allProjects = projectsPayload.projects || FALLBACK_PROJECTS;
  renderSkills(skillsPayload.skills || FALLBACK_SKILLS);
  renderProjects(allProjects);
}

function setFormStatus(message, type) {
  const status = document.getElementById("form-status");
  if (!status) return;
  status.textContent = message;
  status.classList.remove("is-success", "is-error");
  if (type === "success") status.classList.add("is-success");
  if (type === "error") status.classList.add("is-error");
}

function validateContactFields({ name, email, subject, message }) {
  if (name.length < 2) return "Please enter your name (at least 2 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
  if (subject.length < 3) return "Please enter a subject (at least 3 characters).";
  if (message.length < 10) return "Please enter a message (at least 10 characters).";
  return null;
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("contact-submit");
  if (!form || !submitBtn) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    const validationError = validateContactFields(payload);
    if (validationError) {
      setFormStatus(validationError, "error");
      return;
    }

    submitBtn.disabled = true;
    setFormStatus("Sending message...", "");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Unable to send message right now.");
      }

      setFormStatus(data.message || "Message sent successfully!", "success");
      form.reset();
    } catch (error) {
      const text = error instanceof Error ? error.message : "Network error while sending message.";
      setFormStatus(text, "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupMobileNav();
  setupProjectFilters();
  setupContactForm();
  loadPortfolioData();
});
