import { useState } from 'react'
import { validateBudget } from '../utils/budget'

// budget box on the finances step, the value is stored in journey layout
export default function BudgetInput({ value, onChange }) {
  // only show an error once the user leaves the box
    const [touched, setTouched] = useState(false)
    const { error } = validateBudget(value)
    const showError = touched && error !== null

    return (
        <div className="budget-input">
        <label htmlFor="monthly-rent-budget">Monthly rent budget (£)</label>
        <input
            id="monthly-rent-budget"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 1800"
            required
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={showError}
        />
        {showError && <p className="budget-input__error" role="alert">{error}</p>}
        </div>
    )
}