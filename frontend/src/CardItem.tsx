import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { deleteCard, updateCard } from './api'
import type { Card } from './api'

function CardItem({ card, onChanged }: { card: Card; onChanged: () => void }) {
  const [editing, setEditing] = useState(false)
  const [question, setQuestion] = useState(card.question)
  const [answer, setAnswer] = useState(card.answer)
  const [topic, setTopic] = useState(card.topic)
  const [error, setError] = useState('')

  const toggleKnown = async () => {
    setError('')
    try {
      await updateCard(card.id, {
        question: card.question,
        answer: card.answer,
        topic: card.topic,
        known: !card.known,
      })
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const remove = async () => {
    setError('')
    try {
      await deleteCard(card.id)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const startEdit = () => {
    setQuestion(card.question)
    setAnswer(card.answer)
    setTopic(card.topic)
    setError('')
    setEditing(true)
  }

  const save = async (e: SubmitEvent) => {
    e.preventDefault()
    setError('')
    try {
      await updateCard(card.id, { question, answer, topic, known: card.known })
      setEditing(false)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  if (editing) {
    return (
      <li className={card.known ? 'known' : undefined}>
        <form onSubmit={save}>
          <label>
            Question <input value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>{' '}
          <label>
            Answer <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>{' '}
          <label>
            Topic <input value={topic} onChange={(e) => setTopic(e.target.value)} />
          </label>{' '}
          <button type="submit">Save</button>{' '}
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      </li>
    )
  }

  return (
    <li className={card.known ? 'known' : undefined}>
      <label>
        <input type="checkbox" checked={card.known} onChange={toggleKnown} /> known
      </label>{' '}
      <strong>{card.question}</strong> {card.answer}
      {card.topic && <em> ({card.topic})</em>}{' '}
      <button onClick={startEdit}>Edit</button>{' '}
      <button onClick={remove}>Delete</button>
      {error && <p role="alert">{error}</p>}
    </li>
  )
}

export default CardItem