Shaashini Enterprises
Shaashini Enterprises is a full-stack storefront for stationery, toys, gifts, and snacks. It uses FastAPI + MongoDB for the product catalog and admin tools, Firebase Authentication for customer accounts, and Firestore for customer profiles and order requests.

Layout
shaashini-enterprises/
  backend/   FastAPI + motor (async MongoDB) + Pydantic v2
  frontend/  Vite + React 19 + Tailwind v4 + shadcn/ui (TypeScript strict)
  tests/     Playwright e2e workspace (pre-scaffolded)
Running
Start MongoDB, then run the backend and frontend from separate terminals:

cd backend
python -m pip install -r requirements.txt
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload

cd frontend
yarn install
yarn dev

The frontend is at http://localhost:3000. The backend defaults to MongoDB at mongodb://localhost:27017 and database shaashini_enterprises; override MONGO_URL, DB_NAME, and CORS_ORIGINS in backend/.env as needed. Seed demo catalog, accounts, and an example order with `cd backend && python seed.py`.

Features
- Search, filter, and sort products by section, category, brand, price, rating, stock, and discounts.
- Persist a cart locally; calculate an estimated total with delivery costs.
- Sign up and log in with Firebase email/password or Google authentication.
- Submit COD/UPI-on-delivery order requests, cancel pending requests, or reorder.
- Store every order in the customer's `users/{uid}/orders/{orderId}` Firestore subcollection; customer profiles and order history are protected by owner-only rules.
- Admin-protected API endpoints for catalog and order management.

The /api proxy convention
Every backend route lives under /api (the backend mounts one APIRouter(prefix="/api")), and the frontend dev server (frontend/vite.config.ts) proxies /api/* to http://localhost:8001. Frontend calls use relative paths, such as apiGet("/products") → /api/products, so the same code works in dev and when served behind one origin in production.

Backend
FastAPI, async throughout. python is the app venv interpreter (/root/.venv/bin/python); backend deps are pip-installed from backend/requirements.txt.

Entry point: backend/server.py — creates the FastAPI app, mounts auth, product, order, and admin routers under /api, and configures CORS. Keep new routes inside the mounted API routers.
Growing the backend: as server.py gets crowded, move models to backend/models/ and routers to backend/routers/ (one module per resource, each exporting its own APIRouter, mounted from server.py via api_router.include_router(...) or app.include_router(...) with the /api prefix preserved).
MongoDB: import the shared handle — from lib.db import client, db (backend/lib/db.py self-loads .env before reading env). Use it from server.py, every router, and standalone scripts like seed.py; never construct another AsyncIOMotorClient. Collections are attributes: await db.status_checks.insert_one(...), await db.status_checks.find().to_list(1000). Motor connects lazily, so importing server never blocks on Mongo. pymongo is installed too if you need a sync client in a script.
Ids: documents use string IDs rather than Mongo ObjectIds, so API responses remain JSON serializable.
Config: backend/.env — MONGO_URL (connection string), DB_NAME (database name), CORS_ORIGINS. server.py loads it with python-dotenv above its local imports, and lib/db.py self-loads it so standalone scripts inherit it too. The pod runs mongod locally, so MONGO_URL points at localhost. Add new secrets/config here; read them with os.environ.
Dates: backend/lib/dates.py — today_iso(tz=None). The pod clock is UTC; anchor "today" server-side with this, never with client-side date math.
Interactive check: cd /app/backend && python -c 'import server' catches syntax/import errors without waiting for the supervisor log.
Frontend
Vite + React 19 + TypeScript strict, dev server on port 3000.
Tailwind CSS v4 (via the @tailwindcss/vite plugin — no separate tailwind.config.js needed) + shadcn/ui, initialized with the base-nova style and neutral base color, @ path alias (@/* → src/*) wired in both tsconfig.app.json/tsconfig.json and vite.config.ts.
react-router-dom and motion are preinstalled — don't re-add them. src/App.tsx is the <Routes> table and nothing else; screens live in src/pages/*.tsx and are imported as @/pages/<Name>. src/pages/Home.tsx ships as the worked example. Add a <Route> for every page you write, in the same edit that creates the page — a page with no route is unreachable, and any URL without a matching <Route> renders a blank page — <Routes> matches nothing and mounts nothing.
Shared storefront components live under src/components/ and the reusable form controls under src/components/ui/. Keep components aligned with the actual page imports; do not assume the full shadcn component set is installed.
src/lib/api.ts — the typed fetch layer: apiGet<T>, apiPost<T>, apiPut<T>, apiPatch<T>, apiDelete<T>, all relative to base /api, throwing ApiError (with status and the parsed body) on any non-2xx. Nothing infers across the Python boundary — you declare the response type yourself as a TS interface mirroring the endpoint's Pydantic model, and keeping the two in sync is a manual discipline. When you change a Pydantic model, change its TS interface in the same edit.
Pages use TanStack Query with the typed API helpers in src/lib/api.ts. API response types are mirrored in src/lib/types.ts; keep those types aligned with the backend Pydantic models when either side changes.

Firebase authentication and orders
The frontend reads its Firebase web configuration from `frontend/.env.local`; copy `frontend/.env.example` and fill in the Firebase Web API key. Enable Email/Password and Google providers in Firebase Authentication, and add local and production hostnames to Authorized domains. The app uses project `business-c9b10` and Firestore. No Cloud Functions or paid Firebase plan are required.

Install the Firebase CLI, authenticate with `firebase login`, then from the repository root deploy the restricted Firestore rules:

```powershell
cd functions
npm install
cd ..
firebase deploy --only firestore:rules
```

Orders are written to `users/{uid}/orders/{orderId}` by the signed-in customer and can only be read by that customer. New requests are saved as `pending_confirmation`; displayed prices and stock are customer-submitted estimates, so verify them in Firebase Console and contact the customer before fulfilment. The rules prevent users from writing orders into another user's profile or marking their own orders as confirmed.

Render static hosting

The root `render.yaml` configures a free Render static site for the frontend, using the bundled catalog and Firebase for customer sign-in and order requests. Connect the Git repository containing this file to Render and deploy the Blueprint. Set `VITE_FIREBASE_API_KEY` in Render's environment variables, then add the deployed `onrender.com` hostname to Firebase Authentication's authorized domains. The Python/MongoDB API and its admin endpoints are not deployed by this static-site configuration.

Checkout can create a UPI QR/payment link for the shop's UPI ID. UPI payment is not automatically validated: verify each payment in the bank/merchant app before confirming an order.
TypeScript
frontend/tsconfig.app.json / tsconfig.node.json have strict: true. In the pod:

cd frontend && yarn typecheck
— plain tsc --noEmit run from frontend/ checks ZERO files (root tsconfig uses project references with "files": []) and exits 0 even with type errors. Always use -b for the frontend. Lint with cd frontend && yarn lint (oxlint).

Data fetching
TanStack Query is wired: QueryClientProvider in src/main.tsx, useQuery demo in src/pages/Home.tsx (see above). Use useQuery/useMutation, not fetch-in-useEffect.

Completion gate (tier 1)
When the build is complete, run tier 1 once, all in the same turn: a curl smoke over the key /api endpoints (assert status AND a response field, plus one negative case), cd frontend && yarn typecheck, and ONE happy-path browser pass through the core user journey. Clean on all three → finish; any failure is a real bug — fix it, re-run the failed check, and escalate to the testing subagent. No routine typecheck/lint/smoke passes during the build — tier 1 runs exactly once.

Testing
Two lanes.

Backend (pytest) — specs in backend/tests/ as test_*.py, run with:

cd /app/backend && pytest
backend/pytest.ini is canonical: addopts = -n 2 --dist loadscope (pytest-xdist, already parallel — do not pass your own -n) and asyncio_mode = auto (so async def test_... needs no marker). Serial is -n 0, never -p no:xdist (that errors, because addopts still passes -n/--dist). backend/tests/conftest.py is pre-scaffolded — a sync client fixture (httpx.Client rooted at /api), an async aclient, and an api_url() helper, all pointed at BACKEND_URL (default http://localhost:8001). Tests hit the live uvicorn process, so the app under test is the one the browser sees. Add app-specific fixtures below the marker; do not re-create the file.

Frontend (Playwright) — /app/tests/ is pre-scaffolded: playwright.config.ts (canonical — edit the marked lines only; runs desktop on one worker, PW_MOBILE=1 switches to mobile), fixtures/helpers.ts, and a package.json that resolves @playwright/test@1.62.0 (node_modules baked into the image). Write specs into tests/e2e/. Do NOT re-create the config/helpers or install/upgrade playwright — matching Chromium browsers live at /pw-browsers.

The backend lane is pytest: this template's backend is Python, so vitest does not apply to it.

Pod conventions
This template runs under supervisord in the Emergent agent pod — supersedes any local-run instructions above.

Backend, frontend, and mongod are each a supervisor program. After code or config changes, restart and wait for readiness:

sudo supervisorctl restart frontend backend
until curl -sf -o /dev/null http://localhost:3000; do sleep 2; done
Status, only after a restart you triggered: sudo supervisorctl status frontend backend. Logs: /var/log/supervisor/backend.err.log, backend.out.log, frontend.err.log.

App in a browser: the pod's preview URL (frontend, port 3000). Backend API directly at port 8001.

mongod runs locally in the pod (--bind_ip_all); MONGO_URL in backend/.env points at localhost, no separate Mongo container.

Both dev servers hot-reload on file edits (uvicorn --reload for the backend, Vite HMR for the frontend); no rebuild step needed for normal iteration. A restart is still needed after changing .env, requirements.txt, or vite.config.ts.