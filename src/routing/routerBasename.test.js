import { screen } from '@testing-library/react';
import { renderWithProviders } from '../testing/renderWithProviders';
import { storeTrip } from '../testing/tripFixtures';
import { getRouterBasename } from './routerBasename';

const publishedBase = '/viajes-gustavo-dominguez-pfy2202';

test('an empty public url keeps the app at the root', () => {
  expect(getRouterBasename('')).toBe('/');
  expect(getRouterBasename(undefined)).toBe('/');
});

test('a public url becomes the router base without a trailing slash', () => {
  expect(getRouterBasename(publishedBase)).toBe(publishedBase);
  expect(getRouterBasename(`${publishedBase}/`)).toBe(publishedBase);
});

function renderPublished(path) {
  renderWithProviders({ path, basename: publishedBase });
}

test('the root address under the base opens home', async () => {
  renderPublished('/');

  expect(
    await screen.findByRole('heading', { level: 1, name: 'Agencia de viajes' })
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
    'aria-current',
    'page'
  );
});

test('an unknown address under the base shows the app notice', async () => {
  renderPublished('/no-existe');

  expect(
    await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Volver a Inicio' })).toHaveAttribute(
    'href',
    publishedBase
  );
});

test('a deep link under the base opens that destination', async () => {
  renderPublished('/destinos/kioto');

  expect(await screen.findByRole('heading', { level: 1, name: 'Kioto' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Destinos' })).toHaveAttribute('href', `${publishedBase}/destinos`);
});

test('a nested section under the base opens directly', async () => {
  renderPublished('/destinos/cusco/hoteles');

  expect(await screen.findByText('3 hoteles')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Hoteles' })).toHaveAttribute(
    'href',
    `${publishedBase}/destinos/cusco/hoteles`
  );
});

test('the trip screen opens directly under the base keeping the stored trip', async () => {
  storeTrip('cusco', { flightId: 'fl-cusco-01' });
  renderPublished('/mi-viaje');

  expect(await screen.findByRole('heading', { level: 1, name: 'Mi viaje' })).toBeInTheDocument();
  expect(screen.getByText('LATAM')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Cambiar vuelo' })).toHaveAttribute(
    'href',
    `${publishedBase}/destinos/cusco/vuelos`
  );
});

test('the flights section under the base opens directly with its tab marked', async () => {
  renderPublished('/destinos/cusco/vuelos');

  expect(await screen.findByText('3 vuelos')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Vuelos' })).toHaveAttribute('aria-current', 'page');
});
