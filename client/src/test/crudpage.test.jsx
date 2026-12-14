import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import CrudPage from '../CrudPage'
import * as Auth from '../AuthContext'
import * as Api from '../api'

// Small field list, same shape the Education page passes in
const fields = [
  { name: 'title', label: 'Title', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
]
const records = [{ _id: '1', title: 'Diploma', email: 'sal@example.com' }]

// Render CrudPage as either a visitor or an admin
function renderPage(auth) {
  vi.spyOn(Auth, 'useAuth').mockReturnValue(auth)
  render(
    <MemoryRouter>
      <CrudPage title="Education records" endpoint="/api/qualifications" fields={fields} />
    </MemoryRouter>
  )
}

describe('CrudPage', () => {
  // Reset mocks and fake the API so every test starts with one record
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(Api, 'request').mockResolvedValue(records)
  })

  // Visitors can read records but get no form and no Edit/Delete buttons
  it('lists records for a visitor and hides the admin form', async () => {
    renderPage({ token: null, isAdmin: false })
    expect(await screen.findByText('Diploma')).toBeInTheDocument()
    expect(screen.queryByText('Add a record')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  })

  // Admins get the Add form plus Edit and Delete on each record
  it('shows the form and Edit/Delete buttons for an admin', async () => {
    renderPage({ token: 't', isAdmin: true })
    expect(await screen.findByText('Diploma')).toBeInTheDocument()
    expect(screen.getByText('Add a record')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })

  // Client-side validation: required fields first, then email format
  it('validates required fields and email format', async () => {
    renderPage({ token: 't', isAdmin: true })
    await screen.findByText('Diploma')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Title is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Title'), 'Test')
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Email format is invalid')).toBeInTheDocument()
  })
})
