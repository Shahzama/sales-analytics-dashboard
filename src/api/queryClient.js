import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // data counts as fresh for 5 minutes: no refetch on remount
      gcTime: 30 * 60 * 1000, // unused data stays in memory for 30 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

// One place for every query key, so invalidation can target a whole group.
export const queryKeys = {
  rest: ['rest'],
  carts: ['rest', 'carts'],
  users: ['rest', 'users'],
  products: ['rest', 'products'],
  continents: ['graphql', 'continents'],
  countries: (continentCode) => ['graphql', 'countries', continentCode],
  country: (countryCode) => ['graphql', 'country', countryCode],
};
