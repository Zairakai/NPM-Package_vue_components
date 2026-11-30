# Contributing

> This project follows the [Zairakai Global Contributing Guide][handbook-contributing].  
> Please read it before contributing. The sections below document project-specific workflow.

---

## Development Workflow

| Step | Command / Action | Description |
| :--- | :--- | :--- |
| **1. Install** | `npm install` | Install dependencies and set up git hooks. |
| **2. Branch** | `git checkout -b feature/#TICKET-name` | Create a feature branch from `main`. |
| **3. Code** | *(your IDE)* | Implement your changes following quality standards. |
| **4. Quality** | `make quality` | Run the full quality gate. |
| **5. Test** | `make test` | Ensure all tests are passing. |
| **6. Commit** | `git commit -m "type(scope): #TICKET subject"` | Use [Conventional Commits][git-rules] format. |
| **7. Push** | `git push origin feature/#TICKET-name` | Push and open a Merge Request to `main`. |

---

## Types of Contributions

| Type | Guidelines |
| :--- | :--- |
| **🐛 Bug Reports** | Use the issue template. Include minimal reproduction steps, expected vs actual behavior, Vue/Node.js versions. |
| **✨ Feature Requests** | Describe the use case. Must fit the scope (Form, Layout, Content, Medias components). |
| **📝 Form Components** | In `src/Form/`. Support `v-model`, `label`, disabled, and validation states. Export from `src/Form/index.ts`. |
| **🏛️ Layout Components** | In `src/Layout/`. Keep slot-based and responsive. No fixed dimensions. Export from `src/Layout/index.ts`. |
| **📄 Content / Media** | In `src/Content/` or `src/Medias/`. Keep semantic HTML output. Follow WAI-ARIA guidelines. |
| **📦 Types & Exports** | Keep `src/index.ts` exports stable. Breaking changes require major version bump. |

---

## Quality Targets

| Command | Tool | Description |
| :--- | :--- | :--- |
| `make quality` | All | Full quality gate (lint, format, typecheck, tests). |
| `make eslint` | ESLint + Vue plugin | Vue 3 / TypeScript linting. |
| `make prettier` | Prettier | Code formatting check. |
| `make test` | Vitest | Run unit tests with coverage. |
| `make markdownlint` | Markdownlint | Validate Markdown documentation. |

---

## Documentation site

The site has the guides, a page for every component and the theming contract. The page of a component is **generated** from its source by `vue-docgen-api` (the props, the events and the slots), so it cannot drift from the code: write the comment of a prop where the prop is written.

| Where | What |
| :--- | :--- |
| `docs/examples/*.vue` | The live example of a component: the real component, with the styles of `@zairakai/mithril-scss`. The code shown on the page is the file itself. |
| `docs/data/guides/*.md` | The guides, written by hand, with their own front matter. |
| `docs/data/descriptions.json` | The description of each component. |
| `docs/data/categories.json` | The categories, and what each one holds. |
| `docs/data/index.md` | The home page. |
| `docs/scripts/pages.mjs` | Writes the page of every component. Not published by the setup. |
| `docs/astro.extend.mjs` | The integration of Vue, the aliases of the sources and the styles of the demos. Not published by the setup. |
| The rest of `docs/` | The generic part of the site, published by `@zairakai/js-dev-tools` (`setup-project.sh --publish=docs`): do not edit it here. |

- Try the site: in the Node image, `cd docs && npm ci && npm run build`, then serve `docs/dist`.
- The job `pages` of the pipeline builds the site of every released version from its own tag, and of `main` as `next`. Only the latest version is indexed.
- The pages, the assets and `docs/node_modules` are not committed.

---

[handbook-contributing]: https://gitlab.com/zairakai/handbook/-/blob/main/CONTRIBUTING.md
[git-rules]: https://gitlab.com/zairakai/handbook/-/blob/main/policies/git-rules.md
