// TODO: the app loads at the root and shows its heading; the featured destinations come from the mock API; the mock service worker is registered.

describe('The Home page', () => {
  it('shows the main heading', () => {
    cy.visit('/');

    cy.findByRole('heading', { level: 1, name: 'Agencia de viajes' }).should('be.visible');
  });

  it('shows the featured destinations loaded from the mock API', () => {
    cy.visit('/');

    cy.findAllByRole('heading', { level: 3 }).should('have.length', 3);
  });

  it('registers the mock service worker at the root', () => {
    cy.visit('/');
    cy.findAllByRole('heading', { level: 3 }).should('have.length', 3);

    cy.window()
      .then((win) => win.navigator.serviceWorker.getRegistration())
      .then((registration) => {
        expect(registration.active.scriptURL).to.eq('http://localhost:3000/mockServiceWorker.js');
      });
  });
});
