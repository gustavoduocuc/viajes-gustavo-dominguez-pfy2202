// TODO: choosing a flight and a hotel updates the menu counter; "Mi viaje" shows both, the nights and the total;
// reloading keeps the trip; "Vaciar viaje" shows the empty state.

function chooseFlightAndHotel() {
  cy.visit('/destinos/cusco/vuelos');
  cy.findByRole('button', { name: 'Elegir vuelo LATAM' }).click();
  cy.findByRole('link', { name: 'Hoteles' }).click();
  cy.findByRole('button', { name: 'Elegir hotel Casa Andina Koricancha' }).click();
}

function menuLink(name) {
  return cy.findByRole('navigation', { name: 'Secciones' }).findByRole('link', { name });
}

describe('The Plan Trip journey', () => {
  it('reflects the chosen flight and hotel in the menu counter', () => {
    chooseFlightAndHotel();

    menuLink('Mi viaje 2 elementos en el viaje').should('be.visible');
  });

  it('shows both parts, the nights and the expected total in My Trip', () => {
    chooseFlightAndHotel();

    menuLink('Mi viaje 2 elementos en el viaje').click();

    cy.location('pathname').should('eq', '/mi-viaje');
    cy.findByText('LATAM').should('be.visible');
    cy.findByText('Casa Andina Koricancha').should('be.visible');
    cy.contains('Hotel 7 noches').should('be.visible');
    cy.findByText('Total estimado', { selector: 'dt' }).next().invoke('text').should('match', /1085\s*US\$/);
  });

  it('keeps the trip after reloading the page', () => {
    chooseFlightAndHotel();
    menuLink('Mi viaje 2 elementos en el viaje').click();

    cy.reload();

    cy.findByText('LATAM').should('be.visible');
    cy.findByText('Casa Andina Koricancha').should('be.visible');
  });

  it('shows the empty state after clearing the trip', () => {
    chooseFlightAndHotel();
    menuLink('Mi viaje 2 elementos en el viaje').click();

    cy.findByRole('button', { name: 'Vaciar viaje' }).click();

    cy.findByText('Aún no elegiste nada para tu viaje.').should('be.visible');
  });
});
