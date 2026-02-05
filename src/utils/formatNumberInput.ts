/**
 * Formato estándar español: miles con punto (.), decimales con coma (,).
 * Ej: 1234.56 → "1.234,56"
 */
const THOUSANDS_SEP = '.'
const DECIMAL_SEP = ','

/**
 * Formatea un número para mostrar en un input de texto (miles con punto, decimales con coma).
 */
export function formatNumberInput(value: number | string | undefined | null, maxDecimals: number = 4): string {
  if (value === undefined || value === null || value === '') return ''
  const num = typeof value === 'string' ? parseNumberInput(value) : Number(value)

  if (Number.isNaN(num)) return ''
  const parts = num.toFixed(maxDecimals).split('.')
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEP)
  const decPart = parts[1]?.replace(/0+$/, '') || ''

  
return decPart ? `${intPart}${DECIMAL_SEP}${decPart}` : intPart
}

/**
 * Parsea un string formateado (ej: "1.234,56") a número.
 */
export function parseNumberInput(value: string | undefined | null): number {
  if (value === undefined || value === null) return 0
  const trimmed = String(value).trim()

  if (trimmed === '') return 0

  // Quitar separador de miles (punto) y reemplazar coma decimal por punto
  const normalized = trimmed.replace(/\./g, '').replace(DECIMAL_SEP, '.')
  const num = parseFloat(normalized)

  
return Number.isNaN(num) ? 0 : num
}
