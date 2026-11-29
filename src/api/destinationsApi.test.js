import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { destinationsFailWith, neverResponds } from '../mocks/scenarios';
import { ApiError } from './ApiError';
import { fetchDestination, fetchDestinations } from './destinationsApi';

test('the list is requested from its endpoint with the signal', async () => {
  let requestedUrl;
  server.use(
    http.get('/api/destinations', (info) => {
      requestedUrl = new URL(info.request.url).pathname;
      return HttpResponse.json([{ slug: 'cusco' }]);
    })
  );

  await expect(fetchDestinations()).resolves.toEqual([{ slug: 'cusco' }]);
  expect(requestedUrl).toBe('/api/destinations');

  server.use(neverResponds('/api/destinations'));
  const controller = new AbortController();
  const pending = fetchDestinations({ signal: controller.signal });
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
});

test('the detail encodes the slug in the path', async () => {
  server.use(http.get('/api/destinations/:slug', (info) => HttpResponse.json({ slug: info.params.slug })));

  await expect(fetchDestination('a b')).resolves.toEqual({ slug: 'a b' });
});

test('a 404 becomes an ApiError with message and status', async () => {
  const failure = await fetchDestination('x').catch((error) => error);

  expect(failure).toBeInstanceOf(ApiError);
  expect(failure).toMatchObject({ status: 404, message: 'El destino «x» no existe.' });
});

test('a 500 becomes an ApiError with its status', async () => {
  server.use(destinationsFailWith(500));

  const failure = await fetchDestinations().catch((error) => error);

  expect(failure).toBeInstanceOf(ApiError);
  expect(failure.status).toBe(500);
});
