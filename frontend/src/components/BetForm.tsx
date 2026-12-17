import { RACK, sumChips } from '../chips.ts'
import { formatChips } from '../format.ts'
import { BetPile } from './BetPile.tsx'

type BetFormProps = {
  chips: number
  stack: number[]
  busy: boolean
  onAdd: (value: number) => void
  onUndo: () => void
  onClear: () => void
  onDeal: () => void
}

const hint = (chips: number, bet: number): string => {
  if(bet > chips) {
    return `Ta mise dépasse tes ${formatChips(chips)}.`
  }
  if(bet > 0) {
    return 'Clique sur la pile pour retirer le dernier jeton.'
  }
  if(chips < RACK[0]) {
    return 'Tu n\'as plus assez de jetons pour miser.'
  }
  return 'Clique sur un jeton pour miser.'
}

export const BetForm = ({ chips, stack, busy, onAdd, onUndo, onClear, onDeal }: BetFormProps) => {
  const bet = sumChips(stack)

  return (
    <div className="bet-form">
      <button
        type="button"
        className="bet-spot"
        onClick={onUndo}
        disabled={busy || bet === 0}
        aria-label={bet === 0 ? 'Aucune mise' : `Mise de ${formatChips(bet)}, retirer le dernier jeton`}
      >
        {bet > 0 && <BetPile amount={bet} />}
        <span className={bet === 0 ? 'bet-total empty' : 'bet-total'}>
          {bet === 0 ? 'Ta mise' : bet.toLocaleString('fr-FR')}
        </span>
      </button>

      <div className="rack" role="group" aria-label="Jetons">
        {RACK.map((value) => (
          <button
            key={value}
            type="button"
            className={`chip chip-${value}`}
            onClick={() => onAdd(value)}
            disabled={busy || bet + value > chips}
            aria-label={`Miser ${formatChips(value)} de plus`}
          >
            {value}
          </button>
        ))}
      </div>

      <p className="bet-hint" aria-live="polite">{hint(chips, bet)}</p>

      <div className="actions">
        <button type="button" className="btn btn-quiet" onClick={onClear} disabled={busy || bet === 0}>
          Effacer la mise
        </button>
        <button type="button" className="btn btn-primary" onClick={onDeal} disabled={busy || bet === 0 || bet > chips}>
          Distribuer les cartes
        </button>
      </div>
    </div>
  )
}
