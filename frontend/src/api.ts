export type User = {
  name: string
  email?: string
  image?: string
}

export class NotLoggedInError extends Error {}

// 401 means "not logged in", everything else that is not ok means the backend has a problem
export async function fetchMe(): Promise<User> {
  const res = await fetch('/api/me')
  if (res.status === 401) throw new NotLoggedInError()
  if (!res.ok) throw new Error(`Backend answered with ${res.status}`)
  return res.json()
}

export type Card = {
  id: string
  question: string
  answer: string
  topic: string
  known: boolean
}

export type NewCard = {
  question: string
  answer: string
  topic: string
}

export type CardUpdate = NewCard & { known: boolean }

// the backend answers errors as { "error": "message" }, we pass that message on to the form
export async function createCard(input: NewCard): Promise<Card> {
  const res = await fetch('/api/cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `Backend answered with ${res.status}`)
  }
  return res.json()
}

// PUT replaces all four fields, errors come back as { "error": "message" } like at createCard
export async function updateCard(id: string, input: CardUpdate): Promise<Card> {
  const res = await fetch(`/api/cards/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `Backend answered with ${res.status}`)
  }
  return res.json()
}

// DELETE answers 204 without a body, so there is no res.json(), errors come back like at updateCard
export async function deleteCard(id: string): Promise<void> {
  const res = await fetch(`/api/cards/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `Backend answered with ${res.status}`)
  }
}

// the list comes newest first from the backend, 401 and other errors end up in SWR's error
export async function fetchCards(): Promise<Card[]> {
  const res = await fetch('/api/cards')
  if (!res.ok) throw new Error(`Backend answered with ${res.status}`)
  return res.json()
}