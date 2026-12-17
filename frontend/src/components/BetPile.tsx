import type { CSSProperties } from 'react'
import { toChips } from '../chips.ts'

type BetPileProps = {
  amount: number
}

export const BetPile = ({ amount }: BetPileProps) => {
  const chips = toChips(amount)
  const style = { '--count': chips.length } as CSSProperties

  return (
    <span className="pile" style={style} aria-hidden="true">
      {chips.map((value, index) => (
        <span key={index} className={`chip chip-${value}`} style={{ '--i': index } as CSSProperties}>
          {value}
        </span>
      ))}
    </span>
  )
}
