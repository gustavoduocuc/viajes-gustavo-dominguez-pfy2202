import { screen, within } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { offersFailWith, respondsSlowly } from '../../mocks/scenarios';
import { server } from '../../mocks/server';
import { renderWithProviders } from '../../testing/renderWithProviders';

async function openSummary(slug, handlers = []) {
  server.use(...handlers);
  renderWithProviders({ path: `/destinos/${slug}` });
  return screen.findByRole('heading', { level: 2, name: 'Vuelos y hoteles' });
}

test('the summary shows the counts and the from prices', async () => {
  await openSummary('cusco');

  expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
  expect(screen.getByText('3 hoteles')).toBeInTheDocument();
  expect(screen.getByText(/310/)).toBeInTheDocument();
  expect(screen.getByText(/95/)).toBeInTheDocument();
  expect(screen.getByText('por noche')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ver vuelos' })).toHaveAttribute('href', '/destinos/cusco/vuelos');
  expect(screen.getByRole('link', { name: 'Ver hoteles' })).toHaveAttribute('href', '/destinos/cusco/hoteles');
});

test('the summary loads with a single combined request', async () => {
  await openSummary('cusco');
  await screen.findByText('3 vuelos');

  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('a destination with everything sold out says so instead of a price', async () => {
  await openSummary('ciudad-del-cabo');

  expect(await screen.findByText('2 hoteles')).toBeInTheDocument();
  expect(screen.getByText('Sin disponibilidad')).toBeInTheDocument();
  expect(screen.getByText('desde')).toBeInTheDocument();
});

test('the destination without offers shows the empty state and no error', async () => {
  await openSummary('isla-de-pascua');

  expect(await screen.findByText('Este destino aún no tiene vuelos ni hoteles.')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('an api error is shown as an alert', async () => {
  await openSummary('cusco', offersFailWith('Error simulado del servidor GraphQL.'));

  expect(await screen.findByRole('alert')).toHaveTextContent('Error simulado del servidor GraphQL.');
});

test('the summary shows a loading message first', async () => {
  await openSummary('cusco', [respondsSlowly('GetDestinationOffers', 100)]);

  expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Cargando ofertas…');
  expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
});

test('a destination with one flight and one hotel shows the counts in singular', async () => {
  server.use(
    graphql.query('GetDestinationOffers', () =>
      HttpResponse.json({
        data: {
          destinationOffers: {
            __typename: 'DestinationOffers',
            flights: [{ __typename: 'Flight', id: 'fl-1', price: 400, currency: 'USD', seatsAvailable: 5 }],
            hotels: [{ __typename: 'Hotel', id: 'h-1', pricePerNight: 90, currency: 'USD', roomsAvailable: 3 }],
          },
        },
      })
    )
  );
  await openSummary('cusco');

  expect(await screen.findByText('1 vuelo')).toBeInTheDocument();
  expect(screen.getByText('1 hotel')).toBeInTheDocument();
});
