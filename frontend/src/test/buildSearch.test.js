
import { buildSearch } from '../utils/buildSearch'

// a destination like the ones the destination form saves
function makeStop(changes = {}) {
  return {
    name: 'Work',
    address: 'Liverpool Street Station, London',
    latitude: 51.5178,
    longitude: -0.0823,
    visits_per_week: 5,
    mode: 'transit',
    is_return: true,
    position: 0,
    ...changes,
  }
}

it('builds the request with the field names the backend expects', () => {
  const request = buildSearch({ bedrooms: 'one_bed', budget: '1800', destinations: [makeStop()] })

  expect(request).toEqual({
    bedrooms: 'one_bed',
    monthly_rent_budget: 1800,
    destinations: [
      {
        name: 'Work',
        latitude: 51.5178,
        longitude: -0.0823,
        visits_per_week: 5,
        mode: 'transit',
        is_return: true,
        position: 0,
      },
    ],
  })
})

it('turns a typed budget like £1,800 into a plain number', () => {
  const request = buildSearch({ bedrooms: 'studio', budget: '£1,800', destinations: [makeStop()] })

  expect(request.monthly_rent_budget).toBe(1800)
})

it('leaves the budget out when it is empty or not valid', () => {
  for (const budget of ['', '0', 'lots', '-5']) {
    const request = buildSearch({ bedrooms: 'studio', budget, destinations: [makeStop()] })

    expect(request).not.toHaveProperty('monthly_rent_budget')
  }
})

it('does not send the typed address to the server', () => {
  const request = buildSearch({ bedrooms: 'studio', budget: '1800', destinations: [makeStop()] })

  expect(request.destinations[0]).not.toHaveProperty('address')
})

it('passes through changed frequency, mode and return flag, in order', () => {
  const stops = [
    makeStop(),
    makeStop({ name: 'Gym', visits_per_week: 2, mode: 'walking', is_return: false, position: 1 }),
  ]

  const request = buildSearch({ bedrooms: 'one_bed', budget: '1800', destinations: stops })

  expect(request.destinations[1]).toEqual({
    name: 'Gym',
    latitude: 51.5178,
    longitude: -0.0823,
    visits_per_week: 2,
    mode: 'walking',
    is_return: false,
    position: 1,
  })
  expect(request.destinations.map((stop) => stop.name)).toEqual(['Work', 'Gym'])
})
