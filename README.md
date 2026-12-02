<div align="center">

# Firstlight

**Ambient Zen Personal Browser Startpage — part of the Prism Hub ecosystem.**

[![CI Pipeline](https://github.com/thanhba0505/firstlight/actions/workflows/ci.yml/badge.svg)](https://github.com/thanhba0505/firstlight/actions/workflows/ci.yml)
[![Latest Release](https://img.shields.io/github/v/release/thanhba0505/firstlight?color=f59e0b&style=flat-square&label=Release)](https://github.com/thanhba0505/firstlight/releases)
[![Version](https://img.shields.io/badge/version-v0.1.0-f59e0b?style=flat-square)](https://github.com/thanhba0505/firstlight/releases)
[![Client Web App](https://img.shields.io/badge/Client-Live%20on%20Vercel-10b981?style=flat-square&logo=vercel)](https://firstlight-client.vercel.app)
[![Server API](https://img.shields.io/badge/Server-API%20v1-0284c7?style=flat-square&logo=nestjs)](https://firstlight-server.vercel.app/api/v1)
[![Swagger OpenAPI](https://img.shields.io/badge/Docs-Swagger%20OpenAPI-85ea2d?style=flat-square&logo=swagger)](https://firstlight-server.vercel.app/api/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1?style=flat-square)](LICENSE)

[🧭 Prism Hub Docs](https://github.com/thanhba0505/prism-hub/blob/main/docs/README.md) • [📖 Architecture](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/architecture.md) • [🔌 API Reference](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/api-reference.md) • [🎨 Frontend Guide](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/frontend.md) • [🚀 Deployment](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/deployment.md) • [🤖 AGENTS.md](https://github.com/thanhba0505/prism-hub/blob/main/AGENTS.md)

</div>

---

## Overview

**Firstlight** is a calm, local-first, customizable personal browser startpage designed with the **Ambient Zen** language:

- **4 Circadian Themes**: `Dawn`, `Daylight`, `Dusk`, and `Midnight` with View Transitions circular reveal and optional auto-circadian switching.
- **HorizonLightField v2 & Interactive Canvas FX**: Multi-layer inverse parallax, cursor-revealed concentric horizon arcs, and a 5-state Luminous Ray & Swarm `<canvas>` engine (`Dawn Rays`, `Firefly`, `Constellation`, `Aurora`) with automatic idle-sleep and Pause (`M`) control.
- **Local-First `< 100ms` Paint + Cloud Sync**: Works instantaneously in Guest Mode via safe `localStorage` caching, and seamlessly upgrades to PostgreSQL cloud sync via **Central Gateway OAuth2 PKCE SSO**.
- **Focused Daily Rituals**: Multi-workspace Speed Dial Dock (`Dev`, `Work`, `Personal`, `Reading`), Smart Omnibar with bangs (`!g`, `!gh`, `!ai`, `!ddg`), Daily Focus list, Quick Scratchpad, Solar Trajectory Arc, Pomodoro 25:00 + Web Audio focus soundscapes, Command Palette (`⌘K`), and Zen Mode (`Z`).

---

## Monorepo Structure

```text
firstlight/
├── client/          # Next.js 15 App Router, React 19, Tailwind CSS (:7100)
└── server/          # NestJS 10 REST API (/api/v1), Prisma 6, PostgreSQL (:7101)
```

> Architectural documentation, API contracts, AI coding rules (`AGENTS.md`), and shared local Docker PostgreSQL orchestration live in [`thanhba0505/prism-hub`](https://github.com/thanhba0505/prism-hub).

---

## Getting Started

### Recommended Setup via Prism Hub

```bash
cd prism-hub
make db-up               # Ensures shared PostgreSQL 16 (127.0.0.1:5432) & firstlight DB
make firstlight-sync-db  # Applies Prisma migrations to local firstlight DB
make firstlight-start    # Starts Firstlight client (:7100) + server (:7101)
```

### Verification

```bash
pnpm check               # format:check -> lint (--max-warnings 0) -> typecheck -> test
pnpm build               # Production build (server + client)
```

---

## License

Licensed under the [MIT License](LICENSE) © 2026 **thanhba0505**.
