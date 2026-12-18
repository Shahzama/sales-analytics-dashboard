# Sales Analytics Dashboard

An interactive analytics dashboard built with **React**, **TanStack Query**, **Chart.js** and **Tailwind CSS**. It has two views:

- **Sales** (REST): pulls products, carts and users from three REST endpoints, joins them into one analytics model, and shows KPIs, trends and breakdowns that update instantly as you filter.
- **Global Markets** (GraphQL): explores countries, currencies and languages by continent from a public GraphQL API.

**🔗 Live demo: [sales-analytics-dashboard-plum.vercel.app](https://sales-analytics-dashboard-plum.vercel.app)** · [Global Markets view](https://sales-analytics-dashboard-plum.vercel.app/#markets)

![Sales analytics dashboard showing KPI cards, revenue trend, age-group doughnut, category and region charts, and a top products table](docs/screenshot.png)

## Features

### Sales view (REST)

- **Live REST data:** fetches products, carts and users from the [DummyJSON](https://dummyjson.com) API as three parallel, cached queries, then joins them in the client.
- **KPI cards:** net revenue, orders, average order value, units sold, discount rate and unique customers.
- **Four Chart.js visualisations:**
  - monthly revenue vs. orders (dual-axis line chart)
  - revenue by category (horizontal bar chart; **click a bar to filter the whole dashboard**)
  - revenue share by customer age group (doughnut)
  - top regions by revenue (bar chart)
- **Global filters:** category, region (US state) and customer gender. Every chart, KPI and the table update together.
- **Top products table:** debounced search, sortable columns and pagination.

### Global Markets view (GraphQL)

- **Live GraphQL data** from the public [Countries GraphQL API](https://github.com/trevorblades/countries), queried with [`graphql-request`](https://github.com/jasonkuhrt/graphql-request).
- **Continent picker:** each continent is fetched with a variables-based query (`countries(filter: { continent: { eq: $continent } })`) and cached under its own key. Switching back to a continent you already viewed is instant and makes no network request.
- **Prefetch on hover:** hovering or focusing a continent starts loading it before you click.
- **KPIs and chart:** number of countries, distinct currencies, official languages, and a bar chart of the most common official languages.
- **Country details:** selecting a country runs a second, separate query (`country(code: $code)`) for its native name, capital, currency, calling code, languages, states and nearest AWS region.
- **Search** across country name, capital and currency.
- **Flags as images** from [flagcdn.com](https://flagcdn.com), because Windows doesn't render flag emojis.

![Global Markets view showing a continent picker, KPI cards, a languages bar chart, a country details panel and a grid of countries with flags](docs/global-markets.png)

### Both views

- **Loading, error and empty states:** skeleton placeholders, retry buttons, and clear messages when nothing matches.
- **Shareable tabs:** each view has its own URL (`#sales`, `#markets`).
- **Responsive and accessible:** works from mobile to desktop; uses labelled controls, `aria-pressed`/`aria-sort`, `role="img"` + labels on charts, and visible focus rings.

## Data fetching with TanStack Query

All server data goes through [TanStack Query](https://tanstack.com/query) (`@tanstack/react-query` v5). Components never call `fetch` directly.

| What | Where | How |
|---|---|---|
| Shared cache settings | `api/queryClient.js` | `staleTime` 5 min (no refetch on remount or tab switch), `gcTime` 30 min, 2 retries, no refetch on window focus. |
| Central query keys | `api/queryClient.js` | Grouped keys (`['rest', …]`, `['graphql', …]`) so one call can refresh a whole view. |
| Parallel REST queries | `hooks/useDashboardData.js` | `useQueries` runs carts, users and products in parallel; the join runs once all three arrive, memoised on the cached data. |
| Refresh button | both views | `queryClient.invalidateQueries({ queryKey })` refetches only that view's data. |
| Loading vs. refreshing | both views | `isPending` shows skeletons on first load; `isFetching` only spins the refresh button, so cached data stays on screen. |
| Smooth continent switching | `hooks/useCountries.js` | `placeholderData: keepPreviousData` keeps the old list (dimmed) while the next continent loads. |
| Dependent query | `hooks/useCountries.js` | `useCountry` only runs once a country is selected (`enabled`). |
| Prefetching | `hooks/useCountries.js` | `queryClient.prefetchQuery` on hover/focus. |
| Request cancellation | `api/client.js`, `api/countries.js` | The query's `AbortSignal` is passed to `fetch` and `graphql-request`, so abandoned requests are cancelled. |

## Performance: trimming unnecessary re-renders

The aim was to only re-render a component when the data it shows actually changes.

| Technique | Where | Effect |
|---|---|---|
| `useMemo` per aggregation | `views/` | KPIs, trends, totals and summaries each recompute only when their input changes. |
| `React.memo` on charts, KPI cards, filter bar, table and detail panel | `components/` | Components skip rendering when their props are the same. |
| `useCallback` for handlers | `views/`, `hooks/` | Stable function references keep memoised children from re-rendering. |
| Chart options defined at module level | `components/charts/*` | Chart.js receives the same options object every time, so it avoids full chart updates. |
| Search state kept local and debounced (250 ms) | `TopProductsTable.jsx`, `GlobalMarkets.jsx` | Typing re-renders only the list being searched, never the charts or KPIs. |
| Code splitting with `React.lazy` | `App.jsx` | The GraphQL view and `graphql-request` download only when that tab is opened. |
| Tree-shaken Chart.js registration | `chartSetup.js` | Registers only the chart elements actually used, instead of `chart.js/auto`. |

To verify, open React DevTools → Profiler, enable "Highlight updates when components render", and type in the product search. Only the table highlights.

## Tech stack

React 19 · TanStack Query 5 · graphql-request 7 · Vite 6 · Chart.js 4 + react-chartjs-2 · Tailwind CSS 4 · Docker + nginx

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

Optional: copy `.env.example` to `.env` to point the app at other APIs with the same shape (`VITE_API_BASE_URL`, `VITE_COUNTRIES_API_URL`).

## Run with Docker

You only need [Docker](https://docs.docker.com/get-docker/); Node isn't required on your machine.

```bash
docker compose up --build      # http://localhost:8080
docker compose down            # stop and remove the container
```

Or without Compose:

```bash
docker build -t sales-analytics-dashboard .
docker run --rm -p 8080:8080 sales-analytics-dashboard
```

How the image works:

- **Multi-stage build:** Node 24 installs dependencies and builds the site; only the built files are copied into the final nginx image, so it contains no Node, source code or `node_modules`.
- **Non-root:** nginx runs as an unprivileged user on port 8080.
- **Caching:** hashed files in `/assets` are cached for a year; `index.html` is always revalidated.
- **Health check:** Docker polls the page every 30 seconds and reports the container's health.
- **Tested in CI:** a [GitHub Actions workflow](.github/workflows/docker.yml) builds the image, starts the container and checks its responses on every push.

Vite writes the API URLs into the bundle, so they are set when the image is **built**, not when it runs:

```bash
docker build --build-arg VITE_API_BASE_URL=https://api.example.com -t sales-analytics-dashboard .
```

With Compose, set `VITE_API_BASE_URL` or `VITE_COUNTRIES_API_URL` in `.env` and rebuild.

## Project structure

```
src/
├── api/
│   ├── client.js              # REST fetchers (DummyJSON)
│   ├── countries.js           # GraphQL client + queries (Countries API)
│   └── queryClient.js         # TanStack Query client and query keys
├── hooks/
│   ├── useDashboardData.js    # parallel REST queries + join
│   ├── useCountries.js        # continent, countries, country detail, prefetch
│   └── useDebouncedValue.js
├── views/
│   ├── SalesDashboard.jsx     # REST view
│   └── GlobalMarkets.jsx      # GraphQL view (lazy-loaded)
├── components/
│   ├── charts/                # RevenueTrend, CategoryBar, AudienceDoughnut, RegionBar, LanguagesBar
│   ├── CountryDetail.jsx
│   ├── FilterBar.jsx, KpiCard.jsx, ChartCard.jsx, Header.jsx
│   ├── TopProductsTable.jsx
│   └── StatusViews.jsx        # skeleton / error / empty states
├── utils/
│   ├── transform.js           # pure join/filter/aggregate functions
│   ├── format.js              # Intl currency/number/percent formatters
│   └── colors.js
├── chartSetup.js
└── App.jsx                    # tabs + routing by URL hash
```

## Data notes

- Each cart from DummyJSON is treated as one order; the cart's `userId` links it to a customer's age, gender and state.
- **DummyJSON carts have no timestamps**, so each order gets a deterministic simulated month (`(id × 7) mod 12`) to drive the trend chart. Swap this out for real dates when you connect a real API.
