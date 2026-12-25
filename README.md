# Flatron Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://github.com/AhmedIbrahim-tech/flatron/blob/main/LICENSE)
[![npm](https://img.shields.io/npm/v/flatron.svg)](https://www.npmjs.com/package/flatron)
[![.NET Version](https://img.shields.io/badge/.NET-10-purple.svg)](https://dotnet.microsoft.com/)

The website of [Flatron](https://github.com/AhmedIbrahim-tech/flatron): visual builders and documentation for the `flatron` CLI, which generates **Full Stack**, **Backend-Only** and **Frontend-Only** applications on Clean Architecture.

The builders run entirely in the browser. They produce commands for the CLI and previews of what those commands generate.

| Page | What it does |
| :--- | :--- |
| `/builder` | Choose a stack, preview the project tree and manifest, copy the `flatron` command |
| `/features` | Design an entity and copy the `flatron create feature` command |
| `/modules` | See which application modules fit the chosen stack |
| `/docs` | Documentation |

---

## Using the CLI

```bash
# Interactive
npx flatron my-app

# Non-interactive
npx flatron my-app --type fullstack --orm efcore --db postgresql --frontend react --frontend-tooling vite --state zustand --yes
```

Options you leave out take the CLI's defaults. The builder's starting preset differs in a few places, so it always writes its choices into the command.

| Option | Choices | CLI default |
| :--- | :--- | :--- |
| Backend type | Controllers, Minimal API, MVC, Razor Pages (the last two are backend-only) | Controllers |
| Architecture | CQRS + MediatR, Application Services | CQRS + MediatR |
| Data access | EF Core, Dapper, EF Core + Dapper | EF Core |
| Database | SQL Server, PostgreSQL, SQLite | SQL Server |
| Authentication | Identity + JWT, Identity + Cookies, None | Identity + JWT |
| Frontend | React (Next.js or Vite), Angular | React with Next.js |
| Language | TypeScript, JavaScript (React only) | TypeScript |
| State | Redux Toolkit, Zustand, NgRx (Angular), None | Redux Toolkit |
| Components | shadcn/ui, Material UI, Ant Design, None (Angular: None) | shadcn/ui |
| Styling | Tailwind CSS, Bootstrap | Tailwind CSS |

---

## Development

Requires Node.js 22.22.2 or later, or 24.15 or later.

```bash
npm ci
npm run dev      # development server
npm run lint
npm test
npm run build    # type-check and build into dist/
```

### Keeping up with the CLI

The builders must only offer what the CLI accepts, and their previews must match what it generates. Two sets of recorded CLI output enforce that:

| Command | Updates | Records |
| :--- | :--- | :--- |
| `npm run contract:sync` | `src/contract/cli-contract.json` | Options, modules, field types and manifest values |
| `npm run fixtures:capture` | `tests/fixtures/generated/` | Manifests and file lists of generated projects (needs the .NET SDK and network access) |

Both read the CLI from `../flatron`, or from `FLATRON_CLI_PATH`. `npm run fixtures:capture -- <stack id>` records only the given stacks, and `FLATRON_FIXTURE_DIR` keeps the generated projects in that folder. Run them after changing the CLI, then run the tests.

Tests in `tests/cli/` also call the CLI directly. Without a checkout they are skipped with a message; when `CI` or `REQUIRE_FLATRON_CLI` is set they fail instead.

### Deployment

`vercel.json` holds the SPA rewrite, cache rules and security headers. The Content Security Policy allows no inline scripts, so the theme script lives in `public/theme-init.js`.

---

## Ecosystem & Links

- 📦 **npm Package**: [flatron](https://www.npmjs.com/package/flatron)
- 🐙 **GitHub Repository**: [flatron](https://github.com/AhmedIbrahim-tech/flatron)
- 👤 **Author**: [Ahmed Ibrahim](https://www.linkedin.com/in/ahmedeprahim/)
- 📄 **License**: [MIT License](https://github.com/AhmedIbrahim-tech/flatron/blob/main/LICENSE)

