const failureKinds = ['destinations', 'graphql'];

// Debe llamarse antes de cy.visit: fija localStorage.mockFail antes de que arranque la app.
Cypress.Commands.add('simulateBackendFailure', (kind) => {
  if (!failureKinds.includes(kind)) {
    throw new Error(`simulateBackendFailure: kind must be one of ${failureKinds.join(', ')}, received "${kind}"`);
  }
  cy.on('window:before:load', (win) => {
    win.localStorage.setItem('mockFail', kind);
  });
});
