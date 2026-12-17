import { Expose, Type, plainToInstance } from 'class-transformer'
import { type Account } from '../types.ts'
import { type AccountDto, type SessionDto } from '../dto/account.dto.ts'

export class AccountPresenter implements AccountDto {
  @Expose()
  id!: number

  @Expose()
  username!: string

  @Expose()
  chips!: number
}

export class SessionPresenter implements SessionDto {
  @Expose()
  token!: string

  @Expose()
  @Type(() => AccountPresenter)
  account!: AccountPresenter
}

const options = { excludeExtraneousValues: true }

export const toAccountPresenter = (account: Account): AccountPresenter => {
  return plainToInstance(AccountPresenter, account, options)
}

export const toSessionPresenter = (token: string, account: Account): SessionPresenter => {
  return plainToInstance(SessionPresenter, { token, account }, options)
}
