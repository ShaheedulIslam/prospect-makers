// use a rough London boundary until the team agrees on exact coverage
function inLondon({ latitude, longitude }) {
  return latitude >= 51.28 && latitude <= 51.70 &&
    longitude >= -0.51 && longitude <= 0.34
}

export async function searchAddresses(query, signal) {
  // accept postcodes with or without spaces, in either case
  const postcode = query.replace(/\s/g, '').toUpperCase()
  const isPostcode = /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(postcode)

  if (isPostcode) {
    return searchPostcode(postcode, signal)
  }

  return searchByName(query, signal)
}

async function searchPostcode(postcode, signal) {
  const response = await fetch('https://api.postcodes.io/postcodes/' + postcode, { signal })

  // an unknown postcode is different from the service being down
  if (response.status === 404) return []
  if (!response.ok) throw new Error('postcode lookup failed')

  const data = await response.json()
  const result = data.result
  if (result.region !== 'London') return 'outside'
  if (!hasCoordinates(result)) return []

  const parts = [result.postcode, result.admin_district, 'London']
  const place = {
    address: parts.filter(Boolean).join(', '),
    latitude: result.latitude,
    longitude: result.longitude
  }

  // return a list so the form can display both kinds of lookup the same way
  return [place]
}

function hasCoordinates(place) {
  return Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
}

function formatAddress(details) {
  const road = [details.housenumber, details.street].filter(Boolean).join(' ')
  let name = details.name

  // distinguish a bus stop from a station with the same name
  if (name && details.osm_value) {
    const type = details.osm_value.replaceAll('_', ' ')
    name = name + ' (' + type + ')'
  }

  const parts = [name, road, details.district, details.city, details.postcode]
  const address = []

  // skip missing details and repeated names
  for (const part of parts) {
    if (part && !address.includes(part)) {
      address.push(part)
    }
  }

  return address.join(', ')
}

async function searchByName(query, signal) {
  // favour results near central London
  const params = new URLSearchParams({
    q: query.trim(), lat: '51.5074', lon: '-0.1278', limit: '8', lang: 'en'
  })
  const response = await fetch('https://photon.komoot.io/api/?' + params, { signal })
  if (!response.ok) throw new Error('address lookup failed')

  const data = await response.json()
  const matches = []

  for (const feature of data.features) {
    // photon sends longitude first, so use the names our form expects
    const place = {
      address: formatAddress(feature.properties),
      longitude: feature.geometry.coordinates[0],
      latitude: feature.geometry.coordinates[1]
    }

    if (place.address && hasCoordinates(place)) {
      matches.push(place)
    }
  }

  const local = matches.filter(inLondon)
  if (matches.length > 0 && local.length === 0) return 'outside'
  return local
}
