export type AccountDto = {
  id: number
  username: string
  chips: number
}

export type SessionDto = {
  token: string
  account: AccountDto
}
