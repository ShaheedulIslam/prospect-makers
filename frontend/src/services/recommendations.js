
// Sends the search to the backend and gives back the ranked districts.
// If anything goes wrong it throws an error with a message we can show the user.
export async function getRecommendations(request) {
  let response
  try {
    response = await fetch('/api/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
  } catch {
    // fetch fails like this when the user is offline or the server is down
    throw new Error('Could not reach the server. Check your connection and try again.')
  }

  if (response.status === 400) {
    throw new Error('Some of your answers need checking. Go back and review them.')
  }

  if (!response.ok) {
    throw new Error('Something went wrong on our side. Please try again.')
  }

  return response.json()
}
