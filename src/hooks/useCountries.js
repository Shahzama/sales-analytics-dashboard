import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { fetchContinents, fetchCountries, fetchCountry } from '../api/countries';
import { queryKeys } from '../api/queryClient';

// Continents practically never change, so they are cached for the session.
export function useContinents() {
  return useQuery({
    queryKey: queryKeys.continents,
    queryFn: fetchContinents,
    staleTime: Infinity,
  });
}

/** Countries for one continent. Each continent is cached under its own key. */
export function useCountries(continentCode) {
  return useQuery({
    queryKey: queryKeys.countries(continentCode),
    queryFn: (context) => fetchCountries(continentCode, context),
    enabled: Boolean(continentCode),
    // Keep showing the previous continent while the next one loads.
    placeholderData: keepPreviousData,
  });
}

/** Details for the selected country, fetched only once a country is picked. */
export function useCountry(countryCode) {
  return useQuery({
    queryKey: queryKeys.country(countryCode),
    queryFn: (context) => fetchCountry(countryCode, context),
    enabled: Boolean(countryCode),
  });
}

/** Starts loading a continent on hover, so the click feels instant. */
export function usePrefetchCountries() {
  const queryClient = useQueryClient();
  return useCallback(
    (continentCode) =>
      queryClient.prefetchQuery({
        queryKey: queryKeys.countries(continentCode),
        queryFn: (context) => fetchCountries(continentCode, context),
      }),
    [queryClient],
  );
}
