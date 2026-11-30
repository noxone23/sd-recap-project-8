import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CardForm from './CardForm'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CardForm', () => {
  it('shows the error message of the API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(Response.json({ error: 'Question is required' }, { status: 400 })),
      ),
    )
    render(<CardForm />)
    await userEvent.click(screen.getByRole('button', { name: 'Add card' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Question is required')
  })
})