
import { validateBudget } from './budget'

// Turns what the user has entered into the request the backend expects.
// bedrooms: the home type, like "one_bed"
// budget: whatever the user typed in the budget box
// destinations: the saved stops from the destination form
export function buildSearch({ bedrooms, budget, destinations }) {
  const request = {
    bedrooms,
    // only send what the backend needs (the typed address stays in the browser)
    destinations: destinations.map((stop) => ({
      name: stop.name,
      latitude: stop.latitude,
      longitude: stop.longitude,
      visits_per_week: stop.visits_per_week,
      mode: stop.mode,
      is_return: stop.is_return,
      position: stop.position,
    })),
  }

  // the budget is optional, so only add it if it's a valid number
  const checked = validateBudget(budget)
  if (checked.error === null) {
    request.monthly_rent_budget = checked.value
  }

  return request
}
