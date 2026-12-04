// TODO: a simulated destinations failure shows the error before the app boots; an unknown kind is rejected.

describe('The backend failure command', () => {
  it('makes the destinations list fail before the app boots', () => {
    cy.simulateBackendFailure('destinations');

    cy.visit('/destinos');

    cy.findByRole('alert').should('contain.text', 'Error simulado del servidor.');
  });

  it('keeps the list working when no failure is simulated', () => {
    cy.visit('/destinos');

    cy.findByText('8 destinos').should('be.visible');
  });

  it('rejects a failure kind it does not know', () => {
    cy.on('fail', (error) => {
      expect(error.message).to.contain('kind must be one of destinations, graphql');
      return false;
    });

    cy.simulateBackendFailure('unknown');
  });
});
