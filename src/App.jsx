import { lazy, Suspense, useEffect, useState } from 'react';
import SalesDashboard from './views/SalesDashboard';

// The GraphQL view (and graphql-request) is code-split: it only downloads
// when someone opens the Global Markets tab.
const GlobalMarkets = lazy(() => import('./views/GlobalMarkets'));

const TABS = [
  { id: 'sales', label: 'Sales', source: 'REST' },
  { id: 'markets', label: 'Global Markets', source: 'GraphQL' },
];

const tabFromHash = () => (window.location.hash === '#markets' ? 'markets' : 'sales');

function ViewFallback() {
  return (
    <div aria-busy="true" aria-label="Loading view" className="flex flex-col gap-6">
      <div className="h-20 animate-pulse rounded-xl bg-slate-200/70" />
      <div className="h-80 animate-pulse rounded-xl bg-slate-200/70" />
    </div>
  );
}

export default function App() {
  // The active tab lives in the URL hash so each view has a shareable link.
  const [tab, setTab] = useState(tabFromHash);

  useEffect(() => {
    const onHashChange = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Dashboard views">
        <ul className="inline-flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {TABS.map((item) => {
            const active = item.id === tab;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                    active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.source}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {tab === 'sales' ? (
        <SalesDashboard />
      ) : (
        <Suspense fallback={<ViewFallback />}>
          <GlobalMarkets />
        </Suspense>
      )}

      <footer className="pt-2 text-center text-xs text-slate-400">
        Data from the DummyJSON REST API and the Countries GraphQL API · Built with React, TanStack Query,
        Chart.js and Tailwind CSS
      </footer>
    </main>
  );
}
