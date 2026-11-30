import { delay, graphql, http, HttpResponse } from 'msw';

// Fábricas de handlers para escenarios puntuales: se usan con server.use(...) en cada prueba.

const offersOperations = ['GetFlights', 'GetHotels', 'GetDestinationOffers'];
const emptyOffersData = {
  GetFlights: { flights: [] },
  GetHotels: { hotels: [] },
  GetDestinationOffers: { destinationOffers: { __typename: 'DestinationOffers', flights: [], hotels: [] } },
};

function failureBody(status) {
  const message = status === 404 ? 'El destino no existe.' : 'Error simulado del servidor.';
  return { message };
}

export function destinationsFailWith(status) {
  return http.get('/api/destinations', () => HttpResponse.json(failureBody(status), { status }));
}

export function destinationFailWith(slug, status) {
  return http.get('/api/destinations/:slug', (info) => {
    if (info.params.slug !== slug) {
      return undefined;
    }
    return HttpResponse.json(failureBody(status), { status });
  });
}

export function destinationsEmpty() {
  return http.get('/api/destinations', () => HttpResponse.json([]));
}

// Devuelve un arreglo: usar server.use(...offersEmptyFor(slug)).
export function offersEmptyFor(slug) {
  return offersOperations.map((operation) =>
    graphql.query(operation, (info) => {
      if (info.variables.destination !== slug) {
        return undefined;
      }
      return HttpResponse.json({ data: emptyOffersData[operation] });
    })
  );
}

// Devuelve un arreglo: usar server.use(...offersFailWith(message)).
export function offersFailWith(message) {
  return offersOperations.map((operation) =>
    graphql.query(operation, () => HttpResponse.json({ errors: [{ message }] }))
  );
}

// pathOrOperation: una ruta REST ("/api/...") o una operación GraphQL ("GetFlights").
function handlerFor(pathOrOperation, resolver) {
  if (pathOrOperation.startsWith('/')) {
    return http.get(pathOrOperation, resolver);
  }
  return graphql.query(pathOrOperation, resolver);
}

// Nunca responde: sirve para ver el estado de carga o la cancelación.
export function neverResponds(pathOrOperation) {
  return handlerFor(pathOrOperation, () => delay('infinite'));
}

// Espera y luego deja que responda el handler por defecto (carga primero, datos después).
export function respondsSlowly(pathOrOperation, milliseconds) {
  return handlerFor(pathOrOperation, async () => {
    await delay(milliseconds);
  });
}
