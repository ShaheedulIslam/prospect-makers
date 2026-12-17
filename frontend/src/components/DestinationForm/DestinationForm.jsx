import { useState } from 'react'
import AddressSearch from '../AddressSearch/AddressSearch'
import './DestinationForm.css'

export default function DestinationForm({ destination, onSave, onCancel }) {
  // keep edits separate from the saved list until the user clicks save
  const [place, setPlace] = useState(destination)

  function handleSubmit(event) {
    event.preventDefault()
    const fields = event.currentTarget.elements
    const name = fields.destinationName.value.trim()
    if (!name || !place) return

    // number inputs still give us text, so convert visits for the backend
    onSave({
      name,
      address: place.address,
      latitude: place.latitude,
      longitude: place.longitude,
      visits_per_week: Number(fields.visits.value),
      mode: fields.mode.value,
      is_return: fields.returnTrip.checked
    })
  }

  return (
    <form className="destination-form" onSubmit={handleSubmit}>
      <label>
        Destination name
        <input name="destinationName" placeholder="Work" required
          pattern=".*\S.*" title="Enter a name with more than just spaces"
          defaultValue={destination?.name} />
      </label>

      <AddressSearch initialAddress={destination?.address} onSelect={setPlace} />

      <label>
        Visits per week
        <input name="visits" type="number" min="1" max="168" step="1"
          required defaultValue={destination?.visits_per_week ?? 1} />
      </label>

      <label>
        Travel method
        <select name="mode" defaultValue={destination?.mode}>
          <option value="transit">Public transport</option>
          <option value="walking">Walking</option>
          <option value="cycling">Cycling</option>
          <option value="driving">Driving</option>
        </select>
      </label>

      <label>
        <input type="checkbox" name="returnTrip"
          defaultChecked={destination?.is_return ?? true} />
        Return journey
      </label>

      <div>
        <button type="submit">{destination ? 'Save changes' : 'Add destination'}</button>
        {destination && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
