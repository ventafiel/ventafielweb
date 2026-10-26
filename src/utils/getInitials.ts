// Returns the first letter of the first name and the first letter of the last name.
export const getInitials = (string?: string | null) => {
  const words = String(string || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase()

  return `${words[0].slice(0, 1)}${words[words.length - 1].slice(0, 1)}`.toUpperCase()
}
