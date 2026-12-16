import { useState } from 'react'
import type { game } from '../../backend/types.ts'
import { createGame, hitCard, standGame } from './api.ts'
import { Hand } from './components/Hand.tsx'
import { Result } from './components/Result.tsx'
import './App.css'

// timing de la distribution (en ms)
const BOT_DELAY = 280
const BOT_STEP = 220
const PLAYER_STEP = 140

const playerDelay = (index: number): number => index < 2 ? index * PLAYER_STEP : 0
const botDelay = (index: number): number => BOT_DELAY + Math.max(0, index - 1) * BOT_STEP

const App = () => {
  const [game, setGame] = useState<game | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // toutes les actions passent par ici : chargement, erreur, mise à jour de la partie
  const run = async (action: () => Promise<game>) => {
    setBusy(true)
    setError(null)
    try {
      setGame(await action())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue.')
    } finally {
      setBusy(false)
    }
  }

  const startGame = () => run(createGame)

  if(game === null) {
    return (
      <main className="app intro">
        <h1 className="intro-title">Blackjack</h1>
        <p className="intro-text">
          Approche-toi le plus possible de 21 sans dépasser. Le bot tire jusqu'à 17.
        </p>
        <button type="button" className="btn btn-primary" onClick={startGame} disabled={busy}>
          Distribuer les cartes
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
    )
  }

  const player = game.Users[0]
  const bot = game.Bot
  if(player === undefined) {
    return <p className="error" role="alert">Cette partie n'a pas de joueur.</p>
  }

  const finished = game.state === 'finished'
  const hit = () => run(async () => (await hitCard(game.id, player.id)).game)
  const stand = () => run(() => standGame(game.id, player.id))

  return (
    <main className="app">
      <header className="topbar">
        <h1 className="title">Blackjack</h1>
        <button type="button" className="btn btn-quiet" onClick={startGame} disabled={busy}>
          Nouvelle partie
        </button>
      </header>

      <div className="table">
        {/* key = id de la partie : une nouvelle partie recrée les mains, donc les cartes sont redistribuées */}
        <Hand key={`bot-${game.id}`} user={bot} label="Bot" side="top" delayFor={botDelay} />

        <div className="middle">
          {finished ? (
            <>
              <Result
                player={player}
                bot={bot}
                delay={botDelay(bot.hand.length - 1) + 400}
              />
              <button type="button" className="btn btn-primary" onClick={startGame} disabled={busy}>
                Rejouer
              </button>
            </>
          ) : (
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={hit} disabled={busy}>
                Tirer une carte
              </button>
              <button type="button" className="btn btn-secondary" onClick={stand} disabled={busy}>
                Rester
              </button>
            </div>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </div>

        <Hand key={`player-${game.id}`} user={player} label="Toi" side="bottom" delayFor={playerDelay} />
      </div>
    </main>
  )
}

export default App
