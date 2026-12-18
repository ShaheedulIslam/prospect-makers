import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

afterEach(() => {
  vi.unstubAllGlobals()
})

// start the app at a given url, with no real browser involved
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

// continue is disabled until there's a budget, so tests that move on fill it in first
async function enterBudget(amount = '1800') {
  await userEvent.type(screen.getByLabelText(/monthly rent budget/i), amount)
}

it('redirects / to the finances step', () => {
  renderAt('/')
  expect(screen.getByRole('heading', { name: /finances/i })).toBeInTheDocument()
})

it('hides Back on the first step and Continue on the last', async () => {
    // the results step asks the backend for districts, so give it a fake answer
  const district = { code: 'E1', display_name: 'E1 · Whitechapel', weekly_minutes: 150, weekly_distance_km: 42.5, monthly_rent: 1675 }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ districts: [district] }) }))
  renderAt('/finances')
  expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument()

  await enterBudget()
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.type(screen.getByLabelText('Destination name'), 'Work')
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('Canary Wharf Station, London'))
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))

  expect(await screen.findByRole('heading', { name: /areas for your journeys/i })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument()
})

it('goes back a step and marks it as the current step', async () => {
  renderAt('/finances')

  await enterBudget()
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.type(screen.getByLabelText('Destination name'), 'Work')
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('Canary Wharf Station, London'))
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByRole('button', { name: /back/i }))

  expect(screen.getByRole('heading', { name: /finances/i })).toBeInTheDocument()
  expect(screen.getByText('Finances').closest('li')).toHaveAttribute('aria-current', 'step')
})

it('stops the user skipping ahead by typing a later url', () => {
  renderAt('/results')
  expect(screen.getByRole('heading', { name: /finances/i })).toBeInTheDocument()
})

// budget and home type are stored in journey layout, so they survive changing step
it('keeps the budget and home type after going forward and back', async () => {
  renderAt('/finances')
  await enterBudget()
  await userEvent.selectOptions(screen.getByLabelText(/type of home/i), 'Studio')

  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.click(screen.getByRole('button', { name: /back/i }))

  expect(screen.getByLabelText(/monthly rent budget/i)).toHaveValue('1800')
  expect(screen.getByLabelText(/type of home/i)).toHaveValue('studio')
})

it('disables continue until a budget is entered', async () => {
  renderAt('/finances')
  expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled()

  await enterBudget()
  expect(screen.getByRole('button', { name: /continue/i })).toBeEnabled()
})

it('stops the user continuing with an invalid budget', async () => {
  renderAt('/finances')
  await enterBudget('0')
  expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled()
})