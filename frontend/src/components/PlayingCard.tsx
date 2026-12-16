import type { CSSProperties } from 'react'
import type { Card, ListCardsColor } from '../../../backend/types.ts'

// Record<ListCardsColor, string> : TypeScript exige les 4 couleurs, ni plus ni moins
const suitSymbols: Record<ListCardsColor, string> = {
  Hearts: '♥',
  Diamonds: '♦',
  Clubs: '♣',
  Spades: '♠'
}

const suitNames: Record<ListCardsColor, string> = {
  Hearts: 'cœur',
  Diamonds: 'carreau',
  Clubs: 'trèfle',
  Spades: 'pique'
}

const rankLabels: Record<number, string> = { 1: 'A', 11: 'V', 12: 'D', 13: 'R' }
const rankNames: Record<number, string> = { 1: 'As', 11: 'Valet', 12: 'Dame', 13: 'Roi' }

type PlayingCardProps = {
  card: Card
  tilt: number
  delay: number
}

export const PlayingCard = ({ card, tilt, delay }: PlayingCardProps) => {
  const rank = rankLabels[card.value] ?? String(card.value)
  const suit = suitSymbols[card.color]
  const isRed = card.color === 'Hearts' || card.color === 'Diamonds'
  const isFace = card.value > 10
  const label = `${rankNames[card.value] ?? card.value} de ${suitNames[card.color]}`

  const classNames = ['card', isRed ? 'red' : '', isFace ? 'face' : '', card.value === 1 ? 'ace' : '']
  const style = { '--tilt': `${tilt}deg`, '--delay': `${delay}ms` } as CSSProperties

  return (
    <li className={classNames.join(' ')} style={style} aria-label={label}>
      <span className="corner" aria-hidden="true">
        <span>{rank}</span>
        <span>{suit}</span>
      </span>
      <span className="center" aria-hidden="true">{isFace ? rank : suit}</span>
      <span className="corner bottom" aria-hidden="true">
        <span>{rank}</span>
        <span>{suit}</span>
      </span>
    </li>
  )
}
