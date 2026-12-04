// TODO: a sold out flight and a sold out hotel say "Agotado" with a disabled "Elegir";
// a destination without offers shows the empty state instead of an error.

describe('The Sold Out and Empty Offers journey', () => {
  it('disables choosing a sold out flight', () => {
    cy.visit('/destinos/cusco/vuelos');

    cy.findByRole('heading', { name: 'JetSMART' })
      .closest('article')
      .within(() => {
        cy.findByText('Agotado').should('be.visible');
        cy.findByRole('button', { name: 'Elegir vuelo JetSMART' }).should('be.disabled');
      });
  });

  it('disables choosing a sold out hotel', () => {
    cy.visit('/destinos/cusco/hoteles');

    cy.findByRole('heading', { name: 'Hostal Inti Wasi' })
      .closest('article')
      .within(() => {
        cy.findByText('Agotado').should('be.visible');
        cy.findByRole('button', { name: 'Elegir hotel Hostal Inti Wasi' }).should('be.disabled');
      });
  });

  it('shows an empty state for a destination without flights', () => {
    cy.visit('/destinos/isla-de-pascua/vuelos');

    cy.findByText('Este destino aún no tiene vuelos.').should('be.visible');
    cy.findByRole('alert').should('not.exist');
  });

  it('shows an empty state for a destination without hotels', () => {
    cy.visit('/destinos/isla-de-pascua/hoteles');

    cy.findByText('Este destino aún no tiene hoteles.').should('be.visible');
    cy.findByRole('alert').should('not.exist');
  });
});
