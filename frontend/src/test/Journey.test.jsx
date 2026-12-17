import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

// start the app at a given url, with no real browser involved
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

it('redirects / to the finances step', () => {
  renderAt('/')
  expect(screen.getByText(/finances would go here/i)).toBeInTheDocument()
})

it('hides Back on the first step and Continue on the last', async () => {
  renderAt('/finances')
  expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.type(screen.getByLabelText('Destination name'), 'Work')
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('Canary Wharf Station, London'))
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))

  expect(screen.getByRole('heading', { name: /areas for your journeys/i })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument()
})

it('goes back a step and marks it as the current step', async () => {
  renderAt('/finances')
  await userEvent.click(screen.getByRole('button', { name: /continue/i }))
  await userEvent.type(screen.getByLabelText('Destination name'), 'Work')
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByText('Canary Wharf Station, London'))
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByRole('button', { name: /back/i }))

  expect(screen.getByText(/finances would go here/i)).toBeInTheDocument()
  expect(screen.getByText('Finances').closest('li')).toHaveAttribute('aria-current', 'step')
})

it('stops the user skipping ahead by typing a later url', () => {
  renderAt('/results')
  expect(screen.getByText(/finances would go here/i)).toBeInTheDocument()
})
