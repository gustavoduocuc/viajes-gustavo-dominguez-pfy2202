import { destinationFailWith, destinationsEmpty, destinationsFailWith, neverResponds, offersEmptyFor, offersFailWith, respondsSlowly } from './scenarios';
import { server } from './server';

function queryOffers(operationName, destination) {
  return fetch('/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `query ${operationName}($destination: String!) { x }`,
      variables: { destination },
    }),
  }).then((response) => response.json());
}

describe('The Destination Scenarios', () => {
  it('fails the destinations list with the given status', async () => {
    server.use(destinationsFailWith(503));

    const response = await fetch('/api/destinations');

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ message: 'Error simulado del servidor.' });
  });

  it('fails one destination and leaves the others working', async () => {
    server.use(destinationFailWith('cusco', 404));

    const failed = await fetch('/api/destinations/cusco');
    const working = await fetch('/api/destinations/kioto');

    expect(failed.status).toBe(404);
    expect(working.status).toBe(200);
  });

  it('shows an empty destinations list', async () => {
    server.use(destinationsEmpty());

    const response = await fetch('/api/destinations');

    expect(await response.json()).toEqual([]);
  });

  it('keeps the default not found answer for unknown destinations', async () => {
    const response = await fetch('/api/destinations/no-existe');

    expect(response.status).toBe(404);
  });

  it('keeps the simulated server error of the error-500 destination', async () => {
    const response = await fetch('/api/destinations/error-500');

    expect(response.status).toBe(500);
  });
});

describe('The Offers Scenarios', () => {
  it('has no flights nor hotels for the chosen destination', async () => {
    server.use(...offersEmptyFor('cusco'));

    const flights = await queryOffers('GetFlights', 'cusco');
    const summary = await queryOffers('GetDestinationOffers', 'cusco');

    expect(flights.data.flights).toEqual([]);
    expect(summary.data.destinationOffers.hotels).toEqual([]);
  });

  it('keeps the offers of the other destinations', async () => {
    server.use(...offersEmptyFor('cusco'));

    const flights = await queryOffers('GetFlights', 'kioto');

    expect(flights.data.flights.length).toBeGreaterThan(0);
  });

  it('answers every offers operation with the given graphql error', async () => {
    server.use(...offersFailWith('Fallo de prueba'));

    const hotels = await queryOffers('GetHotels', 'cusco');

    expect(hotels.errors).toEqual([{ message: 'Fallo de prueba' }]);
  });

  it('stays pending until the request is cancelled', async () => {
    server.use(neverResponds('/api/destinations'));
    const controller = new AbortController();

    const pending = fetch('/api/destinations', { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('keeps a graphql operation pending', async () => {
    server.use(neverResponds('GetFlights'));
    const controller = new AbortController();

    const pending = fetch('/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'query GetFlights { x }' }),
      signal: controller.signal,
    });
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('The Slow Scenarios', () => {
  it('answers with the default data after the waiting time', async () => {
    server.use(respondsSlowly('/api/destinations', 20));
    const startedAt = Date.now();

    const response = await fetch('/api/destinations');

    expect(response.status).toBe(200);
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(15);
  });

  it('delays one graphql operation and keeps the default answer', async () => {
    server.use(respondsSlowly('GetFlights', 20));

    const flights = await queryOffers('GetFlights', 'cusco');

    expect(flights.data.flights.length).toBeGreaterThan(0);
  });
});
