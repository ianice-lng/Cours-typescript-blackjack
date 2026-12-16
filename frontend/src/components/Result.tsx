import type { CSSProperties } from 'react'
import type { User, userResult } from '../../../backend/types.ts'

const titles: Record<userResult, string> = {
  win: 'Gagné',
  lose: 'Perdu',
  draw: 'Égalité',
  pending: ''
}

const explain = (player: User, bot: User): string => {
  if(player.score > 21) {
    return 'Tu as dépassé 21.'
  }
  if(bot.score > 21) {
    return 'Le bot a dépassé 21.'
  }
  if(player.score === bot.score) {
    return `Vous avez tous les deux ${player.score}.`
  }
  return `Tu as ${player.score}, le bot a ${bot.score}.`
}

type ResultProps = {
  player: User
  bot: User
  // on attend que les cartes du bot soient posées avant d'afficher le résultat
  delay: number
}

export const Result = ({ player, bot, delay }: ResultProps) => {
  const style = { '--delay': `${delay}ms` } as CSSProperties

  return (
    <div className="result" style={style} role="status">
      <p className={`result-title ${player.result}`}>{titles[player.result]}</p>
      <p className="result-detail">{explain(player, bot)}</p>
    </div>
  )
}
