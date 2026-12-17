import type { AccountDto } from '../../../backend/dto/account.dto.ts'
import { formatChips } from '../format.ts'

type TopbarProps = {
  account: AccountDto
  onSignOut: () => void
}

export const Topbar = ({ account, onSignOut }: TopbarProps) => {
  return (
    <header className="topbar">
      <h1 className="title">Blackjack</h1>
      <div className="account">
        <p className="account-info">
          <span className="account-name">{account.username}</span>
          <span className="account-chips">{formatChips(account.chips)}</span>
        </p>
        <button type="button" className="btn btn-quiet" onClick={onSignOut}>
          Se déconnecter
        </button>
      </div>
    </header>
  )
}
