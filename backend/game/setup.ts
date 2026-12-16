import { type game } from '../types.js'
import { createCard } from '../utils/index.js'
export const games: game[] = []

export const setupGame = () => {
    
   const newGame: game = {
     id: games.length + 1,
     
     Users: [{
       id: 1,
       name: 'Player 1',
       score: 0,
       state: 'inProgress',
       hand: []
     }],
     Bot: {
       id: 3,
       name: 'Bot',
       score: 0,
       state: 'inProgress',
       hand: []
     }
   }
   for (const user of newGame.Users) {
    for (let j = 0; j < 2; j++) {
        const card = createCard()
        user.score += card.value
        user.hand.push(card)
    }
   }
   const card2 = createCard()
   newGame.Bot.score += card2.value
   newGame.Bot.hand.push(card2)
   games.push(newGame)

   return newGame
}