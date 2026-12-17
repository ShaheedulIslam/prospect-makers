import { useState } from 'react'
import PythonDemo from '../components/PythonDemo'
import AddressSearch from '../components/AddressSearch/AddressSearch'

export default function DemoPage() {
  // show the coordinates the destination form will receive
  const [location, setLocation] = useState(null)

  return (
    <main>
      <h1>Python demo</h1>
      <PythonDemo />
      <h2>London address lookup</h2>
      <AddressSearch onSelect={setLocation} />
      {location && (
        <p>{location.address} · {location.latitude}, {location.longitude}</p>
      )}
    </main>
  )
}
