// End-to-end tests for the portfolio app.
// Admin login details come from environment variables so no password is stored in the repo.
const adminEmail = Cypress.env('ADMIN_EMAIL')
const adminPassword = Cypress.env('ADMIN_PASSWORD')

// Reusable helper: sign in through the real sign-in page
function signInAsAdmin() {
  cy.visit('/signin')
  cy.get('#email').type(adminEmail)
  cy.get('#password').type(adminPassword, { log: false })
  cy.contains('button', 'Sign in').click()
  // Waits for the API to answer, then the nav shows the signed-in user
  cy.contains('(admin)', { timeout: 60000 }).should('be.visible')
}

describe('Portfolio - visitor', () => {
  it('loads the home page and navigates to About', () => {
    cy.visit('/')
    cy.contains('My Portfolio').should('be.visible')
    cy.contains('a', 'About').click()
    cy.url().should('include', '/about')
    cy.contains('About Me').should('be.visible')
  })

  it('does not show the admin form on the Education page', () => {
    cy.visit('/education')
    cy.contains('Education records').should('be.visible')
    cy.contains('Add a record').should('not.exist')
  })

  it('shows an error for a wrong password', () => {
    cy.visit('/signin')
    cy.get('#email').type('nobody@example.com')
    cy.get('#password').type('wrong-password')
    cy.contains('button', 'Sign in').click()
    cy.get('.notice.error', { timeout: 60000 }).should('be.visible')
  })
})

describe('Portfolio - admin', () => {
  it('signs in, adds an education record, then deletes it', () => {
    const title = `Cypress test ${Date.now()}`

    signInAsAdmin()
    cy.contains('a', 'Education').click()
    cy.url().should('include', '/education')

    // Fill in the Add a record form
    cy.contains('Add a record').should('be.visible')
    cy.get('form.crud-form [name="title"]').type(title)
    cy.get('form.crud-form [name="firstname"]').type('Cypress')
    cy.get('form.crud-form [name="lastname"]').type('Tester')
    cy.get('form.crud-form [name="email"]').type('cypress@example.com')
    cy.get('form.crud-form [name="completion"]').type('2026-12-14')
    cy.get('form.crud-form [name="description"]').type('Created by an automated test')
    cy.get('form.crud-form').contains('button', 'Save').click()

    // The new record should appear in the list
    cy.contains('.notice', 'Saved.').should('be.visible')
    cy.contains('.record-card', title).should('be.visible')

    // Delete it again so the database stays clean (Cypress accepts the confirm box automatically)
    cy.contains('.record-card', title).within(() => {
      cy.contains('button', 'Delete').click()
    })
    cy.contains('.notice', 'Deleted.').should('be.visible')
    cy.contains('.record-card', title).should('not.exist')
  })
})