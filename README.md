# AssesmentTask_Udoy_Arizona — Aria Chat

A small chatbot app built for the take-home task: a public home page, a login screen, a protected dashboard and a chat widget, all wired to the provided mock API.

- **Live demo (GitHub Pages):** https://ahmedmuktadir14218.github.io/AssesmentTask_Udoy_Arizona/
- **Stack:** TypeScript + React 19 (Vite), React Router 7, Axios, hand-written CSS (Flexbox/Grid, no UI library), Vitest + Testing Library.

---

## Features

### Must-haves

| Requirement | Where |
| --- | --- |
| Public home page rendering `features`, `stats`, `announcements` | `src/pages/HomePage.tsx` |
| Login screen storing the token, sent as `Bearer` on every protected call | `src/pages/LoginPage.tsx`, `src/api/client.ts` |
| Protected dashboard (user, stats, recent activity) | `src/pages/DashboardPage.tsx` |
| Route protection + logout + navigation | `src/guards/*`, `src/components/Layout.tsx` |
| Chat window with user/bot bubbles and auto-scroll | `src/components/chat/*` |
| Typing indicator while waiting for the bot | `TypingIndicator.tsx`, pending bubble state |
| Error states with a Retry button (home, dashboard, chat history, chat replies) | `ErrorState.tsx`, `MessageBubble.tsx` |
| 401 → logout + redirect to login via an Axios response interceptor | `src/api/client.ts`, `src/context/AuthContext.tsx` |
| Fully typed code, no `any`, interfaces for every API shape | `src/api/types.ts` + strict tsconfig (`no-explicit-any` is an ESLint error) |
| Responsive layout (Flexbox/Grid, mobile-first tweaks at 720px) | `src/styles.css` |

### Bonus items implemented

- **Streaming bot replies word by word** via `POST /api/chat/stream` (SSE parsed manually with `fetch` + `ReadableStream`, since `EventSource` cannot POST). Toggleable with the "Stream replies" switch in the chat header.
- **Chat history persisted across refresh** — server history is the source of truth; a `localStorage` cache keeps the conversation visible if `/api/messages` fails.
- **Send button disabled while loading**, empty input can't be sent.
- **Unit tests** (Vitest + Testing Library): chat service retry logic (retries 500s, never retries 401s), the protected route guard (authenticated / unauthenticated / restoring), and the message bubble (content, typing indicator, failed + retry).
- **Accessibility**: labelled inputs, Enter-to-send / Shift+Enter newline, `role="log"` + `aria-live` chat log, focus moves to error alerts, skip link, `prefers-reduced-motion` respected, focus-visible outlines.

## How the intentional API behaviour is handled

| Behaviour | Handling |
| --- | --- |
| Home/dashboard take ~0.5s | Dedicated loading states (spinner + `role="status"`) |
| Chat replies take 1–3s | Typing indicator bubble while the reply is pending; streaming shows tokens as they arrive with a blinking caret |
| ~20% of `/api/chat` requests fail with 500 | Automatic retry with exponential backoff (3 attempts, retries 5xx only) in `chatService` — plus a manual Retry button on the failed bubble if all attempts fail |
| 5th chat request returns 401 once | The Axios response interceptor emits an `unauthorized` event; `AuthProvider` clears the session and redirects to `/login?state=expired`, which shows "Your session expired" — log in again and the app continues. The streaming path emits the same event on a 401 fetch response |
| Errors as `{ status, error, message, timestamp }` | Normalized by `toApiError()` into a typed `ApiError`; the server's `message` is what the UI displays |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Log in with `candidate-<yourname>` / `password123` (the suffix is yours — the server is shared, and your suffix keeps your chat history private).

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) + production build |
| `npm run build:pages` | Build + copy `index.html` to `404.html` (SPA routing on GitHub Pages) |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Watch mode |
| `npm run typecheck` | `tsc -b` only |
| `npm run lint` | ESLint (TypeScript, react-hooks, react-refresh rules) |

### Configuration

The API base URL defaults to the provided Railway deployment and can be overridden with `VITE_API_BASE_URL` (see `src/vite-env.d.ts`). For GitHub Pages, `VITE_BASE_PATH` sets the asset base (`/AssesmentTask_Udoy_Arizona/` in CI).

## Architecture

```
src/
├── api/            # typed client + interceptors, error normalization, auth event bus
│   ├── client.ts       axios instance; request interceptor adds Bearer token,
│   │                   response interceptor emits 'unauthorized' on 401
│   ├── types.ts        interfaces for every API request/response shape
│   ├── apiError.ts     ApiError class + toApiError() normalization + predicates
│   └── authEvents.ts   tiny event bus decoupling the HTTP layer from React
├── services/       # all API calls live here, never in components
│   ├── authService / homeService / dashboardService / chatService
│   ├── retry.ts        generic withRetry() with injectable backoff (testable)
│   ├── tokenStorage.ts typed localStorage session helpers
│   └── chatHistoryStorage.ts cached-history persistence with runtime guards
├── context/        # AuthContext: session restore, login/logout, 401 redirect
├── guards/         # ProtectedRoute / PublicOnlyRoute (+ 'restoring' state)
├── hooks/          # useAsync (load/error/retry), useChat (chat state machine)
├── components/     # Layout, Loading, ErrorState, StatGrid, FeatureIcon, chat/*
├── pages/          # Home, Login, Dashboard, Chat, NotFound
└── utils/          # date formatting helpers
```

Design decisions worth calling out:

- **API calls never live in components.** Pages use `useAsync(key, loader)`; chat state is centralized in `useChat`, so send/retry/persist logic is in one testable place.
- **The 401 interceptor must not depend on React.** The Axios layer emits an `unauthorized` event on a tiny event bus; `AuthProvider` subscribes, clears the session and navigates. This keeps the HTTP layer framework-free and avoids circular imports.
- **Retry with backoff is opt-in per endpoint.** `withRetry()` takes `attempts`, `baseDelayMs`, a `shouldRetry` predicate and an injectable `delayFn`, which is what makes the chat-service tests fast and deterministic.
- **Optimistic chat rendering.** User message + pending bot bubble are appended immediately; the pending bubble is the typing indicator (or partial tokens + caret while streaming) and resolves to `sent` or `failed`.
- **Strict typing end-to-end.** `tsconfig` has `strict`, `noUncheckedSideEffectImports`, etc.; ESLint fails the build on `any`. Unknown JSON (e.g. cached history) is validated with type guards before it touches state.

## Deployment

The app is deployed on **GitHub Pages** via `.github/workflows/deploy.yml`, which lints, tests, builds (with the correct base path) and publishes on every push to `main`.

### Free hosting options

| Host | Notes for this app |
| --- | --- |
| **GitHub Pages** (used here) | Free, tied to the repo; needs a base path (`/AssesmentTask_Udoy_Arizona/`) and a `404.html` copy for SPA routing (done in `build:pages`). CORS is already allowed by the API |
| **Vercel** | Import the repo, framework preset "Vite"; `vercel.json` rewrites all paths to `index.html` for SPA routing. No base path needed |
| **Netlify** | Import the repo; `netlify.toml` sets build + the `/*` → `/index.html` redirect (status 200). No base path needed |
| **Cloudflare Pages** | Connect the repo, build `npm run build`, output `dist`; add an SPA redirect rule (`/*` → `/index.html`, 200) |
| **Firebase Hosting** | `firebase init hosting` (public dir `dist`, SPA rewrite), then `npm run build && firebase deploy` |

## Trade-offs & honest notes

- **Retry on chat POSTs**: retrying a POST is usually unsafe, but this API simulates failures *before* processing (a 500 never produces a reply), so auto-retry is safe here. GETs retry on network errors and 5xx too; 4xx is never retried.
- **The dashboard displays the locally derived name** (`candidate-ahmed` → "Ahmed") because `/api/auth/login` only returns a token; the authoritative profile appears once `/api/dashboard` loads.
- **Streaming cannot be auto-retried after tokens have arrived** (a retry would duplicate text), so mid-stream failures surface as a failed bubble with a manual Retry.
- **Chat history cache is a fallback, not a source of truth** — refreshes always re-sync from `/api/messages` when it is reachable.
- **Accessibility is covered at the component level** (labels, live regions, focus, reduced motion) but has not been audited with a screen reader end-to-end.
- **What I'd do next with more time**: end-to-end tests (Playwright) for the login → chat → expired-token journey; abortable dashboard/home requests on unmount; visual regression for the responsive breakpoints; extracting the toggle switch into a reusable component.

## Known limitations

- The live demo depends on the shared Railway API being up; if it is down you'll see the app's error states (which is also a feature demo).
- GitHub Pages deep links (e.g. `/login` opened directly) are served by the copied `404.html`, so they return an HTTP 404 **status** while rendering the app correctly in the browser. Hosts like Vercel/Netlify avoid that via server rewrites; the configs are included.
- `localStorage` is used for the session token and chat cache — fine for this task's scope, but tokens in `localStorage` would be replaced by httpOnly cookies in production.
