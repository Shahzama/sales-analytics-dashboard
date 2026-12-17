import { gql, GraphQLClient } from 'graphql-request';

// Free, public GraphQL API: https://github.com/trevorblades/countries
const ENDPOINT = import.meta.env.VITE_COUNTRIES_API_URL ?? 'https://countries.trevorblades.com/';

const client = new GraphQLClient(ENDPOINT);

const CONTINENTS_QUERY = gql`
  query Continents {
    continents {
      code
      name
    }
  }
`;

const COUNTRIES_BY_CONTINENT_QUERY = gql`
  query CountriesByContinent($continent: String!) {
    countries(filter: { continent: { eq: $continent } }) {
      code
      name
      capital
      currency
      emoji
      languages {
        code
        name
      }
    }
  }
`;

const COUNTRY_DETAIL_QUERY = gql`
  query CountryDetail($code: ID!) {
    country(code: $code) {
      code
      name
      native
      capital
      currency
      phone
      emoji
      awsRegion
      continent {
        name
      }
      languages {
        name
        native
      }
      states {
        name
      }
    }
  }
`;

// graphql-request accepts an AbortSignal, so TanStack Query can cancel
// requests that are no longer needed (e.g. switching continent quickly).
export const fetchContinents = ({ signal }) =>
  client.request({ document: CONTINENTS_QUERY, signal }).then((data) => data.continents);

export const fetchCountries = (continent, { signal }) =>
  client
    .request({ document: COUNTRIES_BY_CONTINENT_QUERY, variables: { continent }, signal })
    .then((data) => data.countries);

export const fetchCountry = (code, { signal }) =>
  client.request({ document: COUNTRY_DETAIL_QUERY, variables: { code }, signal }).then((data) => data.country);
