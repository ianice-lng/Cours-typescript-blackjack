export const formatChips = (chips: number): string => {
  return `${chips.toLocaleString('fr-FR')} ${Math.abs(chips) >= 2 ? 'jetons' : 'jeton'}`
}
