import { MoreThanOrEqual } from 'typeorm'
import { type Account } from '../types.ts'
import { dataSource } from '../db/dataSource.ts'
import { accountEntity } from '../db/accountEntity.ts'

const repository = dataSource.getRepository(accountEntity)

export const findById = async (accountId: number): Promise<Account | null> => {
  return repository.findOneBy({ id: accountId })
}

export const findByUsername = async (username: string): Promise<Account | null> => {
  return repository.findOneBy({ username })
}

export const insert = async (account: Omit<Account, 'id' | 'createdAt'>): Promise<Account> => {
  return repository.save(account)
}

/**
 * Retire des jetons du solde en une seule requête SQL, seulement si le solde suffit.
 *
 * @param accountId - Identifiant du compte.
 * @param amount - Nombre de jetons à retirer.
 * @returns `true` si les jetons ont été retirés, `false` si le solde est insuffisant.
 */
export const withdraw = async (accountId: number, amount: number): Promise<boolean> => {
  const result = await repository.decrement({ id: accountId, chips: MoreThanOrEqual(amount) }, 'chips', amount)
  return result.affected === 1
}

export const deposit = async (accountId: number, amount: number): Promise<void> => {
  await repository.increment({ id: accountId }, 'chips', amount)
}
