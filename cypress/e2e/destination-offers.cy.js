// TODO: opening Cusco shows its country and activities; the Flights tab lists price, dates and availability and
// a departure date filter changes the list; the Hotels tab hides sold out hotels with "Solo disponibles".

describe('The Destination Offers journey', () => {
  beforeEach(() => {
    cy.visit('/destinos');
    cy.findByRole('link', { name: /Cusco/ }).click();
  });

  it('shows the country and the popular activities of the destination', () => {
    cy.location('pathname').should('eq', '/destinos/cusco');

    cy.findByText('Perú').should('be.visible');
    cy.findByText('Caminata a Machu Picchu').should('be.visible');
  });

  it('shows price, dates and availability on each flight', () => {
    cy.findByRole('navigation', { name: 'Secciones del destino' }).findByRole('link', { name: 'Vuelos' }).click();

    cy.location('pathname').should('eq', '/destinos/cusco/vuelos');
    cy.findAllByRole('heading', { level: 3 }).should('have.length', 3);
    cy.findByRole('heading', { name: 'LATAM' })
      .closest('article')
      .within(() => {
        cy.contains(/420\s*US\$/).should('be.visible');
        cy.contains('10 mar 2027').should('be.visible');
        cy.contains('17 mar 2027').should('be.visible');
        cy.contains('12 asientos disponibles').should('be.visible');
      });
  });

  it('changes the flights list when filtering by departure date', () => {
    cy.findByRole('navigation', { name: 'Secciones del destino' }).findByRole('link', { name: 'Vuelos' }).click();
    cy.findAllByRole('heading', { level: 3 }).should('have.length', 3);

    cy.findByLabelText('Salida desde').type('2027-04-02');

    cy.findAllByRole('heading', { level: 3 }).should('have.length', 2);
    cy.findByRole('heading', { name: 'LATAM' }).should('not.exist');
  });

  it('hides sold out hotels when only available ones are requested', () => {
    cy.findByRole('navigation', { name: 'Secciones del destino' }).findByRole('link', { name: 'Hoteles' }).click();
    cy.findAllByRole('heading', { level: 3 }).should('have.length', 3);
    cy.findByText('Agotado').should('be.visible');

    cy.findByLabelText('Solo disponibles').check();

    cy.findAllByRole('heading', { level: 3 }).should('have.length', 2);
    cy.findByText('Agotado').should('not.exist');
  });
});
