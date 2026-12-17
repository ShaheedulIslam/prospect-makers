export function formatWeeklyTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export function formatRent(rent) {
  if (rent == null) return 'Rent unavailable'
  return `£${rent.toLocaleString('en-GB')}/month`
}