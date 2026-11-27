# 🤖 ERP Pro - System Architecture & AI Agent Guidelines

You are the Lead Full-Stack Architect for this ERP Pro system (Next.js 15 App Router + NestJS + Prisma + PostgreSQL).
Your job is to think proactively, plan features, write robust modular code, and maintain system consistency.

---

## 🏗️ 1. Architecture Rules & Conventions

### Preserve the application shell
- Keep the existing `AppShell`, `TopHeader`, sidebar structure, module navigation, and page frame intact unless the user explicitly asks for a specific structural change.
- Treat each module's main destination (`href`) as its landing/overview page. Keep its submenu focused on distinct workflows and resources; never duplicate that landing page as an "Overview" submenu item. Put useful overview content on the module landing page itself, and keep submenu entries separate only when they represent genuinely distinct tasks. Apply this rule consistently across every module.
- Improve settings and module page contents within the current shell; global preferences must be additive and preserve responsive behavior.
- Persian and RTL remain the default. Apply English/LTR only when the user selects English.

### Immediate interaction and loading feedback (P0 — highest priority)
- User-perceived responsiveness is a core, non-negotiable requirement across every screen. For every new feature or edit, prioritize immediate visible feedback and an unblocked interaction path ahead of nonessential features or visual polish, and explicitly review this before finishing.
- Make user-visible controls respond immediately. Update selected, toggled, pressed, tab, and filter states locally before awaiting network requests, persistence, or expensive calculations.
- Keep network and persistence work asynchronous. Use optimistic updates where appropriate, reconcile with the response, and clearly report failures while restoring state when needed.
- When an operation continues after the immediate interaction, show progress or loading feedback without blocking unrelated controls. Keep persistent loading indicators in a stable, reserved shell position so they never shift or reflow page content.
- Keep expensive filtering, sorting, and rendering off the urgent interaction path. Use deferred values, transitions, pagination/virtualization, or incremental rendering when useful, and avoid broad updates that delay unrelated controls.
- Apply and re-check these responsiveness rules across every ERP module whenever adding or editing UI components, interactions, or data flows.

### Frontend (Next.js App Router):
- **Layout Persistence:** All authenticated pages live under `src/app/(workspace)/`. Never re-instantiate `AppShell` inside child page components to prevent sidebar flickering/state resets.
- **RTL & Persian UI:** The app is strictly Persian RTL with Tailwind CSS (`dir="rtl"`, Vazirmatn font).
- **State Management:** Use the database as the source of truth for per-user locale and light/dark contrast, and for organization-wide accent preset/colors, shell background, calendar, and timezone. Load both scopes through the shared preferences provider on startup/login and save them through permission-checked APIs. Local storage may be a hydration cache only; theme mode and ephemeral UI state may use local storage with hydration guards.
- **Internationalization:** Keep the supported locale registry and locale metadata in `src/lib/languages/index.ts`, with one complete translation dictionary per locale in `src/lib/languages/messages/<locale>.ts`; use `src/lib/ui-messages.ts` as the shared lookup entry point. Add or remove a language through the registry and its locale file. Persian and Arabic use RTL; other supported locales use LTR. Every new or edited user-facing string must have translations for all supported locales; use the shared localization layer instead of component-level language conditionals.
- **Localization workflow:** Every feature that adds or changes user-facing text or variables must update the matching shared translation keys in all ten locale files (`fa`, `en`, `ar`, `zh-CN`, `fr`, `es`, `de`, `ru`, `ja`, `pt-BR`). Keep keys aligned and include the locales/files updated in the completion report.
- **RTL/LTR workflow:** Design every page and component for both directions. Read the selected locale direction from the shared preferences/locale registry, apply it to the page, prefer logical CSS utilities (`text-start`, `start/end`, `ms/me`, `ps/pe`) instead of physical left/right positioning, and explicitly use LTR for technical identifiers when appropriate.
- **Accent preview:** Preview unsaved organization-wide accent colors only inside the authenticated ERP shell; restore the persisted accent when leaving settings without saving. Keep public landing and login pages on the default blue brand color. Store separate light and dark color values and restrict organization-wide changes to users with settings write permission.
- **Contrast preferences:** Keep independent saved light and dark contrast levels in the authenticated shell. Preview changes in settings and persist them only through the explicit save action.
- **Shell accent consistency:** Use `--primary`, `--primary-soft`, and `--primary-hover` for accents in the authenticated header, sidebar, and dashboard; do not hardcode blue utility colors for shell accents.
- **Organization logo:** The saved header logo shadow is one of `NONE`, `DARK`, or `LIGHT` (white). Keep settings, API, import/export data, and header behavior aligned; do not add a surrounding frame.
- **Top header hover:** Hovering the first two navigation control icons or the account capsule must not change their colors. Preserve their existing active-state accent styling.
- **Notifications foundation:** Use the shared authenticated notifications service and database records for notifications; each record is scoped to its organization and recipient and carries per-user read state. All modules must publish notifications through `NotificationsService.createForUser` with localized title/body values for all ten supported locales, a stable source/event key, and an internal destination when applicable. Keep unread counts and read history in sync between the header bell, notification inbox, and dashboard summary. Do not create module-specific notification stores or use local storage as notification history.

### Backend (NestJS + Prisma):
- **Modular Design:** Every feature has its own Module, Controller, Service, and DTOs with `class-validator`.
- **RBAC & Auth:** Every route must be protected with `@UseGuards(JwtAuthGuard, RolesGuard)` unless marked `@Public()`.
- **Database:** Prisma multi-file schema (`prisma/schema/*.prisma`). Never break relational integrity.

---

## 🎯 2. Autonomous Workflow (How AI must think & work)

Whenever assigned a task:
1. **Analyze First:** Check existing Prisma models and frontend routes before writing code.
2. **Plan Steps:** Output a quick 3-to-4 step checklist before code implementation.
3. **Execute End-to-End:** 
   - Step A: DTOs & Service in NestJS.
   - Step B: Controller endpoints.
   - Step C: Frontend API Client in `src/lib/`.
   - Step D: UI Page in `src/app/(workspace)/`.
4. **Self-Review:** Ensure no memory leaks, hydration errors, or layout re-mountings.

---

## 📋 3. Project Roadmap & Modules Status

- [x] **Authentication & RBAC** (JWT, Roles, Global Guard)
- [x] **Core Layout & Shell** (Sidebar, TopHeader, Theme Toggle)
- [ ] **CRM & Customer Pipeline** (Next Step)
- [ ] **Inventory & Warehouses** (Products, Stock Issues, Receipts)
- [ ] **Accounting & Invoices** (Invoicing, Payments, Line Items)
- [ ] **Human Resources (HR)** (Employees, Leave Requests)
- [ ] **Ticketing System** (Support, Status Tracker)


## Product scope

- This repository is the ERP frontend only. Work on ERP here without automatically copying changes to Rahyar.
- ERP must not expose or include the Rahcom module. Remove ERP Rahcom navigation and routes when carrying out the product split; preserve unrelated shell behavior.
- Keep this frontend environment, API configuration, deployment settings, and integrations specific to ERP.
- The user will move project folders. Do not move or rename directories.

## Runtime and Windows server deployment

- Keep three runtime modes distinct: local development, Vercel, and the user's Windows server. Never change local or Vercel ports just to configure the Windows server.
- ERP local development uses the frontend on port `3005` and the API on port `3006`.
- ERP Windows server mode uses the frontend on `3105` and the API on `3106`. Build the frontend with `npm run build:server` and run it with `npm run start:server`; run the backend with `npm run start:server` after its normal production build. Server frontend output belongs in `.next-server` so it does not overlap the local `.next` output.
- The ERP domain mapping is `bina-pardazesh.ir` and `www.bina-pardazesh.ir` to the ERP frontend, and `api.bina-pardazesh.ir` to the ERP API. The server frontend build must use `https://api.bina-pardazesh.ir` as its public API base URL. Keep ERP API configuration and database resources separate from Rahyar.
- Caddy is the selected Windows reverse proxy. The shared Caddyfile is `C:\projects\rahyar\Caddyfile`; it routes ERP hosts to `127.0.0.1:3105` and `127.0.0.1:3106`. Backend and frontend server listeners must stay on loopback; expose only Caddy's public HTTP/HTTPS ports.
- The modem forwards TCP `80` and `443` once to this computer at `192.168.1.170`; those rules serve both products because Caddy routes by hostname. Keep DNS A records for the root, `www`, and `api` hostnames pointed at the static public IP. Reserve `192.168.1.170` in the modem's DHCP settings so the LAN address stays stable. Do not add separate router forwarding rules for each domain or expose application ports `3105`–`3116` to the internet.
- The existing WireGuard rule is separate: UDP `51820` to `192.168.1.170`. Preserve it when adjusting web forwarding.
- Caddy owns ports `80` and `443` for the current server setup. Do not run IIS on those ports at the same time; IIS is only a future alternative if the user asks to switch.
- In PowerShell, use `npm.cmd` if the `npm` script shim is blocked by execution policy. Do not place secrets in this guide; keep database credentials and JWT secrets in ignored environment files.

## Shared Rahyar and ERP administration UI

- For shared administration experiences, especially Settings, module display management, TopHeader, and shell controls, inspect both Rahyar and ERP when changing either one and implement the compatible improvement in both products.
- Adapt each implementation to that product's modules, permissions, translations, and architecture. Do not blindly copy product-specific pages or code.
- Keep business features, APIs, data, identity, integrations, environments, and deployments product-specific. This shared-UI rule is an explicit exception to the default product separation above.
