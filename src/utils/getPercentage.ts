export function getPercentage(
  firstNumber: number,
  secondNumber: number
): { firstNumber: number; secondNumber: number; higher: number } {
  const div = firstNumber + secondNumber

  firstNumber = (firstNumber / div) * 100
  firstNumber = Math.round(firstNumber * 10) / 10

  secondNumber = (secondNumber / div) * 100
  secondNumber = Math.round(secondNumber * 10) / 10

  const higher = firstNumber >= secondNumber ? firstNumber : secondNumber

  return { firstNumber, secondNumber, higher }
}
