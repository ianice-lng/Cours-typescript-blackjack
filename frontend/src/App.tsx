import { useEffect, useState } from 'react'
import type { GameDto } from '../../backend/dto/game.dto.ts'
import type { AccountDto } from '../../backend/dto/account.dto.ts'
import { ApiError, createGame, getMe, hasToken, hitCard, login, logout, register, standGame } from './api.ts'
import { Hand } from './components/Hand.tsx'
import { Result } from './components/Result.tsx'
import { Topbar } from './components/Topbar.tsx'
import { LoginForm, type AuthMode } from './components/LoginForm.tsx'
import { BetForm } from './components/BetForm.tsx'
import { BetPile } from './components/BetPile.tsx'
import { sumChips } from './chips.ts'
import { formatChips } from './format.ts'
import './App.css'

const BOT_DELAY = 280
const BOT_STEP = 220
const PLAYER_STEP = 140

const playerDelay = (index: number): number => index < 2 ? index * PLAYER_STEP : 0
const botDelay = (index: number): number => BOT_DELAY + Math.max(0, index - 1) * BOT_STEP

const errorMessage = (err: unknown): string => {
  return err instanceof Error ? err.message : 'Erreur inconnue.'
}

const App = () => {
  const [account, setAccount] = useState<AccountDto | null>(null)
  const [restoring, setRestoring] = useState(hasToken)
  const [game, setGame] = useState<GameDto | null>(null)
  const [betStack, setBetStack] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if(!hasToken()) {
      return
    }
    getMe()
      .then(setAccount)
      .catch((err: unknown) => {
        if(!(err instanceof ApiError && err.status === 401)) {
          setError(errorMessage(err))
        }
      })
      .finally(() => setRestoring(false))
  }, [])

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      if(err instanceof ApiError && err.status === 401) {
        setAccount(null)
        setGame(null)
      }
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const refreshAccount = async () => {
    setAccount(await getMe())
  }

  const authenticate = (mode: AuthMode, username: string, password: string) => run(async () => {
    setAccount(mode === 'login' ? await login(username, password) : await register(username, password))
  })

  const signOut = async () => {
    await logout()
    setAccount(null)
    setGame(null)
    setError(null)
  }

  if(restoring) {
    return <main className="app intro" aria-busy="true" />
  }

  if(account === null) {
    return (
      <main className="app intro">
        <h1 className="intro-title">Blackjack</h1>
        <p className="intro-text">
          Connecte-toi pour jouer. Un nouveau compte commence avec 1 000 jetons.
        </p>
        <LoginForm busy={busy} onSubmit={authenticate} />
        {error && <p className="error" role="alert">{error}</p>}
      </main>
    )
  }

  if(game === null) {
    const deal = () => run(async () => {
      setGame(await createGame(sumChips(betStack)))
      await refreshAccount()
    })

    return (
      <main className="app">
        <Topbar account={account} onSignOut={signOut} />
        <div className="betting">
          <p className="intro-text">
            Approche-toi le plus possible de 21 sans dépasser. Le bot tire jusqu'à 17. Si tu gagnes, ta mise est doublée.
          </p>
          <BetForm
            chips={account.chips}
            stack={betStack}
            busy={busy}
            onAdd={(value) => setBetStack((stack) => [...stack, value])}
            onUndo={() => setBetStack((stack) => stack.slice(0, -1))}
            onClear={() => setBetStack([])}
            onDeal={deal}
          />
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </main>
    )
  }

  const player = game.players[0]
  const bot = game.bot
  if(player === undefined) {
    return <p className="error" role="alert">Cette partie n'a pas de joueur.</p>
  }

  const finished = game.state === 'finished'
  const hit = () => run(async () => {
    const response = await hitCard(game.id, player.id)
    setGame(response.game)
    if(response.game.state === 'finished') {
      await refreshAccount()
    }
  })
  const stand = () => run(async () => {
    setGame(await standGame(game.id, player.id))
    await refreshAccount()
  })
  const newRound = () => {
    if(sumChips(betStack) > account.chips) {
      setBetStack([])
    }
    setGame(null)
    setError(null)
  }

  return (
    <main className="app">
      <Topbar account={account} onSignOut={signOut} />

      <div className="table">
        <Hand key={`bot-${game.id}`} user={bot} label="Bot" side="top" delayFor={botDelay} />

        <div className="middle">
          {finished ? (
            <>
              <Result
                player={player}
                bot={bot}
                bet={game.bet}
                delay={botDelay(bot.hand.length - 1) + 400}
              />
              <button type="button" className="btn btn-primary" onClick={newRound} disabled={busy}>
                Rejouer
              </button>
            </>
          ) : (
            <>
              <div className="stake">
                <BetPile amount={game.bet} />
                <span className="stake-amount">{formatChips(game.bet)} en jeu</span>
              </div>
              <div className="actions">
                <button type="button" className="btn btn-primary" onClick={hit} disabled={busy}>
                  Tirer une carte
                </button>
                <button type="button" className="btn btn-secondary" onClick={stand} disabled={busy}>
                  Rester
                </button>
              </div>
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </div>

        <Hand key={`player-${game.id}`} user={player} label="Toi" side="bottom" delayFor={playerDelay} />
      </div>
    </main>
  )
}

export default App
