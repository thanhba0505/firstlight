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

[🌐 Live Startpage](https://firstlight-client.vercel.app) • [📑 Swagger OpenAPI](https://firstlight-server.vercel.app/api/docs) • [🧭 Prism Hub Docs](https://github.com/thanhba0505/prism-hub/blob/main/docs/README.md) • [📖 Architecture Guide](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/architecture.md) • [🚀 Deployment Guide](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/deployment.md) • [🤖 AGENTS.md](https://github.com/thanhba0505/prism-hub/blob/main/AGENTS.md)

</div>

---

## 📌 Project Overview

**Firstlight** is a calm, local-first personal browser startpage designed around the **Ambient Zen** interface language. Built to paint instantaneously (`< 100ms`, zero loading spinners) in Guest Mode from a safe local snapshot cache, it upgrades seamlessly into cloud-synced workspaces across devices via **Central Gateway OAuth2 PKCE SSO** and **Neon Serverless PostgreSQL**.

### Core Capabilities:

- **4 Circadian Atmosphere Themes (`Dawn`, `Daylight`, `Golden Dusk`, `Midnight`)**:
  - Smooth circular theme transitions via the **View Transitions API**, optional auto-circadian switching by time of day, and a live 4-Theme Side-by-Side Comparison Gallery.
- **HorizonLightField v2 & 5-State Canvas Mouse FX**:
  - Multi-layer inverse-parallax dawn orbs, cursor-revealed concentric horizon arcs, floating Zen artifacts, and a 60fps `<canvas>` particle engine (`Dawn Rays`, `Firefly`, `Constellation`, `Aurora`) responding to **Move**, **Fast Flick Meteor Burst**, **Idle Orbital Convergence**, **Hold Gravity Vortex**, and **Release Supernova Scatter** — with automatic idle-sleep, input softening, Pause (`M`), and `prefers-reduced-motion` compliance.
- **Local-First `< 100ms` Paint & Cloud Sync**:
  - Instant rendering from `localStorage` (`firstlight:state:v1` with in-memory fallback) plus debounced atomic snapshot synchronization (`GET /api/v1/startpage`, `PUT /api/v1/startpage/sync`) and JSON backup/restore (`Export JSON` / `Import JSON`).
- **Focused Daily Workspace & Smart Omnibar**:
  - Multi-workspace switcher (`Dev`, `Work`, `Personal`, `Reading` via keys `1–4`), Smart Omnibar with live Search Bangs (`!gh`, `!ai`, `!mdn`, `!yt`, `!g`, `!ddg`), Solar Trajectory Arc + Live Clock, 3D-tilt glass widget cards (`Daily Focus`, `Quick Scratchpad`, `Prism Hub`), and Floating Magnetic Speed Dial Dock with right-click context popover & inline bookmark creation.
- **Pomodoro 25:00 & Web Audio Focus Soundscapes**:
  - Built-in 25-minute Pomodoro timer paired with zero-asset synthesized **Web Audio API** soundscapes (`Mưa nhẹ`, `Gió sáng`, `Brown Noise`), Command Palette (`⌘K`), Customize Drawer (`⌘,`), and distraction-free **Zen Mode** (`Z`).
- **Cached Ambient Weather Proxy**:
  - Public `GET /api/v1/weather` endpoint proxying Open-Meteo with a 15-minute coordinate-bucketed TTL cache and graceful ambient fallback.

---

## 🌌 Prism Hub Ecosystem

Firstlight is the personal browser startpage and daily focus layer within the **Prism Hub** engineering ecosystem alongside its sister applications:

| Application         | Role & Mission                                        | Standard Local Port | Live Production                                            | Interactive Docs                                                      |
| :------------------ | :---------------------------------------------------- | :-----------------: | :--------------------------------------------------------- | :-------------------------------------------------------------------- |
| **Firstlight**      | Ambient Zen Personal Startpage & Daily Focus Hub      |   `7100` / `7101`   | [Live Startpage](https://firstlight-client.vercel.app)     | [Swagger OpenAPI](https://firstlight-server.vercel.app/api/docs)      |
| **Wonderlab**       | Interactive Science, Probability & Paradox Laboratory |   `4100` / `4101`   | [Live Experience](https://wonderlab.io.vn)                 | [Swagger OpenAPI](https://wonderlab-server.vercel.app/api/docs)       |
| **Central Gateway** | Centralized IAM Master, OAuth2 SSO & Notification Hub |   `5100` / `5101`   | [Control Plane](https://central-gateway-client.vercel.app) | [Swagger OpenAPI](https://central-gateway-server.vercel.app/api/docs) |
| **Git Pulse**       | Developer Intelligence & AI Standup Workspace         |   `6100` / `6101`   | [Developer Workspace](https://git-pulse-app.vercel.app)    | [Swagger OpenAPI](https://git-pulse-server.vercel.app/api/docs)       |

> All services share PostgreSQL 16 on local port `5432` during development and connect to serverless Neon PostgreSQL in production.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User["Browser New Tab / Startpage"] -->|Instant < 100ms Paint| LocalCache["Local Snapshot Cache (localStorage)"]
    User -->|HTTPS| VercelEdge["Vercel Edge Network"]
    VercelEdge --> ClientApp["firstlight-client (Next.js 15 App Router)"]
    VercelEdge --> ServerAPI["firstlight-server (NestJS 10 Serverless)"]
    ServerAPI -->|Pooled Connection| NeonDB["Neon Serverless PostgreSQL 18 (AWS Oregon)"]
    ServerAPI -->|OAuth2 PKCE S256| Gateway["Central Gateway (IAM Master & SSO)"]
    ServerAPI -->|15m TTL Cache| OpenMeteo["Open-Meteo Weather API"]
```

---

## 📦 Monorepo Structure

```text
firstlight/
├── client/          # Next.js 15 App Router, React 19, Tailwind CSS, HorizonLightField FX
├── server/          # NestJS 10 REST API (/api/v1), Prisma ORM, PKCE SSO & Weather Proxy
├── .github/         # Parallel CI/CD workflows, release automation, Slack & Dependabot configs
└── scripts/         # Automated release version synchronization and live rollout verification
```

> Architectural documentation, API contracts, AI rules (`AGENTS.md`), and shared local Docker PostgreSQL orchestration are centralized in [`thanhba0505/prism-hub`](https://github.com/thanhba0505/prism-hub).

| Workspace    | Technology Stack                              | Local Port | Role & Responsibility                                                           |
| :----------- | :-------------------------------------------- | :--------: | :------------------------------------------------------------------------------ |
| **`client`** | Next.js 15 App Router, React 19, Tailwind CSS |   `7100`   | Ambient Zen startpage, 4 Circadian themes, 60fps canvas FX, Web Audio & Dock.   |
| **`server`** | NestJS 10, Prisma ORM, Neon PostgreSQL        |   `7101`   | REST API (`/api/v1`), atomic startpage sync, Central Gateway SSO & weather API. |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v24.x` (enforced via `.nvmrc`)
- **Package Manager**: `pnpm` `12.11.2` (`npm i -g pnpm@12.11.2`)
- **PostgreSQL 16**: Running on `127.0.0.1:5432` (managed centrally via Docker Compose in `prism-hub` or native local Postgres)

### 1. Recommended Setup via Prism Hub

```bash
git clone https://github.com/thanhba0505/prism-hub.git
cd prism-hub
make init                # Starts shared PostgreSQL (127.0.0.1:5432), installs deps & syncs DBs
make firstlight-start    # Starts Firstlight client (7100) + server (7101)
```

### 2. Standalone Usage (Requires PostgreSQL 16 on `127.0.0.1:5432` with `firstlight` DB)

```bash
git clone https://github.com/thanhba0505/firstlight.git
cd firstlight
cp server/.env.example server/.env.local
cp client/.env.example client/.env.local
pnpm install
pnpm dev                 # Client on 7100 + Server on 7101
```

Or run individually:

- `pnpm dev:client` — Next.js Client on port `7100`
- `pnpm dev:server` — NestJS Server on port `7101`

### 3. Verification & Testing

```bash
pnpm check          # Verification pipeline: Format -> Lint -> Typecheck -> Unit Tests
pnpm build          # Production build (server + client)
pnpm test           # Run Jest unit test suites
pnpm lint           # ESLint validation with 0 warnings policy
pnpm format:check   # Prettier code formatting check
```

---

## 📑 Technical Documentation Index

All technical guides, UI standards, and AI coding guidelines live in the central **[Prism Hub](https://github.com/thanhba0505/prism-hub)** repository:

- [Prism Hub Documentation Hub](https://github.com/thanhba0505/prism-hub/blob/main/docs/README.md)
- [Unified AGENTS.md & Contributing Guide](https://github.com/thanhba0505/prism-hub/blob/main/AGENTS.md)
- [Firstlight Architecture & Local-First Sync Specification](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/architecture.md)
- [Firstlight REST API Reference](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/api-reference.md)
- [Firstlight Frontend Engineering & Ambient Zen Standards](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/frontend.md)
- [Firstlight Deployment & Vercel Serverless Operations](https://github.com/thanhba0505/prism-hub/blob/main/docs/firstlight/deployment.md)
- [Shared Database & Neon Safety Guide](https://github.com/thanhba0505/prism-hub/blob/main/docs/shared/database.md)

---

## 📄 License

Licensed under the [MIT License](LICENSE) © 2026 **thanhba0505**.
