import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { createCard } from './api'

function CardForm({ onAdded }: { onAdded?: () => void }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [topic, setTopic] = useState('')
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  const submit = async (e: SubmitEvent) => {
    e.preventDefault()
    setError('')
    setAdded(false)
    try {
      await createCard({ question, answer, topic })
      setQuestion('')
      setAnswer('')
      setTopic('')
      setAdded(true)
      onAdded?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Add a card</h2>
      <p>
        <label>
          Question <input value={question} onChange={(e) => setQuestion(e.target.value)} />
        </label>
      </p>
      <p>
        <label>
          Answer <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
        </label>
      </p>
      <p>
        <label>
          Topic <input value={topic} onChange={(e) => setTopic(e.target.value)} />
        </label>
      </p>
      <button type="submit">Add card</button>
      {error && <p role="alert">{error}</p>}
      {added && <p>Card added</p>}
    </form>
  )
}

export default CardForm