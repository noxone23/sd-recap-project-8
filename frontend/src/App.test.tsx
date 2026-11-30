import { render, screen } from '@testing-library/react'
import { SWRConfig } from 'swr'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

function renderApp() {
  // fresh cache for every test
  render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <App />
    </SWRConfig>,
  )
}

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  )
  vi.stubGlobal('fetch', fetchMock)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('renders the heading', async () => {
    stubFetch(new Response(null, { status: 401 }))
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Flashcards' })).toBeInTheDocument()
  })

  it('shows the login button when nobody is logged in', async () => {
    stubFetch(new Response(null, { status: 401 }))
    renderApp()
    expect(await screen.findByRole('button', { name: 'Log in with GitHub' })).toBeInTheDocument()
  })

  it('shows the name and a logout button when logged in', async () => {
    stubFetch(Response.json({ name: 'Ada' }))
    renderApp()
    expect(await screen.findByText(/Ada/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('says so when the backend cannot be reached, without a login button', async () => {
    stubFetch(new Error('network down'))
    renderApp()
    expect(await screen.findByRole('alert')).toHaveTextContent('backend cannot be reached')
    expect(screen.queryByRole('button', { name: 'Log in with GitHub' })).not.toBeInTheDocument()
  })
})
