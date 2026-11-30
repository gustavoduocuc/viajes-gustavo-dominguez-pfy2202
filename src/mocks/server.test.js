import { handlers } from './handlers';
import { destinationsFailWith } from './scenarios';
import { server } from './server';

describe('The Mock Server', () => {
  it('answers the destinations list with the same handlers as the browser', async () => {
    const response = await fetch('/api/destinations');

    expect(response.status).toBe(200);
    expect(await response.json()).not.toHaveLength(0);
  });

  it('answers a graphql flights query', async () => {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: 'query GetFlights($destination: ID!) { flights(destination: $destination) { id } }', variables: { destination: 'cusco' } }),
    });

    const body = await response.json();

    expect(body.data.flights.length).toBeGreaterThan(0);
  });

  it('uses every handler the browser worker uses', () => {
    expect(server.listHandlers()).toHaveLength(handlers.length);
  });

  it('rejects requests that have no handler', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(fetch('/api/unknown-route')).rejects.toThrow();

    consoleError.mockRestore();
  });

  it('uses a one-off scenario only inside the test that asks for it', async () => {
    server.use(destinationsFailWith(500));

    const response = await fetch('/api/destinations');

    expect(response.status).toBe(500);
  });

  it('answers with the default handlers in the next test', async () => {
    const response = await fetch('/api/destinations');

    expect(response.status).toBe(200);
  });
});
