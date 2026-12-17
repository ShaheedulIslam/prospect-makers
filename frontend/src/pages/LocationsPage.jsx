import { useState } from 'react'
import { useOutletContext } from 'react-router'
import DestinationForm from '../components/DestinationForm/DestinationForm'
import StepNavigation from '../components/StepNavigation'


export default function LocationsPage() {
  const { destinations, setDestinations } = useOutletContext()
  const [editing, setEditing] = useState(null)

  function saveDestination(place) {
    const updated = [...destinations]
    if (editing === null) {
      updated.push({ ...place, position: updated.length })
    } else {
      updated[editing] = { ...place, position: editing }
    }
    setDestinations(updated)
    setEditing(null)
  }

  function removeDestination(position) {
    const remaining = destinations.filter(stop => stop.position !== position)
    // close the gap so the first stop is always at position zero
    const updated = remaining.map((stop, index) => {
      return { ...stop, position: index }
    })
    setDestinations(updated)
  }

  return (
    <section className="destinations">
      <h1>Where do you travel regularly?</h1>
      <p>Add at least one destination to continue.</p>

      {/* reset the form when switching stops or adding a new one */}
      <DestinationForm
        key={editing === null ? 'new-' + destinations.length : editing}
        destination={editing === null ? null : destinations[editing]}
        onSave={saveDestination}
        onCancel={() => setEditing(null)}
      />

      {destinations.map(stop => (
        <article key={stop.position}>
          <h2>{stop.name}</h2>
          <p>{stop.address}</p>
          <p>
            {stop.visits_per_week}× per week · {stop.mode === 'transit' ? 'Public transport' : stop.mode}
            {' · '}{stop.is_return ? 'Return' : 'One way'}
          </p>
          <button disabled={editing !== null} onClick={() => setEditing(stop.position)}>Edit</button>
          <button disabled={editing !== null} onClick={() => removeDestination(stop.position)}>Delete</button>
        </article>
      ))}

      <StepNavigation canContinue={destinations.length > 0 && editing === null} />
    </section>
  )
}
