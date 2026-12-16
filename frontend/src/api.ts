import type { Card, game } from '../../backend/types.ts'

const SERVER_DOWN = 'Le serveur ne répond pas. Lance le backend avec npm run dev dans le dossier backend.'

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const request = async <T>(path: string, method: 'GET' | 'POST' = 'GET'): Promise<T> => {
  let response: Response
  try {
    response = await fetch(`/api${path}`, { method })
  } catch {
    throw new Error(SERVER_DOWN)
  }

  const data = parseJson(await response.text())

  if(!response.ok) {
    if(typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      throw new Error(data.message)
    }
    throw new Error(SERVER_DOWN)
  }

  return data as T
}

export const createGame = (): Promise<game> => {
  return request<game>('/games', 'POST')
}

export const hitCard = (gameId: number, userId: number): Promise<{ card: Card, game: game }> => {
  return request(`/games/${gameId}/users/${userId}/hit`, 'POST')
}

export const standGame = (gameId: number, userId: number): Promise<game> => {
  return request<game>(`/games/${gameId}/users/${userId}/stand`, 'POST')
}
