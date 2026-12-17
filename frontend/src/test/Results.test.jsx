
import { StrictMode } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

afterEach(() => {
  vi.unstubAllGlobals()
})

// one district, like the ones the backend sends back
const districts = [
  {
    code: 'E1',
    display_name: 'E1 · Whitechapel',
    borough: 'Tower Hamlets',
    weekly_minutes: 150,
    weekly_distance_km: 42.5,
    monthly_rent: 1675,
    journey_source: 'estimate',
    image_url: '/images/london/01.jpg',
  },
]

// a fake answer from the server, like the one fetch gives back
function fakeResponse(status, data) {
  return { ok: status >= 200 && status < 300, status, json: async () => data }
}

// click through the steps like a user: budget, one destination, then on to the results
async function goToResults({ strict = false } = {}) {
  const app = (
    <MemoryRouter initialEntries={['/finances']}>
      <App />
    </MemoryRouter>
  )
  render(strict ? <StrictMode>{app}</StrictMode> : app)
  await userEvent.type(screen.getByLabelText(/monthly rent budget/i), '1800')
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.type(screen.getByLabelText('Destination name'), 'Work')
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('Canary Wharf Station, London'))
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
}

it('sends the latest answers to the backend and shows the districts', async () => {
  const fetchMock = vi.fn().mockResolvedValue(fakeResponse(200, { districts }))
  vi.stubGlobal('fetch', fetchMock)

  await goToResults()

  expect(await screen.findByText('E1 · Whitechapel')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledTimes(1)
  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/recommendations')
  expect(JSON.parse(options.body)).toEqual({
    bedrooms: 'one_bed',
    monthly_rent_budget: 1800,
    destinations: [
      {
        name: 'Work',
        latitude: 51.5035,
        longitude: -0.0191,
        visits_per_week: 1,
        mode: 'transit',
        is_return: true,
        position: 0,
      },
    ],
  })
})

it('shows a loading message while it waits', async () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))

  await goToResults()

  expect(screen.getByText('Finding your areas…')).toBeInTheDocument()
})

it('says so when no areas come back', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fakeResponse(200, { districts: [] })))

  await goToResults()

  expect(await screen.findByText(/couldn't find any areas/i)).toBeInTheDocument()
})

it('shows an error, then Retry gets the results', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(fakeResponse(503, {}))
    .mockResolvedValueOnce(fakeResponse(200, { districts }))
  vi.stubGlobal('fetch', fetchMock)

  await goToResults()
  expect(await screen.findByText('Something went wrong on our side. Please try again.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: /retry/i }))

  expect(await screen.findByText('E1 · Whitechapel')).toBeInTheDocument()
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

it('keeps the answers when it fails, and Back goes to edit them', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

  await goToResults()
  expect(await screen.findByText('Could not reach the server. Check your connection and try again.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: /back/i }))

  expect(screen.getByText('Work')).toBeInTheDocument()
})

it('sends only one request if Retry is clicked twice quickly', async () => {
  let finish
  const waiting = new Promise((resolve) => { finish = resolve })
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(fakeResponse(503, {}))
    .mockReturnValueOnce(waiting)
  vi.stubGlobal('fetch', fetchMock)

  await goToResults()
  await userEvent.dblClick(await screen.findByRole('button', { name: /retry/i }))

  expect(fetchMock).toHaveBeenCalledTimes(2)
  await act(async () => {
    finish(fakeResponse(200, { districts }))
  })
  expect(await screen.findByText('E1 · Whitechapel')).toBeInTheDocument()
})

it('ignores an old response that arrives after a newer one', async () => {
  // while we build the app, React runs the page's request twice on purpose (strict mode).
  // the first request is the old one, and its answer arrives last
  let finishOld
  const oldRequest = new Promise((resolve) => { finishOld = resolve })
  const fetchMock = vi.fn()
    .mockReturnValueOnce(oldRequest)
    .mockResolvedValueOnce(fakeResponse(200, { districts }))
  vi.stubGlobal('fetch', fetchMock)

  await goToResults({ strict: true })
  expect(await screen.findByText('E1 · Whitechapel')).toBeInTheDocument()

  await act(async () => {
    finishOld(fakeResponse(200, { districts: [{ ...districts[0], code: 'E9', display_name: 'E9 · Old answer' }] }))
  })

  expect(screen.getByText('E1 · Whitechapel')).toBeInTheDocument()
  expect(screen.queryByText('E9 · Old answer')).not.toBeInTheDocument()
})
