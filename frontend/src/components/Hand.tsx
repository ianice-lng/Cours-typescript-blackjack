import type { User } from '../../../backend/types.ts'
import { PlayingCard } from './PlayingCard.tsx'

type HandProps = {
  user: User
  label: string
  side: 'top' | 'bottom'
  // délai d'apparition de chaque carte, pour les distribuer une par une
  delayFor: (index: number) => number
}

export const Hand = ({ user, label, side, delayFor }: HandProps) => {
  const busted = user.score > 21
  const middle = (user.hand.length - 1) / 2

  return (
    <section className={`hand ${side}`} aria-label={`Main de ${label}`}>
      <header className="hand-header">
        <h2 className="hand-name">{label}</h2>
        <p className={`hand-score ${busted ? 'busted' : ''}`}>
          {user.score}
          {busted && <span className="hand-bust"> dépassé</span>}
        </p>
      </header>
      <ol className="cards">
        {user.hand.map((card, index) => (
          <PlayingCard
            key={index}
            card={card}
            tilt={(index - middle) * 4}
            delay={delayFor(index)}
          />
        ))}
      </ol>
    </section>
  )
}
