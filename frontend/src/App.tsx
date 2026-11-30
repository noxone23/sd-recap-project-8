import useSWR from 'swr'
import { fetchMe, NotLoggedInError } from './api'
import { authClient } from './auth'
import CardForm from './CardForm'

function App() {
  const { data: user, error, isLoading, mutate } = useSWR('/api/me', fetchMe, {
    shouldRetryOnError: false,
  })

  const logIn = () => authClient.signIn.social({ provider: 'github', callbackURL: '/' })

  const logOut = async () => {
    await authClient.signOut()
    await mutate(undefined)
  }

  if (isLoading) return <p>Loading…</p>

  if (error && !(error instanceof NotLoggedInError)) {
    return (
      <main>
        <h1>Flashcards</h1>
        <p role="alert">The backend cannot be reached. Please try again later.</p>
        <button onClick={() => mutate()}>Try again</button>
      </main>
    )
  }

  return (
    <main>
      <h1>Flashcards</h1>
      {user ? (
        <>
          <p>
            Logged in as {user.name} <button onClick={logOut}>Log out</button>
          </p>
          <CardForm />
        </>
      ) : (
        <button onClick={logIn}>Log in with GitHub</button>
      )}
    </main>
  )
}

export default App
