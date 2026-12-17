import { useState } from 'react'

export type AuthMode = 'login' | 'register'

type LoginFormProps = {
  busy: boolean
  onSubmit: (mode: AuthMode, username: string, password: string) => void
}

export const LoginForm = ({ busy, onSubmit }: LoginFormProps) => {
  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const registering = mode === 'register'

  return (
    <form
      className="auth-form"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(mode, username, password)
      }}
    >
      <label className="field">
        <span className="field-label">Pseudo</span>
        <input
          className="input"
          name="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={20}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      <label className="field">
        <span className="field-label">Mot de passe</span>
        <input
          className="input"
          type="password"
          name="password"
          autoComplete={registering ? 'new-password' : 'current-password'}
          required
          minLength={4}
          maxLength={72}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {registering ? 'Créer mon compte' : 'Se connecter'}
      </button>
      <button type="button" className="btn btn-quiet" onClick={() => setMode(registering ? 'login' : 'register')}>
        {registering ? 'Déjà un compte ? Connecte-toi' : 'Pas encore de compte ? Inscris-toi'}
      </button>
    </form>
  )
}
