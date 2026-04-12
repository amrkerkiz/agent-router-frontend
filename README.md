# Frontend Forge

This React app is now wired to the `agent-router` FastAPI backend for local development.

## Local setup

Start the backend from the `agent-router` repo:

```sh
docker compose -f deploy/docker-compose.yml up --build
```

Then start this frontend:

```sh
npm install
npm run dev
```

The Vite dev server proxies `/api/*` requests to `http://127.0.0.1:3721` by default, so the frontend can talk to the Dockerized backend without changing backend CORS settings.

## Optional configuration

Copy `.env.example` to `.env` if you want to override defaults.

```sh
cp .env.example .env
```

Available settings:

- `VITE_AGENT_ROUTER_API_URL`
  Default: `/api`
- `AGENT_ROUTER_PROXY_TARGET`
  Default: `http://127.0.0.1:3721`

For production static hosting, set `VITE_AGENT_ROUTER_API_URL` at build time to the deployed
backend origin, for example `https://<backend-domain>`. When the frontend and backend are on
different origins, set the backend `CORS_ALLOW_ORIGINS` value to the frontend origin.

## AWS Amplify Hosting

The repository includes `amplify.yml` for Amplify Hosting:

- Install: `npm ci`
- Build: `npm run build`
- Artifact directory: `dist`

Because this app uses browser-based routing, configure an Amplify rewrite that serves
`/index.html` for client-side routes such as `/scaling`.

## Live backend data used by the app

- `GET /healthz`
- `GET /readyz`
- `GET /agents`
- `GET /agents/rules`
- `POST /route`
- `GET /metrics`
- `GET /dashboard/summary`
- `GET /dashboard/activity`
- `GET /dashboard/scaling`

The staged playbook copy is frontend-managed static content. The dashboard summary, recent
activity, and scaling evidence panels read from the backend when it is available and fall back to
local/static data when it is not.
