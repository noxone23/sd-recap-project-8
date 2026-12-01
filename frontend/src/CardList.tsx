import useSWR from 'swr'
import { fetchCards } from './api'

function CardList() {
  const { data: cards, error, isLoading, mutate } = useSWR('/api/cards', fetchCards, {
    shouldRetryOnError: false,
  })

  if (isLoading) return <p>Loading cards…</p>

  if (error) {
    return (
      <>
        <p role="alert">The cards could not be loaded.</p>
        <button onClick={() => mutate()}>Try again</button>
      </>
    )
  }

  if (!cards || cards.length === 0) return <p>You have no cards yet.</p>

  return (
    <section>
      <h2>My cards</h2>
      <ul>
        {cards.map((card) => (
          <li key={card.id}>
            <strong>{card.question}</strong> {card.answer}
            {card.topic && <em> ({card.topic})</em>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CardList