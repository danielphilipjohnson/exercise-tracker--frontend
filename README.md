# 🚀 Exercise Tracker

A polished **fitness progress tracker** built with **Astro + React** that syncs workouts, goals, and stats locally via **IndexedDB**. It ships with a dashboard, goal management, history filters with pagination, and a responsive dark-themed UI.

![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)
![IndexedDB](https://img.shields.io/badge/IndexedDB-2E2E2E?style=for-the-badge&logo=googlechrome&logoColor=white)

---

## ✨ Highlights

- **Dashboard snapshot** – surface today’s stats, recent workouts, and goal completion in one view.
- **Goal management** – create, edit, and “nudge” goal progress with IndexedDB persistence.
- **History explorer** – filter workouts by text, type, intensity, or date; includes pagination and per-page summaries.
- **Offline-friendly** – data is cached in the browser; first run seeds demo content automatically.
- **Accessible UI kit** – reusable components (Panels, Buttons, Switches, etc.) styled with Tailwind utilities.

---

## 🧱 Tech Stack

| Layer | Tools |
| --- | --- |
| Framework | Astro 5 (Islands) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Client data | IndexedDB via custom `createFitnessDB` wrapper |
| Tooling | ESLint, Prettier |

---

## 🚦 Getting Started

### Prerequisites
- Node.js 20+ (LTS)
- npm (ships with Node)

### Installation
```bash
git clone https://github.com/your-username/exercise-tracker.git
cd exercise-tracker
npm install
```

### Development
```bash
npm run dev
# opens http://localhost:4321
```

### Production build
```bash
npm run build
npm run preview
```

---

## 📁 Project Layout

```
src/
├── components/
│   ├── islands/       # React islands (Dashboard, Goals, History, etc.)
│   └── ui/            # Shared UI primitives
├── data/              # Navigation + seed data
├── lib/               # IndexedDB client, helpers
├── pages/             # Astro routes (dashboard, goals, history, profile)
├── styles/            # Theme + utility layers
└── tokens/            # Design tokens
```

---

## 🧪 Linting & Formatting
```bash
npm run lint    # ESLint (TS, React, Astro)
npm run format  # Prettier
```

---

## 🔍 Notable TODOs
- Improve filter button spacing on very small screens.
- Rework dark-mode token overrides (currently inconsistent on some panels).

---

## 🤝 Contributing
1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m "feat: add my feature"`
4. Push & open a PR

---

## 🎬 Selling This as a Demo Piece
- **End-to-end UX story**: visitors land on a branded auth screen, can skip login, and immediately explore dashboard, goals, and history flows—perfect for interviews or product walk-throughs.
- **Offline-ready data layer**: custom IndexedDB client showcases SPA persistence without a backend, mirroring real-world state management and seeding strategies.
- **Modern stack breadth**: Astro SSR + React 19 islands + Tailwind 4 demonstrates comfort with contemporary front-end architecture, linting, and TypeScript tooling.
- **Interaction depth**: responsive cards, mini charts, goal nudging, filterable/paginated history, and error/loading states highlight attention to detail beyond static UI.
- **Reusable design system**: bespoke Panel/Button/Switch/etc. components prove you can craft and scale a coherent design language.

Use it as a live portfolio piece: deploy to your hosting of choice, pair it with screenshots/GIFs, and link this README for recruiters or clients.

---

## 📬 Contact
- GitHub: [danielphilipjohnson](https://github.com/danielphilipjohnson/exercise-tracker--frontend)
- Blog: [danielphilipjohnson.com](https://danielphilipjohnson.com/blog)

Happy tracking! 🏃‍♀️
