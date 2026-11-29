import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { screen } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { offersFailWith } from '../mocks/scenarios';
import { server } from '../mocks/server';
import { getFlights } from '../graphql/queries';
import { renderWithProviders } from './renderWithProviders';

function FlightCount(props) {
  const result = useQuery(getFlights, { variables: props.variables });
  if (result.loading) {
    return <p>loading</p>;
  }
  if (result.error) {
    return <p role="alert">{result.error.message}</p>;
  }
  return <p>{result.data.flights.length} vuelos</p>;
}

test('the flights handler answers the query with the same variables', async () => {
  renderWithProviders({ ui: <FlightCount variables={{ destination: 'cusco' }} /> });

  expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
});

test('an error scenario reaches the component as an error message', async () => {
  server.use(...offersFailWith('Fallo de prueba'));

  renderWithProviders({ ui: <FlightCount variables={{ destination: 'cusco' }} /> });

  expect(await screen.findByRole('alert')).toHaveTextContent('Fallo de prueba');
});

test('the handlers receive the variables of every offers operation', async () => {
  const received = {};
  const record = (name) => (info) => {
    received[name] = info.variables;
    return undefined;
  };
  server.use(
    graphql.query('GetHotels', record('hotels')),
    graphql.query('GetDestinationOffers', record('offers'))
  );
  const hotelsQuery = gql`query GetHotels($destination: String!, $onlyAvailable: Boolean) { hotels(destination: $destination, onlyAvailable: $onlyAvailable) { id } }`;
  const offersQuery = gql`query GetDestinationOffers($destination: String!) { destinationOffers(destination: $destination) { flights { id } } }`;

  const { client } = renderWithProviders({ ui: <p>sin contenido</p> });
  await client.query({ query: hotelsQuery, variables: { destination: 'roma', onlyAvailable: true } });
  await client.query({ query: hotelsQuery, variables: { destination: 'roma' }, fetchPolicy: 'network-only' });
  await client.query({ query: offersQuery, variables: { destination: 'kioto' } });

  expect(received.hotels).toEqual({ destination: 'roma' });
  expect(received.offers).toEqual({ destination: 'kioto' });
});
