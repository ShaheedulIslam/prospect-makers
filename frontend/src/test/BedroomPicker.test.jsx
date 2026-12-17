import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BedroomPicker from '../components/BedroomPicker'

it('shows exactly five home types, in order', () => {
    render(<BedroomPicker value="one_bed" onChange={vi.fn()} />)
    const labels = screen.getAllByRole('option').map((option) => option.textContent)
    expect(labels).toEqual(['Room', 'Studio', '1 bedroom', '2 bedrooms', '3 bedrooms'])
})

it('shows the value it is given', () => {
    render(<BedroomPicker value="studio" onChange={vi.fn()} />)
    expect(screen.getByLabelText(/type of home/i)).toHaveValue('studio')
})

it('sends the database code for each choice', async () => {
    const onChange = vi.fn()
    render(<BedroomPicker value="one_bed" onChange={onChange} />)
    const select = screen.getByLabelText(/type of home/i)

    await userEvent.selectOptions(select, 'Room')
    expect(onChange).toHaveBeenLastCalledWith('room')

    await userEvent.selectOptions(select, 'Studio')
    expect(onChange).toHaveBeenLastCalledWith('studio')

    await userEvent.selectOptions(select, '2 bedrooms')
    expect(onChange).toHaveBeenLastCalledWith('two_bed')

    await userEvent.selectOptions(select, '3 bedrooms')
    expect(onChange).toHaveBeenLastCalledWith('three_bed')
})

it('four bed out of the dropdown', () => {
    render(<BedroomPicker value="one_bed" onChange={vi.fn()} />)
    const values = screen.getAllByRole('option').map((option) => option.value)
    expect(values).not.toContain('four_plus_bed')
})
