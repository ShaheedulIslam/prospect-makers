
// the card for how an area / district is displayed
// i.e. whitechapel, e1 ranked first --> 2 hours of travel a week and average rent of £1000

export default function NeighbourhoodCard({ district, rank }) {
  const name = district.display_name ?? district.code   // missing name falls back to the code
  const src = district.image_url 
  
  return (
    <li className={rank === 1 ? 'card card--first' : 'card'}>
      <span className="card__rank">{rank}</span>
      <img src={src} alt={`Photo of ${name}`}
           onError={(e) => { e.currentTarget.src = '/images/placeholder.jpg' }} />
      <h2>{name}</h2>
      <p>{formatWeeklyTime(district.weekly_minutes)} travel per week</p>
      <p>{district.weekly_distance_km} km per week</p>
      <p>{formatRent(district.monthly_rent)}</p>
    </li>
  )
}
