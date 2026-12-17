// Plain REST fetchers. Caching, de-duplication, retries and loading/error
// state are handled by TanStack Query (see hooks/useDashboardData.js).

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://dummyjson.com';

async function getJSON(path, signal) {
  const response = await fetch(`${BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }
  return response.json();
}

// `select` trims each payload down to the fields the dashboard uses.
export const fetchProducts = ({ signal }) =>
  getJSON('/products?limit=0&select=title,category,brand,price,rating,stock,thumbnail', signal).then(
    (data) => data.products,
  );

export const fetchUsers = ({ signal }) =>
  getJSON('/users?limit=0&select=age,gender,address', signal).then((data) => data.users);

export const fetchCarts = ({ signal }) => getJSON('/carts?limit=0', signal).then((data) => data.carts);
