# Agencia de viajes

Agencia de viajes en línea para descubrir destinos, comparar vuelos y hoteles y armar tu próximo viaje con el costo estimado a la vista.

Es una demo sin servidor propio: los destinos, vuelos, hoteles y precios son datos de ejemplo que sirven unas APIs simuladas (REST y GraphQL) dentro del propio navegador, tanto en local como en el sitio publicado.

**Sitio publicado:** https://gustavoduocuc.github.io/viajes-gustavo-dominguez-pfy2202

## Funcionalidades

- **Inicio** con una selección de destinos destacados.
- **Destinos**: 8 destinos que puedes filtrar por región y país, y una ficha de cada uno con su descripción y las actividades más populares.
- **Vuelos y hoteles** por destino, con precios, fechas y disponibilidad. Puedes filtrar los vuelos por fecha de salida y los hoteles por disponibilidad.
- **Mi viaje**: elige un vuelo y un hotel (lo agotado no se puede elegir) y revisa las noches y el total estimado (vuelo + noches × precio por noche, para 1 pasajero y 1 habitación). Puedes cambiar o quitar cada parte, o vaciarlo todo. Si eliges algo de otro destino, el viaje anterior se reemplaza y te avisamos.
- Tu viaje se guarda en el navegador (`localStorage`, clave `viajes.trip`), así que sigue ahí si refrescas o vuelves más tarde.
- Pantallas pensadas para todo tipo de situaciones: cargando, sin resultados, con error o página no encontrada. Diseño adaptable a móvil, tablet y escritorio, con navegación por teclado y lectores de pantalla.

## Stack

- React 19 y React Router 7 (modo datos)
- Tailwind CSS 3
- API REST mock con MSW (destinos)
- API GraphQL mock con MSW y Apollo Client 4 (vuelos y hoteles)
- Jest, React Testing Library y MSW para las pruebas

## Instalación y ejecución

Necesitas Node 22 (ver `.nvmrc`).

```bash
npm install
npm start                    # desarrollo en http://localhost:3000
npm test -- --watchAll=false # ejecuta las pruebas
npm run test:coverage        # pruebas con informe de cobertura
npm run build                # compilación de producción en build/
```

Las APIs simuladas están activas por defecto, también en producción. Si quieres desactivarlas al compilar,
define `REACT_APP_USE_MOCKS=false` (ver `.env.example`).

## Antes de empezar: navegador y problemas conocidos

- Las APIs simuladas funcionan con un *service worker*, así que el navegador tiene que permitirlos. **No uses una ventana privada de Firefox**: ahí están deshabilitados y la app mostrará un error de conexión en lugar de datos. Tampoco funcionará si bloqueas los datos de los sitios.
- En el sitio publicado, abrir o refrescar una ruta profunda (por ejemplo `/mi-viaje`) muestra un 404 en la consola del navegador: lo emite GitHub Pages antes de servir `404.html`, que es el que carga la aplicación. Navegando dentro de la app no ocurre.
- Si Mi viaje aparece con datos de una visita anterior, usa «Vaciar viaje»: el viaje se guarda en tu navegador.

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio con destinos destacados |
| `/destinos` | Listado de destinos con filtro |
| `/destinos/:slug` | Detalle del destino y resumen de ofertas |
| `/destinos/:slug/vuelos` | Vuelos del destino |
| `/destinos/:slug/hoteles` | Hoteles del destino |
| `/mi-viaje` | Viaje elegido, noches y total estimado |
| `*` | Página no encontrada (conserva el menú) |

## API REST (destinos)

| Método y ruta | Respuesta |
|---|---|
| `GET /api/destinations` | `200` con la lista resumida de destinos |
| `GET /api/destinations/:slug` | `200` con el destino completo, o `404` `{ "message": "El destino «x» no existe." }` |

Un destino tiene `id`, `slug`, `name`, `country`, `region`, `description` y `popularActivities`.

## API GraphQL (vuelos y hoteles)

Endpoint `POST /graphql`, consumido con Apollo Client. Consultas:

| Consulta | Variables | Devuelve |
|---|---|---|
| `flights` (`GetFlights`) | `destination: String!`, `date: String` | Vuelos del destino, opcionalmente desde una fecha |
| `hotels` (`GetHotels`) | `destination: String!`, `onlyAvailable: Boolean` | Hoteles del destino, opcionalmente solo con habitaciones |
| `destinationOffers` (`GetDestinationOffers`) | `destination: String!` | Vuelos y hoteles juntos, solo con los campos del resumen |

Ejemplo de petición:

```graphql
query GetFlights($destination: String!, $date: String) {
  flights(destination: $destination, date: $date) {
    id airline origin departureDate returnDate price currency seatsAvailable
  }
}
```

Variables: `{ "destination": "cusco", "date": "2027-04-01" }`

Respuesta:

```json
{
  "data": {
    "flights": [
      {
        "__typename": "Flight",
        "id": "fl-cusco-02",
        "airline": "Sky Airline",
        "origin": "Lima",
        "departureDate": "2027-04-02",
        "returnDate": "2027-04-09",
        "price": 310,
        "currency": "USD",
        "seatsAvailable": 3
      },
      {
        "__typename": "Flight",
        "id": "fl-cusco-03",
        "airline": "JetSMART",
        "origin": "Buenos Aires",
        "departureDate": "2027-05-15",
        "returnDate": "2027-05-22",
        "price": 385,
        "currency": "USD",
        "seatsAvailable": 0
      }
    ]
  }
}
```

Un destino desconocido responde HTTP 200 con `{ "errors": [{ "message": "El destino «x» no existe." }] }`.

## REST vs GraphQL

| Aspecto | REST (destinos) | GraphQL (vuelos y hoteles) |
|---|---|---|
| Endpoint | `GET /api/destinations`, `GET /api/destinations/:slug` | `POST /graphql` (`GetFlights`, `GetHotels`, `GetDestinationOffers`) |
| Qué pide el cliente | La respuesta completa del recurso | Solo los campos que declara la consulta |
| Varias listas | Una petición por recurso | `destinationOffers` trae vuelos y hoteles en una sola |
| Filtros | Se resuelven en el cliente | Variables de la consulta (`date`, `onlyAvailable`) |
| Errores | Código HTTP (404, 500) y `{ message }` | HTTP 200 con `errors: [{ message }]` |
| Cliente | `fetch` y un hook con `useState` y `useEffect` | Apollo Client y `useQuery` (`loading`, `error`, `data`) |
| Caché | Ninguna | Caché en memoria por operación y variables |
| Mock | MSW `http.get` | MSW `graphql.query` |

## Errores simulados

Para probar cómo reacciona la app cuando algo falla, en desarrollo (`npm start`) puedes provocar errores:

- Detalle de destino (REST): abre `/destinos/error-500`.
- Lista de destinos (REST): en la consola del navegador ejecuta `localStorage.mockFail = 'destinations'` y recarga.
- Vuelos y hoteles (GraphQL): `localStorage.mockFail = 'graphql'` y recarga una sección de un destino (por ejemplo `/destinos/cusco/vuelos`).

`mockFail` admite un valor a la vez; quítalo con `localStorage.removeItem('mockFail')`.
En el sitio publicado estos mecanismos están desactivados: `/destinos/error-500` se trata como un destino que no existe.

## Pruebas

La app se prueba en dos niveles: pruebas unitarias y de componentes con Jest, React Testing Library y MSW, y pruebas E2E con Cypress. El detalle y las capturas están en [docs/testing-evidence.md](docs/testing-evidence.md).

### Pruebas unitarias

Las pruebas usan **Jest**, **React Testing Library** y **MSW**. Cada prueba vive junto al archivo que prueba (`Componente.test.js`) y las consultas son por rol, texto o etiqueta, como las usaría una persona.

Hoy son 57 suites con 300 pruebas, con una cobertura de 100 % en sentencias, funciones y líneas (umbral exigido: 90 %).

```bash
npm test                     # modo interactivo (vuelve a correr al guardar)
npm test -- --watchAll=false # una sola pasada
npm run test:coverage        # una pasada con informe de cobertura (suite completa)
```

La cobertura solo es válida con la suite completa: si ejecutas un archivo suelto con `--coverage`, el umbral va a fallar porque el resto no se mide.

#### Cómo se simula el backend

Ninguna prueba reemplaza `fetch` ni mockea módulos propios: **la red se simula solo con MSW**, con los mismos handlers que usa la app en el navegador (`src/mocks/handlers.js`).

- **Handlers compartidos:** `src/mocks/server.js` levanta un servidor MSW con esos handlers antes de las pruebas, lo reinicia después de cada una y falla si algo pide una URL que no tiene handler. Responde tanto la API REST de destinos como las consultas GraphQL de vuelos y hoteles (el cliente de Apollo es el real, apuntando a `/graphql`).
- **Escenarios por prueba:** cuando una prueba necesita un caso distinto (error, lista vacía, carga lenta), lo declara con `server.use(...)` y solo vale para esa prueba. En `src/mocks/scenarios.js` hay fábricas listas, por ejemplo:

```js
server.use(destinationsFailWith(500));      // la lista de destinos responde 500
server.use(...offersEmptyFor('cusco'));     // Cusco sin vuelos ni hoteles
server.use(neverResponds('GetFlights'));    // la consulta de vuelos queda cargando
```

- **Sin esperas:** en las pruebas los retardos de los handlers son 0, así que la suite corre en unos 6 segundos.
- **Render:** `renderWithProviders` (en `src/testing/`) monta la app en la ruta que indiques, con un cliente de Apollo nuevo en cada prueba para que no compartan caché.

#### Cobertura

Resultado de `npm run test:coverage` sobre el código de la app (se excluyen solo el arranque del navegador, los ayudantes de prueba y el servidor de pruebas):

| | Stmts | Branch | Funcs | Lines |
|---|---|---|---|---|
| Cobertura actual | 100 % | 99,02 % | 100 % | 100 % |
| Umbral exigido | 90 % | 85 % | 90 % | 90 % |

Si la cobertura baja de ese umbral, el comando falla y también el despliegue, que corre las pruebas antes de compilar. La captura del informe está en [docs/screenshots/cobertura-tabla.jpg](docs/screenshots/cobertura-tabla.jpg) y el detalle, en [docs/testing-evidence.md](docs/testing-evidence.md).

#### Cómo se escribieron

El código nuevo y las correcciones se hicieron con TDD: se anotan los casos de simple a complejo, se escribe una prueba que falla, se hace lo mínimo para que pase, se limpia y se revisa qué sigue, con un commit por cada prueba en verde. Se avanza de adentro hacia afuera: funciones puras, luego hooks y providers, luego componentes y por último páginas y rutas. Los nombres de las pruebas describen reglas del negocio («shows», «filters», «keeps») y cada una sigue el orden preparar, actuar y comprobar. Nunca se borra ni se debilita una prueba para que algo pase: si falla, se corrige el código.

### Pruebas E2E (Cypress)

Los recorridos principales se prueban de punta a punta con [Cypress](https://www.cypress.io/) sobre la app real, en un navegador y con el mismo MSW del navegador que usa el sitio. Son 8 archivos con 28 casos que simulan acciones de una persona: navegar, filtrar, elegir, recargar, vaciar y volver atrás.

```bash
npm run test:e2e   # levanta la app en la raíz, corre todo en headless y la apaga
npm run cy:open    # modo interactivo (con la app corriendo: npm run start:e2e)
```

| Archivo | Recorrido |
|---|---|
| `explore-destinations` | Inicio → Destinos, filtros por región y país, y limpiar filtros |
| `destination-offers` | Detalle de Cusco, vuelos con filtro por fecha y hoteles «solo disponibles» |
| `plan-trip` | Elegir vuelo y hotel, contador, «Mi viaje» (7 noches, 1085 US$), recargar y vaciar |
| `sold-out-and-empty` | Ofertas agotadas con «Elegir» deshabilitado y destino sin ofertas |
| `backend-errors` | Fallo de la lista de destinos, de GraphQL y del detalle |
| `navigation` | Página no encontrada, atrás y adelante, y ruta anidada directa |
| `home` | La Home carga, muestra destinos de la API simulada y registra el service worker |
| `backend-failure-command` | El comando que simula fallos (`cy.simulateBackendFailure`) |

**Cómo se simulan los errores.** El backend es siempre el MSW del navegador; las pruebas no reemplazan respuestas. Para provocar un fallo, `cy.simulateBackendFailure('destinations')` o `('graphql')` fija `localStorage.mockFail` antes de que arranque la app (ver «Errores simulados»), y `/destinos/error-500` abre un detalle que falla. Por eso `test:e2e` usa el servidor de desarrollo, donde esos mecanismos están activos.

Cada prueba es independiente y no usa esperas fijas. El workflow «Pruebas E2E» las corre en cada pull request y en `main`, y no condiciona la publicación del sitio.

### Calidad de código

```bash
npm run lint   # ESLint sobre src/ y cypress/, sin permitir ningún warning
```

## Estructura de carpetas

```
src/
  api/          cliente HTTP y funciones de la API REST
  data/         datos semilla (destinos, vuelos, hoteles)
  destinations/ listado y detalle de destinos
  graphql/      cliente Apollo y consultas
  home/         página de inicio
  mocks/        API mock (MSW): handlers, respuestas y consultas
  offers/       vuelos, hoteles, filtros y tarjetas de oferta
  routing/      tabla de rutas y base del router
  shell/        estructura de la app y menú de secciones
  trip/         estado de Mi viaje, cálculos, almacenamiento y pantalla
  ui/           componentes base (botón, tarjeta, campos, estados)
cypress/
  e2e/          pruebas E2E (*.cy.js), una por recorrido
  support/      comandos de Testing Library y simulateBackendFailure
public/         HTML base, worker de la API mock
scripts/        copia index.html a 404.html tras el build
docs/           evidencia de pruebas y capturas
```

## Navegadores probados

| Navegador | Resultado |
|---|---|
| Chrome (Chromium 153) escritorio | Verificado |
| Safari 27.2 escritorio y ventana estrecha | Verificado en el sitio publicado |
| Safari 27.2 en vista móvil (modo adaptable) | Verificado en el sitio publicado |
| Firefox 160 escritorio y ventana estrecha | Verificado en el sitio publicado |
| Firefox 160 en vista móvil (modo adaptable) | Verificado en el sitio publicado |
| Chrome en móvil (Pixel 7), Safari en móvil (iPhone 13), tablet (iPad Mini) | Verificado |

El detalle de cada prueba está en [docs/testing-evidence.md](docs/testing-evidence.md).

## Capturas

| Destinos | Mi viaje |
|---|---|
| ![Destinos](docs/screenshots/chromium-desktop-destinos.jpg) | ![Mi viaje](docs/screenshots/chromium-desktop-mi-viaje.jpg) |
| ![Destinos en móvil](docs/screenshots/mobile-webkit-destinos.jpg) | ![Mi viaje en móvil](docs/screenshots/mobile-webkit-mi-viaje.jpg) |
| ![Destinos publicado](docs/screenshots/publicado-destinos.jpg) | ![Mi viaje publicado](docs/screenshots/publicado-mi-viaje.jpg) |

La última fila es el sitio publicado. Hay más capturas, también de Firefox y Safari, en `docs/screenshots/`.

## Publicación

https://gustavoduocuc.github.io/viajes-gustavo-dominguez-pfy2202

El sitio se publica con GitHub Actions al fusionar en `main` (rama `gh-pages`). Se compila con
`PUBLIC_URL=/viajes-gustavo-dominguez-pfy2202`, el router usa esa base y `404.html` es una copia de `index.html`
para que las rutas profundas abran la aplicación (GitHub Pages las responde con 404 pero las muestra bien).
