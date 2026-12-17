import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import ChartCard from '../components/ChartCard';
import LanguagesBarChart from '../components/charts/LanguagesBarChart';
import CountryDetail from '../components/CountryDetail';
import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import { ErrorState } from '../components/StatusViews';
import { useContinents, useCountries, usePrefetchCountries } from '../hooks/useCountries';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { PALETTE } from '../utils/colors';
import { formatNumber } from '../utils/format';

const DEFAULT_CONTINENT = 'AS';
const TOP_LANGUAGES = 8;

function summarise(countries) {
  const currencies = new Set();
  const languageCounts = new Map();
  let withoutCapital = 0;

  for (const country of countries) {
    // Some countries list several currencies, e.g. "USD,EUR".
    country.currency?.split(',').forEach((code) => currencies.add(code.trim()));
    if (!country.capital) withoutCapital += 1;
    for (const language of country.languages) {
      languageCounts.set(language.name, (languageCounts.get(language.name) ?? 0) + 1);
    }
  }

  const languages = [...languageCounts]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));

  return {
    countries: countries.length,
    currencies: currencies.size,
    languages: languages.length,
    topLanguages: languages.slice(0, TOP_LANGUAGES),
    withoutCapital,
  };
}

function ContinentPicker({ continents, selected, onSelect, onPrefetch }) {
  return (
    <div role="group" aria-label="Continent" className="flex flex-wrap gap-2">
      {continents.map((continent) => {
        const active = continent.code === selected;
        return (
          <button
            key={continent.code}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(continent.code)}
            onMouseEnter={() => onPrefetch(continent.code)}
            onFocus={() => onPrefetch(continent.code)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
              active
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
            }`}
          >
            {continent.name}
          </button>
        );
      })}
    </div>
  );
}

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
}

export default function GlobalMarkets() {
  const queryClient = useQueryClient();
  const [continent, setContinent] = useState(DEFAULT_CONTINENT);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query.trim().toLowerCase(), 250);

  const continentsQuery = useContinents();
  const countriesQuery = useCountries(continent);
  const prefetchCountries = usePrefetchCountries();

  const countries = countriesQuery.data;
  const summary = useMemo(() => (countries ? summarise(countries) : null), [countries]);
  const visibleCountries = useMemo(() => {
    if (!countries) return [];
    if (!debouncedQuery) return countries;
    return countries.filter(
      (country) =>
        country.name.toLowerCase().includes(debouncedQuery) ||
        country.capital?.toLowerCase().includes(debouncedQuery) ||
        country.currency?.toLowerCase().includes(debouncedQuery),
    );
  }, [countries, debouncedQuery]);

  const selectContinent = useCallback((code) => {
    setContinent(code);
    setSelectedCountry(null);
    setQuery('');
  }, []);

  const refresh = useCallback(() => queryClient.invalidateQueries({ queryKey: ['graphql'] }), [queryClient]);

  const continentName = continentsQuery.data?.find((item) => item.code === continent)?.name ?? '…';
  const error = continentsQuery.error ?? countriesQuery.error;
  const isFetching = continentsQuery.isFetching || countriesQuery.isFetching;
  const updatedAt = countriesQuery.dataUpdatedAt ? new Date(countriesQuery.dataUpdatedAt) : null;

  return (
    <>
      <Header
        eyebrow="GraphQL API · graphql-request"
        title="Global Markets Explorer"
        subtitle="Countries, currencies and languages by continent, from the public Countries GraphQL API."
        updatedAt={updatedAt}
        loading={isFetching}
        onRefresh={refresh}
      />

      {error && !countries ? (
        <ErrorState title="Couldn't load country data" error={error} onRetry={refresh} />
      ) : (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {continentsQuery.data ? (
              <ContinentPicker
                continents={continentsQuery.data}
                selected={continent}
                onSelect={selectContinent}
                onPrefetch={prefetchCountries}
              />
            ) : (
              <Skeleton className="h-9" />
            )}
          </section>

          {summary ? (
            <section
              aria-label={`Key figures for ${continentName}`}
              className={`grid grid-cols-2 gap-4 transition-opacity lg:grid-cols-4 ${
                countriesQuery.isPlaceholderData ? 'opacity-60' : ''
              }`}
            >
              <KpiCard
                label="Countries"
                value={formatNumber(summary.countries)}
                hint={`in ${continentName}`}
                accent={PALETTE[0]}
              />
              <KpiCard
                label="Currencies"
                value={formatNumber(summary.currencies)}
                hint="distinct currency codes"
                accent={PALETTE[1]}
              />
              <KpiCard
                label="Languages"
                value={formatNumber(summary.languages)}
                hint="official languages"
                accent={PALETTE[2]}
              />
              <KpiCard
                label="Most widespread"
                value={summary.topLanguages[0]?.label ?? '—'}
                hint={
                  summary.topLanguages[0]
                    ? `official in ${summary.topLanguages[0].value} countries`
                    : 'no language data'
                }
                accent={PALETTE[3]}
              />
            </section>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-28" />
              ))}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-5">
            <ChartCard
              title="Most common official languages"
              subtitle={`Number of countries in ${continentName} where each language is official`}
              className="lg:col-span-3"
            >
              {summary ? (
                summary.topLanguages.length ? (
                  <LanguagesBarChart totals={summary.topLanguages} />
                ) : (
                  <p className="py-16 text-center text-sm text-slate-500">No official languages listed.</p>
                )
              ) : (
                <Skeleton className="h-64" />
              )}
            </ChartCard>
            <div className="lg:col-span-2">
              <CountryDetail code={selectedCountry} />
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <header className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Countries in {continentName}</h2>
                <p className="text-xs text-slate-500">
                  {formatNumber(visibleCountries.length)} shown · select one to load its details
                </p>
              </div>
              <label className="block sm:w-72">
                <span className="sr-only">Search countries</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search country, capital or currency"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </label>
            </header>

            {countries ? (
              <ul
                className={`grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-4 ${
                  countriesQuery.isPlaceholderData ? 'opacity-60' : ''
                }`}
              >
                {visibleCountries.map((country) => {
                  const active = country.code === selectedCountry;
                  return (
                    <li key={country.code}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedCountry(country.code)}
                        className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                          active
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                        }`}
                      >
                        <span aria-hidden="true" className="text-2xl leading-none">
                          {country.emoji}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-900">{country.name}</span>
                          <span className="block truncate text-xs text-slate-500">
                            {country.capital ?? 'No capital'} · {country.currency ?? 'No currency'}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
                {visibleCountries.length === 0 && (
                  <li className="col-span-full py-10 text-center text-sm text-slate-500">
                    No countries match "{query}".
                  </li>
                )}
              </ul>
            ) : (
              <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="h-14" />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
