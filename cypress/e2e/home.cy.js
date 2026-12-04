// TODO: the app loads at the root and shows its heading; the featured destinations come from the mock API; the mock service worker is registered.

describe('The Home page', () => {
  it('shows the main heading', () => {
    cy.visit('/');

    cy.findByRole('heading', { level: 1, name: 'Agencia de viajes' }).should('be.visible');
  });

  it('shows the featured destination loaded from the mock API', () => {
    cy.visit('/');

    cy.findByRole('link', { name: /Cusco/ }).should('be.visible');
  });

  it('registers the mock service worker at the root', () => {
    cy.visit('/');
    cy.findByRole('link', { name: /Cusco/ }).should('be.visible');

    cy.window()
      .its('navigator.serviceWorker.controller.scriptURL')
      .should('eq', 'http://localhost:3000/mockServiceWorker.js');
  });
});
