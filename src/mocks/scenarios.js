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

// Una ruta REST ("/api/...") o una operación GraphQL ("GetFlights") que nunca responde.
export function neverResponds(pathOrOperation) {
  if (pathOrOperation.startsWith('/')) {
    return http.get(pathOrOperation, () => delay('infinite'));
  }
  return graphql.query(pathOrOperation, () => delay('infinite'));
}

// Espera y luego deja que responda el handler por defecto (para ver el estado de carga y después los datos).
export function respondsSlowly(pathOrOperation, milliseconds) {
  const wait = async () => {
    await delay(milliseconds);
  };
  if (pathOrOperation.startsWith('/')) {
    return http.get(pathOrOperation, wait);
  }
  return graphql.query(pathOrOperation, wait);
}
