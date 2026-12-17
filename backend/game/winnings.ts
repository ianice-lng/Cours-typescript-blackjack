import { type game, type userResult } from '../types.ts'

const payoutRates: Record<userResult, number> = {
  win: 2,
  draw: 1,
  lose: 0,
  pending: 0
}

/**
 * Calcule la somme rendue au joueur à la fin de la partie : le double de la mise
 * s'il gagne, la mise s'il y a égalité, rien s'il perd.
 *
 * @param game - Partie terminée.
 * @returns La somme à créditer sur le compte.
 */
export const computeWinnings = (game: Omit<game, 'id'>): number => {
  return game.Users.reduce((total, user) => total + game.bet * payoutRates[user.result], 0)
}
