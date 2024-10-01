export const usDollarFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
})

export const  formatDate = (date) => {
  if (!date) return ''

  const dateTime = new Date(date)

  const year = dateTime.getFullYear()
  const month = String(dateTime.getMonth() + 1).padStart(2, '0')
  const day = String(dateTime.getDate()).padStart(2, '0')
  const formattedDate = `${year}-${month}-${day}`

  return formattedDate
}

