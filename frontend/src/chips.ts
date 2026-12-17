export const RACK = [5, 25, 100, 500] as const

const CHIP_VALUES = [500, 100, 25, 5, 1] as const

export const sumChips = (stack: readonly number[]): number => {
  return stack.reduce((total, value) => total + value, 0)
}

export const toChips = (amount: number): number[] => {
  const chips: number[] = []
  let rest = amount
  for (const value of CHIP_VALUES) {
    while(rest >= value) {
      chips.push(value)
      rest -= value
    }
  }
  return chips
}
