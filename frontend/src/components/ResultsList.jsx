import NeighbourhoodCard from './NeighbourhoodCard'
import './ResultsList.css'
// districts is going to be an array of json objects which we can define exactly later on

export default function ResultsList({ districts }) {
  const heading = `Top ${districts.length} areas for your journeys`

  return (
    <section>
      <h1>{heading}</h1>
      <ol>
        {districts.map((d, i) => (
          <NeighbourhoodCard key={d.code} district={d} rank={i + 1} />
        ))}
      </ol>
    </section>
  )
}
