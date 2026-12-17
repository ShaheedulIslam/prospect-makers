import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BudgetInput from '../components/BudgetInput'

// leave the box so the error is allowed to show
async function leaveBox() {
    await userEvent.click(screen.getByLabelText(/monthly rent budget/i))
    await userEvent.tab()
}

it('shows the value it is given', () => {
    render(<BudgetInput value="1450" onChange={vi.fn()} />)
    expect(screen.getByLabelText(/monthly rent budget/i)).toHaveValue('1450')
})

it('reports what the user types', async () => {
    const onChange = vi.fn()
    render(<BudgetInput value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText(/monthly rent budget/i), '5')
    expect(onChange).toHaveBeenCalledWith('5')
})

it('marks the budget as required', () => {
    render(<BudgetInput value="" onChange={vi.fn()} />)
    expect(screen.getByLabelText(/monthly rent budget/i)).toBeRequired()
})

it('shows an error when the box is left blank', async () => {
    render(<BudgetInput value="" onChange={vi.fn()} />)
    await leaveBox()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your monthly rent budget')
})

it('waits until the user leaves the box before showing an error', async () => {
    render(<BudgetInput value="0" onChange={vi.fn()} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await leaveBox()
    expect(screen.getByRole('alert')).toHaveTextContent('Budget must be more than £0')
})

it('shows no error for a valid budget', async () => {
    render(<BudgetInput value="1800" onChange={vi.fn()} />)
    await leaveBox()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('shows an error for pence', async () => {
    render(<BudgetInput value="1800.50" onChange={vi.fn()} />)
    await leaveBox()
    expect(screen.getByRole('alert')).toHaveTextContent('Use whole pounds, without pence')
})

it('shows an error for text', async () => {
    render(<BudgetInput value="abc" onChange={vi.fn()} />)
    await leaveBox()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a number of pounds, like 1800')
})