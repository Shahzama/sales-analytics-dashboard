import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { fetchCarts, fetchProducts, fetchUsers } from '../api/client';
import { queryKeys } from '../api/queryClient';
import { buildOrderLines } from '../utils/transform';

/**
 * Loads carts, users and products as three cached queries that run in
 * parallel, then joins them into order lines once all three have arrived.
 */
export function useDashboardData() {
  const queryClient = useQueryClient();

  const [carts, users, products] = useQueries({
    queries: [
      { queryKey: queryKeys.carts, queryFn: fetchCarts },
      { queryKey: queryKeys.users, queryFn: fetchUsers },
      { queryKey: queryKeys.products, queryFn: fetchProducts },
    ],
  });

  // TanStack Query keeps `data` referentially stable between renders
  // (structural sharing), so this join only runs when a response changes.
  const lines = useMemo(
    () =>
      carts.data && users.data && products.data
        ? buildOrderLines(carts.data, users.data, products.data)
        : null,
    [carts.data, users.data, products.data],
  );

  const results = [carts, users, products];
  const error = results.find((result) => result.error)?.error ?? null;
  const updatedAt = lines ? new Date(Math.max(...results.map((result) => result.dataUpdatedAt))) : null;

  const reload = useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.rest }),
    [queryClient],
  );

  return {
    status: lines ? 'success' : error ? 'error' : 'loading',
    isFetching: results.some((result) => result.isFetching),
    lines,
    error,
    updatedAt,
    reload,
  };
}
