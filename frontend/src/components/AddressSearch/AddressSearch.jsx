import { useEffect, useRef, useState } from 'react'
import './AddressSearch.css'
import { searchAddresses } from '../../services/addressSearch'

// keep the prototype locations available even when the lookup service is down
const examples = [
  { address: 'Liverpool Street Station, London', latitude: 51.5178, longitude: -0.0823 },
  { address: 'East Ham Station, London', latitude: 51.5393, longitude: 0.0518 },
  { address: 'London Aquatics Centre, Stratford', latitude: 51.5402, longitude: -0.0102 },
  { address: 'East London Mosque, Whitechapel', latitude: 51.5173, longitude: -0.065 },
  { address: 'Canary Wharf Station, London', latitude: 51.5035, longitude: -0.0191 },
  { address: 'University College London, Gower Street', latitude: 51.5246, longitude: -0.134 }
]

export default function AddressSearch({ onSelect, initialAddress = '' }) {
  const [query, setQuery] = useState(initialAddress)
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('')
  const request = useRef(null)
  const input = useRef(null)
  const searching = status === 'Searching…'
  const canSearch = query.trim() !== '' && !searching

  function cancelSearch() {
    if (request.current) {
      request.current.abort()
      request.current = null
    }
  }

  // react runs this cleanup when the user leaves the page
  useEffect(() => {
    return cancelSearch
  }, [])

  function changeAddress(event) {
    cancelSearch()
    event.target.setCustomValidity('Choose an address from the results or examples')
    setQuery(event.target.value)
    setResults([])
    setStatus('')
    // the old coordinates no longer match what the user typed
    onSelect(null)
  }

  function select(place) {
    cancelSearch()
    // allow the parent form to submit once we have real coordinates
    input.current.setCustomValidity('')
    setQuery(place.address)
    setResults([])
    setStatus('Address selected')
    onSelect(place)
  }

  // pressing enter here should search without saving the whole destination
  function handleKeyDown(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return

    event.preventDefault()
    if (canSearch) {
      search()
    }
  }

  async function search() {
    cancelSearch()
    const controller = new AbortController()
    request.current = controller
    // show a retry option if the provider takes longer than eight seconds
    const timeout = setTimeout(() => {
      if (request.current === controller) {
        cancelSearch()
        setStatus('Lookup unavailable')
      }
    }, 8000)
    setResults([])
    setStatus('Searching…')

    try {
      const matches = await searchAddresses(query, controller.signal)
      // ignore a late response if the user has changed the address
      if (controller.signal.aborted) return
      if (matches === 'outside') {
        setStatus('Outside London coverage')
      } else if (matches.length === 0) {
        setStatus('No matches found')
      } else {
        setResults(matches)
        setStatus('Choose an address')
      }
    } catch {
      if (!controller.signal.aborted) {
        setStatus('Lookup unavailable')
      }
    } finally {
      clearTimeout(timeout)
      if (request.current === controller) {
        request.current = null
      }
    }
  }

  return (
    <div className="address-search">
      <label>
        London address or postcode
        <input
          ref={input}
          required
          value={query}
          onChange={changeAddress}
          onKeyDown={handleKeyDown}
        />
      </label>
      <button type="button" disabled={!canSearch} onClick={search}>
        {status === 'Lookup unavailable' ? 'Retry' : 'Search address'}
      </button>
      <p role="status">{status}</p>
      {results.map(place => (
        <button type="button" key={place.address + place.latitude + place.longitude}
          onClick={() => select(place)}>
          {place.address}
        </button>
      ))}
      <details>
        <summary>Use an example destination</summary>
        {examples.map(place => (
          <button type="button" key={place.address} onClick={() => select(place)}>
            {place.address}
          </button>
        ))}
      </details>
      <small>Address data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> via Photon and <a href="https://postcodes.io/">Postcodes.io</a></small>
    </div>
  )
}
