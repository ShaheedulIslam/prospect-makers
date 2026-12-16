import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PythonDemo from '../components/PythonDemo'

// all our tests involve making fake fetch functions. this ensures it gets reset after every test
afterEach(() => {
  vi.unstubAllGlobals()
})

it('shows the result returned by the API', async () => {

    //this is us creating a fake function / a fake backend.
    // mock resolved value returns a promise 
    const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 'HELLO' }),
    })
    // instead of a real fetch happening, we do a fake one 
    vi.stubGlobal('fetch', fetchMock)

    render(<PythonDemo />)
    await userEvent.click(screen.getByRole('button', { name: /run python function/i }))

    expect(await screen.findByText(/python says: hello/i)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/demo?text=hello')
})