import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddressSearch from '../components/AddressSearch/AddressSearch'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// give each test a fake lookup so it works without internet access
async function lookup(query, fetchMock) {
  vi.stubGlobal('fetch', fetchMock)
  const onSelect = vi.fn()
  const onSubmit = vi.fn(event => event.preventDefault())
  render(
    <form onSubmit={onSubmit}>
      <AddressSearch onSelect={onSelect} />
      <button type="submit">Save destination</button>
    </form>
  )
  const input = screen.getByLabelText('London address or postcode')
  await userEvent.type(input, query)
  await userEvent.click(screen.getByText('Search address'))
  return { input, onSelect, onSubmit }
}

function response(data) {
  return { ok: true, json: async () => data }
}

it('returns the selected postcode and clears it when the text changes', async () => {
  const result = { postcode: 'E15 1AA', region: 'London', admin_district: 'Newham',
    latitude: 51.54, longitude: -0.01 }
  const fetchMock = vi.fn().mockResolvedValue(response({ result }))
  const { input, onSelect, onSubmit } = await lookup('e15 1aa', fetchMock)
  expect(fetchMock).toHaveBeenCalledWith('https://api.postcodes.io/postcodes/E151AA', expect.anything())
  await userEvent.click(await screen.findByText('E15 1AA, Newham, London'))
  expect(onSelect).toHaveBeenLastCalledWith({
    address: 'E15 1AA, Newham, London', latitude: 51.54, longitude: -0.01
  })
  expect(input).toBeValid()
  await userEvent.type(input, ' changed')
  expect(input).toBeInvalid()
  await userEvent.click(screen.getByText('Save destination'))
  expect(onSubmit).not.toHaveBeenCalled()
  expect(onSelect).toHaveBeenLastCalledWith(null)
})

it('lets the user choose between streets with the same name', async () => {
  const features = [
    {
      properties: { street: 'High Street', postcode: 'E15' },
      geometry: { coordinates: [-0.1, 51.5] }
    },
    {
      properties: { street: 'High Street', postcode: 'N1' },
      geometry: { coordinates: [-0.1, 51.51] }
    }
  ]
  const { onSelect } = await lookup('High Street', vi.fn().mockResolvedValue(response({ features })))
  expect(await screen.findByText('High Street, E15')).toBeInTheDocument()
  await userEvent.click(screen.getByText('High Street, N1'))
  expect(onSelect).toHaveBeenLastCalledWith({
    address: 'High Street, N1', latitude: 51.51, longitude: -0.1
  })
})

it('shows when there are no matches', async () => {
  await lookup('unknown', vi.fn().mockResolvedValue(response({ features: [] })))
  expect(await screen.findByText('No matches found')).toBeInTheDocument()
})

it('flags a postcode outside London', async () => {
  await lookup('M1 1AE', vi.fn().mockResolvedValue(response({ result: { region: 'North West' } })))
  expect(await screen.findByText('Outside London coverage')).toBeInTheDocument()
})

it('offers retry and example destinations after a failed lookup', async () => {
  const fetchMock = vi.fn().mockRejectedValue(new Error('offline'))
  const { onSelect } = await lookup('Gym', fetchMock)
  expect(await screen.findByText('Retry')).toBeEnabled()
  await userEvent.click(screen.getByText('Retry'))
  expect(fetchMock).toHaveBeenCalledTimes(2)
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('London Aquatics Centre, Stratford'))
  expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ latitude: 51.5402 }))
})

it('ignores an old response after the user edits the address', async () => {
  let finish
  const pending = new Promise(resolve => { finish = resolve })
  const { input } = await lookup('Work', vi.fn().mockReturnValue(pending))
  expect(screen.getByText('Searching…')).toBeInTheDocument()
  await userEvent.clear(input)
  finish(response({ features: [] }))
  await userEvent.type(input, 'Home')
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

it('offers retry when the provider takes longer than eight seconds', () => {
  vi.useFakeTimers()
  // simulate a provider that never replies
  const fetchMock = vi.fn(() => new Promise(() => {}))
  vi.stubGlobal('fetch', fetchMock)
  render(<AddressSearch onSelect={vi.fn()} />)

  const input = screen.getByLabelText('London address or postcode')
  fireEvent.change(input, { target: { value: 'Gym' } })
  fireEvent.click(screen.getByText('Search address'))
  expect(screen.getByText('Searching…')).toBeInTheDocument()

  act(() => {
    vi.advanceTimersByTime(8000)
  })
  expect(screen.getByText('Retry')).toBeEnabled()
})
