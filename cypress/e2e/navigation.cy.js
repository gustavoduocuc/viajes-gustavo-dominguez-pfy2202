// TODO: an unknown address shows the not found page with a way back; the browser back and forward buttons follow
// the history; a nested route opens directly.

describe('The Navigation journey', () => {
  it('shows the not found page with a link back to Home', () => {
    cy.visit('/no-existe');

    cy.findByRole('heading', { name: 'Página no encontrada' }).should('be.visible');
    cy.findByRole('link', { name: 'Volver a Inicio' }).click();

    cy.location('pathname').should('eq', '/');
  });

  it('follows the history with the back and forward buttons', () => {
    cy.visit('/');
    cy.findByRole('navigation', { name: 'Secciones' }).findByRole('link', { name: 'Destinos' }).click();
    cy.findByRole('link', { name: /Cusco/ }).click();
    cy.location('pathname').should('eq', '/destinos/cusco');

    cy.go('back');
    cy.location('pathname').should('eq', '/destinos');
    cy.go('back');
    cy.location('pathname').should('eq', '/');
    cy.go('forward');

    cy.location('pathname').should('eq', '/destinos');
  });

  it('opens a nested route directly with its tab selected', () => {
    cy.visit('/destinos/cusco/hoteles');

    cy.findByRole('link', { name: 'Hoteles' }).should('have.attr', 'aria-current', 'page');
    cy.findByRole('heading', { name: 'Casa Andina Koricancha' }).should('be.visible');
  });
});
