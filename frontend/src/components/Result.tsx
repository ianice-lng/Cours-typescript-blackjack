import type { CSSProperties } from 'react'
import type { BotDto, PlayerDto } from '../../../backend/dto/game.dto.ts'
import { formatChips } from '../format.ts'

const titles: Record<PlayerDto['result'], string> = {
  win: 'Gagné',
  lose: 'Perdu',
  draw: 'Égalité',
  pending: ''
}

const explain = (player: PlayerDto, bot: BotDto): string => {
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

const chipsChange = (result: PlayerDto['result'], bet: number): string => {
  if(result === 'win') {
    return `+${formatChips(bet)}`
  }
  if(result === 'lose') {
    return `−${formatChips(bet)}`
  }
  return 'Mise rendue'
}

type ResultProps = {
  player: PlayerDto
  bot: BotDto
  bet: number
  delay: number
}

export const Result = ({ player, bot, bet, delay }: ResultProps) => {
  const style = { '--delay': `${delay}ms` } as CSSProperties

  return (
    <div className="result" style={style} role="status">
      <p className={`result-title ${player.result}`}>{titles[player.result]}</p>
      <p className={`result-chips ${player.result}`}>{chipsChange(player.result, bet)}</p>
      <p className="result-detail">{explain(player, bot)}</p>
    </div>
  )
}
