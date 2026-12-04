// TODO: from Home the menu leads to the 8 destinations loaded from the REST mock;
// filtering by region and by country reduces the cards; clearing an empty result restores them all.

function destinationCards() {
  return cy.findByRole('main').findAllByRole('link');
}

describe('The Explore Destinations journey', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.findByRole('navigation', { name: 'Secciones' }).findByRole('link', { name: 'Destinos' }).click();
  });

  it('lists every destination loaded from the API', () => {
    cy.location('pathname').should('eq', '/destinos');

    cy.findByText('8 destinos').should('be.visible');
    destinationCards().should('have.length', 8);
  });

  it('reduces the cards when filtering by region', () => {
    cy.findByText('8 destinos').should('be.visible');

    cy.findByLabelText('Región').select('Europa');

    cy.findByText('2 destinos').should('be.visible');
    destinationCards().should('have.length', 2);
    cy.findByRole('heading', { name: 'Roma' }).should('be.visible');
    cy.findByRole('heading', { name: 'Barcelona' }).should('be.visible');
  });

  it('reduces the cards when filtering by country', () => {
    cy.findByText('8 destinos').should('be.visible');

    cy.findByLabelText('País').select('Perú');

    cy.findByText('1 destino').should('be.visible');
    cy.findByRole('heading', { name: 'Cusco' }).should('be.visible');
  });

  it('restores every destination after clearing the filters', () => {
    cy.findByText('8 destinos').should('be.visible');
    cy.findByLabelText('Región').select('Europa');
    cy.findByLabelText('País').select('Perú');
    cy.findByText('No hay destinos para esta combinación de filtros.').should('be.visible');

    cy.findByRole('button', { name: 'Limpiar filtros' }).click();

    cy.findByText('8 destinos').should('be.visible');
    destinationCards().should('have.length', 8);
  });
});
