import { type Session } from '../types.ts'
import { dataSource } from '../db/dataSource.ts'
import { sessionEntity } from '../db/sessionEntity.ts'

const repository = dataSource.getRepository(sessionEntity)

export const insert = async (session: Omit<Session, 'id'>): Promise<Session> => {
  return repository.save(session)
}

export const findByTokenHash = async (tokenHash: string): Promise<Session | null> => {
  return repository.findOneBy({ tokenHash })
}

export const deleteByTokenHash = async (tokenHash: string): Promise<void> => {
  await repository.delete({ tokenHash })
}
