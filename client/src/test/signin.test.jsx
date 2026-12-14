import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Signin from '../signin'
import * as Auth from '../AuthContext'

// Render the page with a fake signin function so no real server is needed
function renderSignin(signin = vi.fn()) {
  vi.spyOn(Auth, 'useAuth').mockReturnValue({ signin })
  render(
    <MemoryRouter>
      <Signin />
    </MemoryRouter>
  )
  return signin
}

describe('Sign in page', () => {
  // Basic check: everything the user needs is on the screen
  it('renders the email and password fields', () => {
    renderSignin()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  // Submitting an empty form should show errors and never call the API
  it('shows validation errors when the form is empty', async () => {
    const signin = renderSignin()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(signin).not.toHaveBeenCalled()
  })

  // Typing real values should pass them straight to signin()
  it('calls signin with the typed credentials', async () => {
    const signin = renderSignin(vi.fn().mockResolvedValue({}))
    await userEvent.type(screen.getByLabelText('Email'), 'admin@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(signin).toHaveBeenCalledWith('admin@example.com', 'secret123')
  })

  // A failed login should show the message returned by the server
  it('shows the server error when sign in fails', async () => {
    renderSignin(vi.fn().mockRejectedValue(new Error('Invalid credentials')))
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument()
  })
})
