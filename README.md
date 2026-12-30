# Shogol (شغل) — Freelance Marketplace Frontend

An Arabic-first (RTL) marketplace frontend that connects clients with freelancers: post requests, receive offers, publish services, manage work from start to delivery. Built with **Angular 22** from an Adobe XD design of roughly 48 screens.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5%20RTL-7952B3?logo=bootstrap&logoColor=white)
![Status](https://img.shields.io/badge/status-in%20development-1EAAAD)
![CI](https://github.com/Mostafa3mar25/shogol-frontend/actions/workflows/ci.yml/badge.svg)

> **Status:** the frontend is feature-rich but runs on an in-memory mock data layer. There is no backend yet; the services are written so they can be swapped for `HttpClient` without touching the UI. See [Project status](#project-status--roadmap).

---

## Table of contents

- [Highlights](#highlights)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Notable engineering decisions](#notable-engineering-decisions)
- [Getting started](#getting-started)
- [Project status & roadmap](#project-status--roadmap)
- [Disclaimer](#disclaimer)
- [Author](#author)

## Screenshots

Add images to docs/screenshots/ and uncomment this section.

| Home                               | Requests list                              | Request details                                  |
| ---------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| ![Home](docs/screenshots/home.png) | ![Requests](docs/screenshots/requests.png) | ![Details](docs/screenshots/request-details.png) |

| Freelancer profile                       | My account                             | Mobile |
| ---------------------------------------- | -------------------------------------- | ------ |
| ![Profile](docs/screenshots/profile.png) | ![Mobile](docs/screenshots/mobile.png) |

## Highlights

- **20+ screens and flows** implemented from a real design file: public site, multi-step registration, onboarding wizard, three searchable listings, three detail pages, and a full "My account" area.
- **Modern Angular**: standalone components, signals (`signal`, `computed`, `linkedSignal`, `model`), `resource()` for data loading, built-in control flow (`@if`, `@for`, `@switch`), and lazy-loaded routes.
- **Right-to-left done properly**: logical CSS properties, direction-aware carousel and icons, bidi-safe emails and phone numbers, Arabic-aware search and plural forms.
- **A reusable UI layer** built without a component library: modal on native `<dialog>`, toasts, tabs, carousel, pagination, and custom form controls (OTP, phone, password, file upload).
- **State that lives in the URL**: list filters, pagination, and tabs are shareable, refresh-safe, and work with the browser back button.
- **Accessibility-minded**: ARIA roles and labels, live regions, keyboard-friendly controls, focus handling from the platform primitives.

## Features

### Public site

- Home page: hero, quote-request form, intro video, "how it works" journeys for freelancers and clients, featured services, contact form.
- Responsive navbar with guest and signed-in states, global search bar, and footer.

### Authentication and onboarding

- Registration flow: account type (freelancer / client, individual / company) → phone number → OTP verification → credentials → location.
- Entry points are context-aware: the "Become a freelancer" button skips the role question.
- Login with `returnUrl` support, so users land back where they were after signing in.
- Route guards that prevent skipping steps (`requireAccountType`, `requireVerifiedPhone`, …) plus `authGuard` and `freelancerGuard`.
- Freelancer onboarding wizard: personal info with file upload, profile (avatar, headline, bio), optional company details, and a skills picker (category tree with tri-state checkboxes, search, and chips).

### Marketplace

- **Requests**, **Ads**, and **Freelancers** listings with text search (Arabic-normalized), category tree filter, city filter, rating and "online now" filters, pagination, and loading / empty / error states.
- **Request details** with three viewer modes (guest, owner, other freelancer): offers list, offer form, accept/reject with confirmation, stop/resume/delete, attachments, sharing.
- **Ad details**: image carousel, contact actions, favorites, share (Web Share API with clipboard fallback), report dialog, questions to the advertiser, nested comment threads for the owner, similar ads.
- **Freelancer profile**: stats, rating breakdown, paginated reviews, credentials and language levels, verifications, portfolio carousel, **QR code** (download in two sizes, print), and a "hire me" dialog. Contact details are only shown to signed-in users.
- Forms: request a quote, publish an ad (with a commission agreement dialog), deliver work.

### My account

- Account shell with sidebar: avatar, profile completion, availability switch (optimistic update), role-aware menu with notification dots.
- Personal profile and notifications (mark as read, unread badge in the navbar).
- **My requests**, **My offers**, **My ads**: tabbed workflows following the status flow _open → in progress → completed_, with delivery, confirmation of completion, offer editing, and reporting.

## Tech stack

| Area          | Choice                                                                      |
| ------------- | --------------------------------------------------------------------------- |
| Framework     | Angular 22 (standalone components, signals, `resource()`, new control flow) |
| Language      | TypeScript 6                                                                |
| Styling       | Bootstrap 5 (RTL build), SCSS, CSS custom properties for design tokens      |
| Icons & flags | Bootstrap Icons, `flag-icons` (SVGs copied as assets)                       |
| Forms         | Reactive Forms with custom `ControlValueAccessor` controls                  |
| QR codes      | `qrcode`                                                                    |
| Fonts         | Cairo (UI text)                                                             |
| Tooling       | Angular CLI, npm                                                            |

## Architecture

```
src/app/
├── core/                  Cross-cutting concerns (no feature imports)
│   ├── auth/              AuthService, route guards, mock auth API
│   ├── config/            App-level configuration (e.g. commission rate)
│   ├── data/              Static reference data (skills, countries)
│   ├── layout/            Main / auth / wizard layouts, navbar, search bar, footer
│   ├── models/            Shared types
│   └── services/          Ads, notifications, toast, contact
├── shared/                Reusable, feature-agnostic building blocks
│   ├── ui/                Modal, carousel, tabs, pagination, form controls, cards…
│   ├── directives/        e.g. digits-only input
│   ├── pipes/             Arabic relative time, Arabic day plurals
│   └── utils/             URL-synced filters, text normalization, helpers
└── features/              One folder per business area, lazy-loaded
    ├── home/  auth/  signup/  onboarding/
    └── requests/  ads/  freelancers/  account/
```

- **Layered dependencies:** `features` may use `shared` and `core`; `core` and `shared` never depend on `features`. The `account` area composes cards from other features on purpose, since it aggregates their data.
- **Smart / presentational split:** pages own data fetching and URL state; cards, dialogs, and form pieces receive inputs and emit outputs.
- **Routing:** every feature is lazy-loaded. Layout routes wrap page routes (`MainLayout`, `AuthLayout`, `WizardLayout`, `AccountShell`), and route params, query params, and `data` are bound directly to component `input()`s.
- **Data layer:** services return `Promise`s and keep their state in memory. The shapes (`Paged<T>`, request/response models) mirror what a REST API would return, so integration means replacing method bodies.

### Main routes

| Route                                    | Description                                            |
| ---------------------------------------- | ------------------------------------------------------ |
| `/`                                      | Home                                                   |
| `/requests`, `/requests/:id`             | Requests list and details                              |
| `/requests/new`, `/requests/:id/deliver` | Create a request, deliver work (signed in)             |
| `/ads`, `/ads/:id`, `/ads/new`           | Ads list, details, publish (freelancers)               |
| `/freelancers`, `/freelancers/:id`       | Freelancers list and public profile                    |
| `/auth/*`, `/signup/*`                   | Login and registration steps                           |
| `/onboarding/*`                          | Freelancer onboarding wizard                           |
| `/account/*`                             | Profile, notifications, my requests, my offers, my ads |

## Notable engineering decisions

1. **URL as the source of truth for list state.** `urlFilters()` (`shared/utils/url-filters.ts`) parses query params into a typed filter signal, debounces text input, resets pagination when filters change, and clears everything with one call. Lists refetch through `resource()`, so links are shareable and Back / Refresh behave.
2. **Declarative data loading.** Pages use `resource()` with consistent loading, error, empty, and retry states. Some resources are keyed on the signed-in user (e.g. notifications), so data is cleared on sign-out instead of leaking across sessions.
3. **Optimistic UI with rollback.** Toggling availability updates the screen immediately and restores the previous value if the call fails (`features/account/account-service.ts`).
4. **One source of truth for workflow state.** A request's status drives the public listing and the "My requests" tabs. Accepting an offer moves the request to _in progress_ and rejects other pending offers, and the service rejects duplicate or invalid transitions rather than trusting the UI.
5. **Custom form controls.** `ControlValueAccessor` implementations for OTP (auto-advance, paste, SMS autofill hint, Arabic-Indic digit normalization), phone, password, file upload (type and size validation, drag and drop), and avatar upload.
6. **Platform-first primitives.** The modal uses the native `<dialog>` element (focus management, `Esc`, backdrop) instead of a library; tabs are real links with `aria-current`; toasts use a live region.
7. **RTL details.** Logical properties (`inset-inline-*`), scroll direction handled in the carousel, mirrored chevrons, and `dir="ltr"` islands for emails and phone numbers.
8. **Defensive input handling.** Query params that influence the UI (`role`, `tab`, `rating`) are validated against allow-lists; the QR print window is built with `textContent`, not `innerHTML`; contact details are gated behind sign-in. Client-side guards are treated as UX, not security; real authorization belongs to the API.
9. **Arabic-aware utilities.** Search normalization (diacritics, alef/yeh/teh-marbuta variants) and relative time / duration formatting that follows Arabic number agreement ("قبل دقيقتين", "قبل 5 دقائق", "11 يوماً").

## Getting started

**Prerequisites:** a current LTS version of Node.js (developed with Node 24) and npm.

```bash
git clone https://github.com/Mostafa3mar25/shogol-frontend.git
cd shogol-frontend
npm install
npm start
```

Open `http://localhost:4200`. For a production build:

```bash
npm run build
```

### Demo notes

- **Sign in with any username and password** to enter as the demo freelancer. Using `wrong123` as the password shows the error state.
- **Registration OTP:** any 4 digits except `0000` (which shows the invalid-code state).
- All data is in memory and resets on refresh, including the session.
- Photos (hero, ads, portfolio) are not included in the repository. The UI falls back to neutral placeholders when an image is missing.

## Project status & roadmap

**Implemented:** public site, authentication and onboarding, three listings, three detail pages, quote / ad / delivery forms, and the account area (profile, notifications, requests, offers, ads).

**Planned:**

- [ ] Backend integration (`HttpClient`, auth token handling, interceptors, error mapping)
- [ ] Edit screens for account, requests, and ads
- [ ] Messaging (chat) and wallet
- [ ] Account settings, client requests, and static pages (FAQ, terms, about)
- [ ] Unit and end-to-end tests
- [ ] CI pipeline and a deployed demo

## Disclaimer

This repository contains a frontend implementation built for portfolio and learning purposes. The Shogol name, logo, and visual design belong to their respective owners. All data shown in the app is fictional.

## Author

Built by **Mostafa Omar** (مصطفى عمر) — [@Mostafa3mar25](https://github.com/Mostafa3mar25).
**[Live demo →](https://shogol-frontend.vercel.app/)** — sign in with any username and password.
