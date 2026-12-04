// TODO: a failing destinations API shows an alert; a failing GraphQL API shows its error with the tabs still visible;
// the detail of a destination that fails shows its own error.

describe('The Backend Errors journey', () => {
  it('shows an error when the destinations list fails', () => {
    cy.simulateBackendFailure('destinations');

    cy.visit('/destinos');

    cy.findByRole('alert').should('contain.text', 'Error simulado del servidor.');
  });

  it('shows the GraphQL error on flights and keeps the destination tabs visible', () => {
    cy.simulateBackendFailure('graphql');

    cy.visit('/destinos/cusco/vuelos');

    cy.findByRole('alert').should('contain.text', 'Error simulado del servidor GraphQL.');
    cy.findByRole('navigation', { name: 'Secciones del destino' }).should('be.visible');
  });

  it('shows the error of a destination detail that fails', () => {
    cy.visit('/destinos/error-500');

    cy.findByRole('alert').should('contain.text', 'Error simulado del servidor.');
    cy.findByRole('link', { name: /Volver a Destinos/ }).should('be.visible');
  });
});
