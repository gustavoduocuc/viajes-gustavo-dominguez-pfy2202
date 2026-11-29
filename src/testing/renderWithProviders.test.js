import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { screen } from '@testing-library/react';
import { renderWithProviders } from './renderWithProviders';

function FlightCount() {
  const result = useQuery(
    gql`
      query GetFlights($destination: String!) {
        flights(destination: $destination) {
          id
        }
      }
    `,
    { variables: { destination: 'cusco' } }
  );
  return <p>{result.loading ? 'loading' : `${result.data.flights.length} vuelos`}</p>;
}

describe('The renderWithProviders helper', () => {
  it('opens the app at the given path', async () => {
    renderWithProviders({ path: '/destinos/kioto' });

    expect(await screen.findByRole('heading', { level: 1, name: 'Kioto' })).toBeInTheDocument();
  });

  it('opens the home page when no path is given', async () => {
    renderWithProviders();

    expect(await screen.findByRole('heading', { level: 1, name: 'Agencia de viajes' })).toBeInTheDocument();
  });

  it('shows the flights answered by the server', async () => {
    renderWithProviders({ path: '/destinos/cusco/vuelos' });

    expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
  });

  it('starts every render with an empty cache', async () => {
    const { client: firstClient, unmount } = renderWithProviders({ ui: <FlightCount /> });
    await screen.findByText('3 vuelos');
    unmount();

    const { client: secondClient } = renderWithProviders({ ui: <FlightCount /> });

    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(secondClient.cache.extract()).not.toEqual(firstClient.cache.extract());
    expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
  });

  it('renders a single component with a real graphql client', async () => {
    renderWithProviders({ ui: <FlightCount /> });

    expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
  });

  it('keeps the app under a base path when one is given', async () => {
    renderWithProviders({ path: '/destinos/kioto', basename: '/viajes' });

    expect(await screen.findByRole('link', { name: 'Destinos' })).toHaveAttribute('href', '/viajes/destinos');
  });
});
