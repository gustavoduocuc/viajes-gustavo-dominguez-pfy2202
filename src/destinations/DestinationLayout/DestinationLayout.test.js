import { screen, within } from '@testing-library/react';
import { neverResponds } from '../../mocks/scenarios';
import { server } from '../../mocks/server';
import { renderWithProviders } from '../../testing/renderWithProviders';

function expectOneMainHeading() {
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
}

test('an existing destination shows name, country, description and activities', async () => {
  renderWithProviders({ path: '/destinos/kioto' });

  expect(await screen.findByRole('heading', { level: 1, name: 'Kioto' })).toBeInTheDocument();
  expect(screen.getByText('Japón')).toBeInTheDocument();
  expect(screen.getByText(/Antigua capital imperial/)).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Actividades populares' })).toBeInTheDocument();
  expect(screen.getByText('Ceremonia del té')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Volver a Destinos' })).toHaveAttribute('href', '/destinos');
  expectOneMainHeading();
});

test('the detail shows a loading state with a single main heading', () => {
  server.use(neverResponds('/api/destinations/kioto'));
  renderWithProviders({ path: '/destinos/kioto' });

  expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Cargando destino…');
  expectOneMainHeading();
});

test('an unknown destination shows a friendly not found message in the shell', async () => {
  renderWithProviders({ path: '/destinos/no-existe' });

  expect(await screen.findByRole('heading', { level: 1, name: 'Destino no encontrado' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Volver a Destinos' })).toHaveAttribute('href', '/destinos');
  expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expectOneMainHeading();
});

test('a server error shows an alert with a way back', async () => {
  renderWithProviders({ path: '/destinos/error-500' });

  expect(await screen.findByRole('alert')).toHaveTextContent('Error simulado del servidor.');
  expect(screen.getByRole('link', { name: 'Volver a Destinos' })).toBeInTheDocument();
  expectOneMainHeading();
});
