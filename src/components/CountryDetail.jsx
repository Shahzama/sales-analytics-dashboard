import { memo } from 'react';
import { useCountry } from '../hooks/useCountries';

const MAX_STATES = 6;

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

function CountryDetail({ code }) {
  const { data: country, isPending, isError, error, refetch, isFetching } = useCountry(code);

  return (
    <section
      aria-live="polite"
      className="flex h-full min-h-80 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-base font-semibold text-slate-900">Country details</h2>

      {!code && (
        <div className="flex flex-1 flex-col items-center justify-center text-center text-sm text-slate-500">
          <span aria-hidden="true" className="mb-2 text-3xl">
            🌍
          </span>
          Select a country below to load its details with a separate, cached GraphQL query.
        </div>
      )}

      {code && isPending && (
        <div className="flex flex-col gap-3" aria-label="Loading country details">
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-slate-200/70" />
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-6 animate-pulse rounded bg-slate-200/70" />
          ))}
        </div>
      )}

      {code && isError && (
        <div role="alert" className="flex flex-1 flex-col items-center justify-center text-center text-sm">
          <p className="font-medium text-rose-700">Couldn't load this country.</p>
          <p className="mt-1 text-rose-600">{error.message}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700"
          >
            Try again
          </button>
        </div>
      )}

      {code && country && (
        <div className={isFetching ? 'opacity-70' : ''}>
          <div className="mb-3 flex items-center gap-3">
            <span aria-hidden="true" className="text-4xl leading-none">
              {country.emoji}
            </span>
            <div>
              <p className="text-lg font-semibold text-slate-900">{country.name}</p>
              {country.native !== country.name && <p className="text-sm text-slate-500">{country.native}</p>}
            </div>
          </div>
          <dl className="divide-y divide-slate-100">
            <Row label="Continent">{country.continent.name}</Row>
            <Row label="Capital">{country.capital ?? '—'}</Row>
            <Row label="Currency">{country.currency?.replaceAll(',', ', ') ?? '—'}</Row>
            <Row label="Calling code">{country.phone ? `+${country.phone.replaceAll(',', ', +')}` : '—'}</Row>
            <Row label="Languages">
              {country.languages.length ? country.languages.map((language) => language.name).join(', ') : '—'}
            </Row>
            <Row label="States / regions">
              {country.states.length
                ? `${country.states
                    .slice(0, MAX_STATES)
                    .map((state) => state.name)
                    .join(', ')}${country.states.length > MAX_STATES ? ` +${country.states.length - MAX_STATES} more` : ''}`
                : '—'}
            </Row>
            <Row label="Nearest AWS region">{country.awsRegion ?? '—'}</Row>
          </dl>
        </div>
      )}
    </section>
  );
}

export default memo(CountryDetail);
