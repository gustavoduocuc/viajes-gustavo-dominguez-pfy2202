import { screen, within } from '@testing-library/react';
import { destinationsEmpty, destinationsFailWith, neverResponds } from '../../mocks/scenarios';
import { server } from '../../mocks/server';
import { renderWithProviders } from '../../testing/renderWithProviders';

test('home shows three featured destinations and the explore link', async () => {
  renderWithProviders({ path: '/' });

  expect(screen.getByRole('heading', { level: 1, name: 'Agencia de viajes' })).toBeInTheDocument();
  const featured = await screen.findByRole('heading', { level: 3, name: 'Cusco' });
  expect(featured).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
  expect(screen.getByRole('link', { name: 'Cusco' })).toHaveAttribute('href', '/destinos/cusco');
  expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos');
});

test('home shows a loading message while waiting', () => {
  server.use(neverResponds('/api/destinations'));
  renderWithProviders({ path: '/' });

  expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Cargando destinos destacados…');
});

test('home keeps its title and link when the api fails', async () => {
  server.use(destinationsFailWith(500));
  renderWithProviders({ path: '/' });

  expect(await screen.findByRole('alert')).toHaveTextContent('Error simulado del servidor.');
  expect(screen.getByRole('heading', { level: 1, name: 'Agencia de viajes' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Explorar destinos' })).toBeInTheDocument();
});

test('home tells there are no featured destinations when the list is empty', async () => {
  server.use(destinationsEmpty());
  renderWithProviders({ path: '/' });

  const main = screen.getByRole('main');
  expect(await within(main).findByText('Aún no hay destinos destacados.')).toBeInTheDocument();
});
