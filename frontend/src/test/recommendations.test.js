
import { getRecommendations } from '../services/recommendations'

afterEach(() => {
  vi.unstubAllGlobals()
})

// a fake answer from the server, like the one fetch gives back
function fakeResponse(status, data) {
  return { ok: status >= 200 && status < 300, status, json: async () => data }
}

const request = { bedrooms: 'one_bed', destinations: [] }

it('sends the search to the backend as JSON', async () => {
  const fetchMock = vi.fn().mockResolvedValue(fakeResponse(200, { districts: [] }))
  vi.stubGlobal('fetch', fetchMock)

  await getRecommendations(request)

  expect(fetchMock).toHaveBeenCalledWith('/api/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
})

it('gives back what the server sent', async () => {
  const data = { districts: [{ code: 'E1' }], considered: 295, skipped: 0 }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(200, data)))

  const result = await getRecommendations(request)

  expect(result).toEqual(data)
})

it('copes with an empty list of districts', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(200, { districts: [] })))

  const result = await getRecommendations(request)

  expect(result.districts).toEqual([])
})

it('gives a friendly message when the server has a problem', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(503, { error: 'secret details' })))

  await expect(getRecommendations(request)).rejects.toThrow(
    'Something went wrong on our side. Please try again.'
  )
})

it('gives a friendly message when the server says the search is wrong', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(400, { errors: { bedrooms: 'bad' } })))

  await expect(getRecommendations(request)).rejects.toThrow(
    'Some of your answers need checking. Go back and review them.'
  )
})

it('gives a friendly message when the user is offline', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

  await expect(getRecommendations(request)).rejects.toThrow(
    'Could not reach the server. Check your connection and try again.'
  )
})
