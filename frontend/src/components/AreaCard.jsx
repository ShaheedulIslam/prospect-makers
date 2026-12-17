import { formatWeeklyTime, formatRent } from '../utils/format'
// the card for how an area / district is displayed
// i.e. whitechapel, e1 ranked first --> 2 hours of travel a week and average rent of £1000

export default function AreaCard({ district, rank }) {
  const name = district.display_name ?? district.code   // missing name falls back to the code
  const src = district.image_url 

  return (
    <li className={rank === 1 ? 'card card--first' : 'card'}>
      <img
        className="card__image"
        src={district.image_url}
        alt={`Photo of ${name}`}
        onError={(e) => {
          e.currentTarget.onerror = null   // stops a loop if the placeholder is missing too
          e.currentTarget.src = '/images/placeholder.jpg'
        }}
      />
      <div className="card__body">
        <span className="card__rank">{rank}</span>
        <h2 className="card__name">{name}</h2>
        <dl className="card__stats">
          <div>
            <dt>Travel per week</dt>
            <dd>{formatWeeklyTime(district.weekly_minutes)}</dd>
          </div>
          <div>
            <dt>Distance per week</dt>
            <dd>{district.weekly_distance_km} km</dd>
          </div>
          <div>
            <dt>Average rent</dt>
            <dd>{formatRent(district.monthly_rent)}</dd>
          </div>
        </dl>
      </div>
    </li>
  )
}
