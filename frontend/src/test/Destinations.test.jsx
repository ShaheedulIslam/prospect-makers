import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

async function openDestinations() {
  render(<MemoryRouter><App /></MemoryRouter>)
  // Continue is disabled until there's a budget, so fill it in first
  await userEvent.type(screen.getByLabelText(/monthly rent budget/i), '1800')
  await userEvent.click(screen.getByText('Continue'))
}

async function fillStop(name) {
  await userEvent.type(screen.getByLabelText('Destination name'), name)
  await userEvent.click(screen.getByText('Use an example destination'))
  await userEvent.click(screen.getByRole('button', { name: 'Canary Wharf Station, London' }))
}

it('keeps saved stops between steps and locks results after deleting the last one', async () => {
  await openDestinations()
  expect(screen.getByText('Continue')).toBeDisabled()
  await fillStop('Work')
  await userEvent.click(screen.getByText('Add destination'))
  await userEvent.click(screen.getByText('Continue'))
  await userEvent.click(screen.getByText('Back'))
  expect(screen.getByText('Work')).toBeInTheDocument()
  await userEvent.click(screen.getByText('Delete'))
  expect(screen.getByText('Continue')).toBeDisabled()
  expect(screen.queryByRole('link', { name: 'Results' })).toBeNull()
})

it('edits the second stop, cancels a change and keeps the remaining stop editable', async () => {
  await openDestinations()
  await fillStop('Work')
  await userEvent.click(screen.getByText('Add destination'))
  await fillStop('Gym')
  await userEvent.click(screen.getByLabelText('Return journey'))
  await userEvent.click(screen.getByText('Add destination'))

  await userEvent.click(screen.getAllByText('Edit')[1])
  await userEvent.selectOptions(screen.getByLabelText('Travel method'), 'cycling')
  await userEvent.click(screen.getByText('Save changes'))
  await userEvent.click(screen.getAllByText('Edit')[1])
  await userEvent.type(screen.getByLabelText('Destination name'), ' changed')
  await userEvent.click(screen.getByText('Cancel'))
  await userEvent.click(screen.getAllByText('Delete')[0])
  expect(screen.getByText('Gym')).toBeInTheDocument()
  expect(screen.getByText(/cycling · One way/)).toBeInTheDocument()
  await userEvent.click(screen.getByText('Edit'))
  expect(screen.getByLabelText('Destination name')).toHaveValue('Gym')
})

it('requires a name, a selected address and whole visits from 1 to 168', async () => {
  await openDestinations()
  const name = screen.getByLabelText('Destination name')
  expect(name).toBeInvalid()
  await userEvent.type(name, '   ')
  expect(name).toBeInvalid()
  await userEvent.type(screen.getByLabelText('London address or postcode'), 'London')
  expect(screen.getByLabelText('London address or postcode')).toBeInvalid()

  const visits = screen.getByLabelText('Visits per week')
  for (const value of ['0', '169', '1.5']) {
    fireEvent.change(visits, { target: { value } })
    expect(visits).toBeInvalid()
  }
  for (const value of ['1', '168']) {
    fireEvent.change(visits, { target: { value } })
    expect(visits).toBeValid()
  }
  const modes = screen.getAllByRole('option').map(option => option.value)
  expect(modes).toEqual(['transit', 'walking', 'cycling', 'driving'])
})
